#!/usr/bin/env python3
"""Simplify India states + districts GeoJSON for the VayuPulse Bharat Map."""
import json, math

def rdp(points, eps):
    """Iterative Douglas-Peucker simplification."""
    if len(points) < 3:
        return points
    keep = [False] * len(points)
    keep[0] = keep[-1] = True
    stack = [(0, len(points) - 1)]
    while stack:
        lo, hi = stack.pop()
        if hi <= lo + 1:
            continue
        ax, ay = points[lo]
        bx, by = points[hi]
        dx, dy = bx - ax, by - ay
        seg = math.hypot(dx, dy)
        best_d, best_i = -1.0, -1
        for i in range(lo + 1, hi):
            px, py = points[i]
            if seg < 1e-12:
                d = math.hypot(px - ax, py - ay)
            else:
                d = abs(dx * (ay - py) - dy * (ax - px)) / seg
            if d > best_d:
                best_d, best_i = d, i
        if best_d > eps:
            keep[best_i] = True
            stack.append((lo, best_i))
            stack.append((best_i, hi))
    return [p for p, k in zip(points, keep) if k]

def ring_area(ring):
    s = 0.0
    for i in range(len(ring)):
        x1, y1 = ring[i]
        x2, y2 = ring[(i + 1) % len(ring)]
        s += x1 * y2 - x2 * y1
    return abs(s) / 2.0

def ring_centroid(ring):
    cx = cy = a = 0.0
    for i in range(len(ring)):
        x1, y1 = ring[i]
        x2, y2 = ring[(i + 1) % len(ring)]
        cross = x1 * y2 - x2 * y1
        a += cross
        cx += (x1 + x2) * cross
        cy += (y1 + y2) * cross
    a /= 2.0
    if abs(a) < 1e-12:
        xs = [p[0] for p in ring]; ys = [p[1] for p in ring]
        return sum(xs) / len(xs), sum(ys) / len(ys)
    return cx / (6.0 * a), cy / (6.0 * a)

def process(src, dst, eps, min_island_area):
    with open(src) as f:
        gj = json.load(f)
    out_features = []
    for feat in gj["features"]:
        geom = feat["geometry"]
        props = feat["properties"]
        if geom["type"] == "Polygon":
            polys = [geom["coordinates"]]
        elif geom["type"] == "MultiPolygon":
            polys = geom["coordinates"]
        else:
            continue
        rings = []
        for poly in polys:
            r = [(p[0], p[1]) for p in poly[0]]
            if len(r) < 3:
                continue
            rings.append((ring_area(r), r))
        if not rings:
            continue
        rings.sort(key=lambda x: -x[0])
        kept = []
        for j, (area, r) in enumerate(rings):
            if j == 0 or area >= min_island_area:
                kept.append(rdp(r, eps))
        if not kept:
            kept = [rdp(rings[0][1], eps)]
        cleaned = []
        for r in kept:
            rr = [[round(p[0], 3), round(p[1], 3)] for p in r]
            ded = [rr[0]]
            for p in rr[1:]:
                if p != ded[-1]:
                    ded.append(p)
            if len(ded) >= 3:
                cleaned.append(ded)
        if not cleaned:
            continue
        c_lon, c_lat = ring_centroid(rings[0][1])
        if "NAME_2" in props:
            p = {"n": props.get("NAME_2") or "", "s": props.get("NAME_1") or ""}
        else:
            p = {"n": props.get("NAME_1") or ""}
        p["c"] = [round(c_lat, 3), round(c_lon, 3)]
        # Always MultiPolygon format: r = array of outer rings.
        geometry = {"t": "M", "r": cleaned}
        out_features.append({"p": p, "g": geometry})
    out = {"f": out_features}
    with open(dst, "w") as f:
        json.dump(out, f, separators=(",", ":"))
    n_pts = sum(len(r) for feat in out_features for r in feat["g"]["r"])
    print(f"{dst}: {len(out_features)} features, {n_pts} points, {len(json.dumps(out))//1024} KB")

process("/tmp/india_states.geojson", "/home/z/my-project/public/india-states.geojson", eps=0.018, min_island_area=0.05)
process("/tmp/india_districts.geojson", "/home/z/my-project/public/india-districts.geojson", eps=0.010, min_island_area=0.03)
