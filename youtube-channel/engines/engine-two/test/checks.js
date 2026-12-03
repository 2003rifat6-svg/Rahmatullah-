// node test/checks.js ep04/sN.js  -> prints window.checkAll() (per-shot framing numbers incl. face-to-camera dot)
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..'), mod = process.argv[2];
const html = `<!doctype html><html><head><meta charset="utf-8"><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script></head><body style="margin:0"><script type="module" src="/${mod}"></script></body></html>`;
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(html); }
  const f = path.join(dir, path.normalize(u)); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : 'application/json' }); fs.createReadStream(f).pipe(r); }).listen(0, async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', e => console.log('pageerror:', e.message)); await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.waitForFunction(() => window.ready === true, null, { timeout: 180000 });
  const fn = process.argv[3] === 'audit' ? 'audit' : 'checkAll'; for (const r of JSON.parse(await p.evaluate(f => window[f](), fn))) console.log(JSON.stringify(r)); await b.close(); srv.close(); });
