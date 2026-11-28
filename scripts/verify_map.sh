#!/bin/bash
# Bharat Map golden-path verification — eval-based clicks (robust for Hindi UI).
set -u
cd /home/z/my-project

bun run dev > /tmp/verify-dev.log 2>&1 &
SRV=$!
trap 'kill $SRV 2>/dev/null; true' EXIT
for i in $(seq 1 60); do
  code=$(curl -s -o /dev/null -w "%{http_code}" --max-time 5 "http://localhost:3000/" 2>/dev/null)
  [ "$code" = "200" ] && break
  sleep 2
done
echo "server: $code"

agent-browser open "http://localhost:3000/" >/dev/null 2>&1
agent-browser wait --load networkidle >/dev/null 2>&1
sleep 5

echo "=== 1. open Bharat map ==="
agent-browser eval "(() => { const el=[...document.querySelectorAll('button')].find(e=>e.textContent.includes('पूरा भारत')); if(!el) return 'not-found'; el.click(); return 'clicked'; })()"
sleep 10
echo "map svg: $(agent-browser eval "document.querySelector('svg[aria-label=\"India AQI map\"]') ? 'yes' : 'no'")"
echo "state paths: $(agent-browser eval "document.querySelectorAll('svg[aria-label=\"India AQI map\"] path').length")"
echo "visible states (w>2px): $(agent-browser eval "(() => { const ps=[...document.querySelectorAll('svg[aria-label=\"India AQI map\"] path')]; return ps.filter(p=>p.getBoundingClientRect().width>2).length + '/' + ps.length; })()")"
agent-browser screenshot /tmp/vp-map-final.png >/dev/null 2>&1

echo
echo "=== 2. click smallest visible state path ==="
agent-browser eval "
(() => {
  const svg = document.querySelector('svg[aria-label=\"India AQI map\"]');
  if (!svg) return 'no-svg';
  const cands = [...svg.querySelectorAll('path')]
    .map(p => { const r = p.getBoundingClientRect(); return { p, a: r.width * r.height }; })
    .filter(x => x.a > 60)
    .sort((a, b) => a.a - b.a);
  if (!cands.length) return 'no-path';
  const t = cands[0].p;
  t.dispatchEvent(new MouseEvent('pointerenter', { bubbles: true }));
  t.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  return 'clicked smallest state, area=' + Math.round(cands[0].a) + 'px2';
})()
"
sleep 12
echo "paths now (districts added): $(agent-browser eval "document.querySelectorAll('svg[aria-label=\"India AQI map\"] path').length")"
echo "back-to-india btn: $(agent-browser eval "(() => { const b=[...document.querySelectorAll('button')].find(e=>e.textContent.includes('वापस पूरा भारत')); return b ? 'yes' : 'no'; })()")"
agent-browser screenshot /tmp/vp-state-final.png >/dev/null 2>&1

echo
echo "=== 3. village search 'Bhopal' ==="
agent-browser eval "(() => { const el=[...document.querySelectorAll('button')].find(b=>b.textContent.includes('कोई भी कस्बा')); if(!el) return 'not-found'; el.click(); return 'opened'; })()"
sleep 2
agent-browser eval "(() => { const i=document.querySelector('input'); if(!i) return 'no-input'; if (i._valueTracker) i._valueTracker.setValue(''); const setter=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set; setter.call(i,'Bhopal'); i.dispatchEvent(new Event('input',{bubbles:true})); return 'filled:' + i.value; })()"
sleep 8
echo "geocode results shown: $(agent-browser eval "document.body.innerText.includes('Madhya Pradesh') ? 'yes' : 'no'")"
agent-browser eval "(() => { const el=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Bhopal'); if(!el) return 'not-found'; el.click(); return 'picked'; })()"
sleep 10
echo "make-my-city: $(agent-browser eval "document.body.innerText.includes('मेरा शहर बनाएँ') ? 'yes' : 'no'")"
echo "pin AQI card: $(agent-browser eval "document.body.innerText.includes('PM2.5 अभी') ? 'yes' : 'no'")"
agent-browser screenshot /tmp/vp-search-final.png >/dev/null 2>&1

echo
echo "=== 4. errors ==="
agent-browser errors 2>/dev/null | head -8
strings /tmp/verify-dev.log | grep -iE " error |⨯| 500 " | head -6
agent-browser close >/dev/null 2>&1
echo DONE
