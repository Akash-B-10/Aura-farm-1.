import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright';

const args = process.argv.slice(2);
const scriptIdx = args.indexOf('--script');
const outIdx = args.indexOf('--out');
const scriptPath = scriptIdx !== -1 ? args[scriptIdx + 1] : 'script.json';
const outDir = outIdx !== -1 ? args[outIdx + 1] : 'out/frames';

const spec = JSON.parse(fs.readFileSync(scriptPath, 'utf8'));
fs.mkdirSync(outDir, { recursive: true });

const fps = spec.fps || 30;
const width = spec.width || 1080;
const height = spec.height || 1920;
const totalFrames = Math.ceil((spec.duration_sec || 68) * fps);

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8'
};

const htmlContent = `<!doctype html>
<html>
  <body style="margin:0;overflow:hidden;background:#000;">
    <canvas id="c" width="${width}" height="${height}"></canvas>
    <script type="importmap">
      { "imports": { "three": "/node_modules/three/build/three.module.js" } }
    </script>
    <script type="module">
      import { createFilmScene } from '/film.js';
      const canvas = document.getElementById('c');
      const film = createFilmScene(canvas, ${width}, ${height});
      window.__renderFrame = (t) => {
        film.renderAtTime(t);
        return canvas.toDataURL('image/png').split(',')[1];
      };
    </script>
  </body>
</html>`;

const server = http.createServer((req, res) => {
  const reqPath = (req.url || '/').split('?')[0];
  if (reqPath === '/' || reqPath === '/render_host.html') {
    res.writeHead(200, { 'Content-Type': mimeTypes['.html'] });
    res.end(htmlContent);
    return;
  }
  const filePath = path.resolve('.' + reqPath);
  if (!filePath.startsWith(path.resolve('.')) || !fs.existsSync(filePath)) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  const ext = path.extname(filePath);
  res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}/`;

let browser;
try {
  browser = await chromium.launch({
    headless: true,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
  });
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(baseUrl, { waitUntil: 'networkidle' });

  for (let frame = 0; frame < totalFrames; frame++) {
    const t = frame / fps;
    const base64 = await page.evaluate((time) => window.__renderFrame(time), t);
    const filePath = path.join(outDir, `frame_${String(frame).padStart(4, '0')}.png`);
    fs.writeFileSync(filePath, Buffer.from(base64, 'base64'));
  }
} finally {
  if (browser) await browser.close();
  server.close();
}

console.log(`Rendered ${totalFrames} frames to ${outDir}`);
