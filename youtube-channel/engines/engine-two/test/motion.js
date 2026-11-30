// node test/motion.js ep04/sN.js castKey t0 t1  -> listener motion energy (head angle path in degrees, head position path in cm), with and without the listening boost
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..'), [mod, key, a, b] = process.argv.slice(2);
const html = `<!doctype html><html><head><meta charset="utf-8"><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script></head><body style="margin:0"><script type="module" src="/${mod}"></script></body></html>`;
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(html); }
  const f = path.join(dir, path.normalize(u)); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : 'application/json' }); fs.createReadStream(f).pipe(r); }).listen(0, async () => {
  const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await br.newPage({ viewport: { width: 640, height: 360 } });
  await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.waitForFunction(() => window.ready === true, null, { timeout: 180000 });
  for (const off of [true, false]) { const r = await p.evaluate(([key, a, b, off]) => { window.NOLISTEN = off; const C = window.__C; let ang = 0, pos = 0, prevQ = null, prevP = null;
    for (let t = +a; t < +b; t += .1) { window.frame(t, .1); const h = C[key].head, q = h.getWorldQuaternion(new h.quaternion.constructor()), pp = C[key].headCenter();
      if (prevQ) { ang += 2 * Math.acos(Math.min(1, Math.abs(prevQ.dot(q)))) * 180 / Math.PI; pos += pp.distanceTo(prevP) * 100; } prevQ = q; prevP = pp.clone(); } return { ang: +ang.toFixed(1), pos: +pos.toFixed(1) }; }, [key, a, b, off]);
    console.log(off ? 'before (no boost)' : 'after (boost)', JSON.stringify(r)); } await br.close(); srv.close(); });
