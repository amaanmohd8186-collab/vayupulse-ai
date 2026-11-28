#!/bin/bash
# VayuPulse verification: server + APIs + browser golden path, all in one session.
set -u
cd /home/z/my-project

echo "=== 1. Start dev server ==="
bun run dev > /tmp/verify-dev.log 2>&1 &
SRV=$!
trap 'kill $SRV 2>/dev/null; true' EXIT

for i in $(seq 1 60); do
  code=$(curl -s -o /dev/null -w "%{http_code}" --max-time 5 "http://localhost:3000/" 2>/dev/null)
  if [ "$code" = "200" ]; then echo "server up after ${i} tries"; break; fi
  sleep 2
done
[ "$code" = "200" ] || { echo "SERVER FAILED"; tail -30 /tmp/verify-dev.log; exit 1; }

echo
echo "=== 2. API checks ==="
echo "--- /api/map-aqi (3 points) ---"
curl -s --max-time 60 "http://localhost:3000/api/map-aqi?points=28.61,77.21;19.08,72.88;12.97,77.59" | head -c 400; echo
echo "--- /api/history (10 days) ---"
curl -s --max-time 60 "http://localhost:3000/api/history?lat=28.61&lon=77.21&days=10" | head -c 320; echo
echo "--- geojson static ---"
curl -s -o /dev/null -w "states: %{http_code} %{size_download}B\n" --max-time 20 "http://localhost:3000/india-states.geojson"
curl -s -o /dev/null -w "districts: %{http_code} %{size_download}B\n" --max-time 20 "http://localhost:3000/india-districts.geojson"

echo
echo "=== 3. Browser: home page ==="
agent-browser open "http://localhost:3000/" >/dev/null 2>&1
agent-browser wait --load networkidle >/dev/null 2>&1
sleep 3
agent-browser screenshot /tmp/vp-home.png >/dev/null 2>&1
echo "home title: $(agent-browser get title 2>/dev/null)"

echo
echo "=== 4. Browser: open Bharat Map tool ==="
# Click the Tools tab in the bottom dock
agent-browser find text "Tools" click >/dev/null 2>&1
sleep 1
# Open the Bharat map tool card
agent-browser find text "Bharat AQI Map" click >/dev/null 2>&1 || agent-browser find text "भारत AQI नक्शा" click >/dev/null 2>&1
sleep 8
agent-browser screenshot /tmp/vp-map.png >/dev/null 2>&1
echo "map svg paths: $(agent-browser get count 'svg path' 2>/dev/null)"

echo
echo "=== 5. Click a state (Delhi) via DOM click ==="
agent-browser eval "
(() => {
  const paths = [...document.querySelectorAll('svg path')];
  const delhi = paths.find(p => (p.getAttribute('d')||'').length > 40 && p.getBoundingClientRect().width < 40);
  if (delhi) { delhi.dispatchEvent(new MouseEvent('click', {bubbles: true})); return 'clicked'; }
  return 'not-found';
})()
"
sleep 10
agent-browser screenshot /tmp/vp-state.png >/dev/null 2>&1
echo "district paths rendered: $(agent-browser get count 'svg path' 2>/dev/null)"

echo
echo "=== 6. Console errors ==="
agent-browser errors 2>/dev/null | head -20
agent-browser console 2>/dev/null | grep -i "error" | head -10

echo
echo "=== 7. Dev log tail ==="
tail -12 /tmp/verify-dev.log

agent-browser close >/dev/null 2>&1
echo "DONE"
