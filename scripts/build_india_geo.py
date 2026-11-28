#!/usr/bin/env python3
"""Simplify India states/districts GeoJSON into VayuPulse compact format.

Output format consumed by src/lib/india-map.ts:
{
  "f": [
    { "p": { "n": "<name>", "s": "<state>", "c": [lat, lon] },
      "g": { "t": "M", "r": [[[lon, lat], ...], ...] } }
  ]
}
"""
import json
import math

# --- Douglas-Peucker simplification ---
def perp_dist(pt, a, b):
    x, y = pt
    ax, ay = a
    bx, by = b
    dx, dy = bx - ax, by - ay
    if dx == dy == 0:
        return math.hypot(x - ax, y - ay)
    t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)
    t = max(0, min(1, t))
    return math.hypot(x - (ax + t * dx), y - (ay + t * dy))

def dp(ring, eps):
    if len(ring) < 3:
        return ring
    # ring is closed (first == last); simplify the open part
    pts = ring[:-1] if ring[0] == ring[-1] and len(ring) > 1 else ring
    keep = [False] * len(pts)
    keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        i, j = stack.pop()
        if j <= i + 1:
            continue
        dmax, idx = 0.0, -1
        for k in range(i + 1, j):
            d = perp_dist(pts[k], pts[i], pts[j])
            if d > dmax:
                dmax, idx = d, k
        if dmax > eps:
            keep[idx] = True
            stack.append((i, idx))
            stack.append((idx, j))
    out = [pts[k] for k in range(len(pts)) if keep[k]]
    out.append(out[0])  # close ring
    return out

def round_ring(ring, nd=3):
    return [[round(x, nd), round(y, nd)] for x, y in ring]

def ring_area_centroid(ring):
    """Shoelace area + centroid of a ring."""
    a = 0.0
    cx = cy = 0.0
    for i in range(len(ring) - 1):
        x0, y0 = ring[i]
        x1, y1 = ring[i + 1]
        cross = x0 * y1 - x1 * y0
        a += cross
        cx += (x0 + x1) * cross
        cy += (y0 + y1) * cross
    if abs(a) < 1e-12:
        return 0.0, ring[0]
    a *= 0.5
    cx /= 6 * a
    cy /= 6 * a
    return a, (cx, cy)

def point_in_ring(lon, lat, ring):
    inside = False
    n = len(ring) - 1
    j = n - 1
    for i in range(n):
        xi, yi = ring[i]
        xj, yj = ring[j]
        if (yi > lat) != (yj > lat):
            xint = (xj - xi) * (lat - yi) / (yj - yi) + xi
            if lon < xint:
                inside = not inside
        j = i
    return inside

def ring_diag(ring):
    lons = [p[0] for p in ring]
    lats = [p[1] for p in ring]
    return max(math.hypot(max(lons) - min(lons), max(lats) - min(lats)), 0.05)

def dump_multiline(feats, out_path, nd=2, per_line=12):
    """JSON with a newline every few coordinate pairs so the file stays
    line-oriented (readable line-by-line) while remaining valid JSON."""
    with open(out_path, "w") as f:
        f.write('{"f":[')
        for fi, feat in enumerate(feats):
            if fi:
                f.write(",")
            n, s, c = feat["p"]["n"], feat["p"].get("s"), feat["p"]["c"]
            f.write('\n{"p":{"n":' + json.dumps(n, ensure_ascii=False))
            if s is not None:
                f.write(',"s":' + json.dumps(s, ensure_ascii=False))
            f.write(',"c":[%s,%s]},' % (round(c[0], nd), round(c[1], nd)))
            f.write('"g":{"t":"M","r":[')
            for ri, ring in enumerate(feat["g"]["r"]):
                if ri:
                    f.write(",")
                f.write("\n[")
                for i, (lon, lat) in enumerate(ring):
                    if i:
                        f.write(",")
                        if i % per_line == 0:
                            f.write("\n")
                    f.write("[%s,%s]" % (round(lon, nd), round(lat, nd)))
                f.write("]")
            f.write("]}}")
        f.write("\n]}\n")

def build(source, out_path, eps, is_district, adaptive=False, nd=2):
    with open(source) as f:
        data = json.load(f)
    feats = []
    for feat in data["features"]:
        props = feat["properties"]
        name = (props.get("NAME_2") if is_district else props.get("NAME_1")) or ""
        state = props.get("NAME_1") or ""
        geom = feat["geometry"]
        polys = []
        if geom["type"] == "Polygon":
            polys = [geom["coordinates"]]
        elif geom["type"] == "MultiPolygon":
            polys = geom["coordinates"]
        eps_f = eps
        if adaptive:
            # scale tolerance to feature size: small districts stay detailed
            diag = 0
            for poly in polys:
                diag = max(diag, ring_diag(poly[0]))
            eps_f = max(0.009, diag * 0.014)
        outer_rings = []
        best = None  # (area, centroid) of largest ring
        for poly in polys:
            r = dp(poly[0], eps_f)
            if len(r) < 4:
                continue
            outer_rings.append(r)
            a, c = ring_area_centroid(r)
            if best is None or abs(a) > abs(best[0]):
                best = (a, c)
        if not outer_rings:
            continue
        # drop tiny islands: keep the largest ring plus rings >= 2% of it
        main_area = abs(best[0])
        kept = []
        for r in outer_rings:
            a, _ = ring_area_centroid(r)
            if abs(a) >= main_area * 0.02 or len(kept) == 0:
                kept.append(r)
        # sampling centroid: centroid of biggest ring, nudged inside if needed
        cx, cy = best[1]
        if not point_in_ring(cx, cy, kept[0]):
            cx, cy = kept[0][0]
        feats.append({
            "p": {
                "n": name,
                **({"s": state} if is_district else {}),
                "c": [round(cy, 2), round(cx, 2)],  # [lat, lon]
            },
            "g": {"t": "M", "r": [round_ring(r, nd) for r in kept]},
        })
    dump_multiline(feats, out_path, nd=nd)
    print(f"{out_path}: {len(feats)} features")

if __name__ == "__main__":
    # states: fixed tolerance (they are big shapes)
    build("/tmp/india_states.geojson", "/home/z/my-project/public/india-states.geojson",
          0.015, False, adaptive=False, nd=2)
    # districts: adaptive tolerance keeps small districts detailed
    build("/tmp/india_districts.geojson", "/home/z/my-project/public/india-districts.geojson",
          0.012, True, adaptive=True, nd=2)
