import { createReadStream, readdirSync, existsSync } from 'node:fs'
import { defineConfig, type PreviewServer, type ViteDevServer } from 'vite'
import react from '@vitejs/plugin-react'

function localPhotos({middlewares}: PreviewServer | ViteDevServer) {
  const dir = 'work/photo-cache'
  middlewares.use('/local-photos', (req, res) => {
    if (!/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(req.headers.host ?? '') ||
        !['::1','127.0.0.1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress ?? '') ||
        !['same-origin','none',undefined].includes(req.headers['sec-fetch-site'])) {
      res.statusCode = 403
      return res.end()
    }
    const valid = /^(cn|bm|dpm)-[a-zA-Z0-9-]+\.(jpg|png)$/
    const file = req.url?.slice(1) ?? ''
    if (file === 'index.json') {
      res.setHeader('Content-Type', 'application/json')
      return res.end(JSON.stringify(existsSync(dir) ? readdirSync(dir).filter(name => valid.test(name)) : []))
    }
    if (!valid.test(file)) {
      res.statusCode = 404
      return res.end()
    }
    res.setHeader('Content-Type', file.endsWith('.png') ? 'image/png' : 'image/jpeg')
    res.setHeader('Cache-Control', 'private, max-age=3600')
    createReadStream(dir + '/' + file).on('error', () => { res.statusCode = 404; res.end() }).pipe(res)
  })
}

export default defineConfig({
  plugins: [react(), {
    name: 'local-photos',
    configureServer: localPhotos,
    configurePreviewServer: localPhotos,
    configResolved(config) { config.server.fs.deny.push('**/work/photo-cache/**') },
  }],
  base: './',
  optimizeDeps: { entries: ['index.html'] },
  server: { port: 5197, watch: { ignored: ['**/work/**'] } },
  build: {
    rolldownOptions: {
      output: { codeSplitting: { groups: [{ name: 'three', test: /node_modules[\\/]three[\\/]/ }] } }
    }
  }
})
