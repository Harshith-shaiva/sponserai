// Minimal static file server for the production build
const http = require('http')
const fs   = require('fs')
const path = require('path')
const PORT = 5173
const DIST = path.join(__dirname, 'dist')

const mime = {
  '.html': 'text/html', '.js': 'application/javascript',
  '.css': 'text/css',   '.svg': 'image/svg+xml',
  '.png': 'image/png',  '.ico': 'image/x-icon',
  '.json': 'application/json', '.woff2': 'font/woff2',
}

http.createServer((req, res) => {
  let filePath = path.join(DIST, req.url === '/' ? '/index.html' : req.url)
  // SPA fallback — all unknown paths serve index.html
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST, 'index.html')
  }
  const ext  = path.extname(filePath)
  const type = mime[ext] || 'application/octet-stream'
  res.writeHead(200, { 'Content-Type': type })
  fs.createReadStream(filePath).pipe(res)
}).listen(PORT, () => {
  console.log(`SponsorAI frontend serving on http://localhost:${PORT}`)
})
