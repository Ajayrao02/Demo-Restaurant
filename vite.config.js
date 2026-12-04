import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { Buffer } from 'node:buffer'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

function netlifyFunctionsDevPlugin() {
  return {
    name: 'netlify-functions-dev',
    configureServer(server) {
      const env = loadEnv(server.config.mode, process.cwd(), '')
      if (env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY) {
        process.env.GEMINI_API_KEY = env.GEMINI_API_KEY
      }
      if (env.GEMINI_MODEL && !process.env.GEMINI_MODEL) {
        process.env.GEMINI_MODEL = env.GEMINI_MODEL
      }

      server.middlewares.use('/.netlify/functions/chat', async (req, res, next) => {
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'Method not allowed' }))
          return
        }
        try {
          const chunks = []
          for await (const chunk of req) {
            chunks.push(chunk)
          }
          const bodyBuffer = Buffer.concat(chunks)
          const fnPath = path.resolve(process.cwd(), 'netlify/functions/chat.mjs')
          if (!fs.existsSync(fnPath)) return next()
          const mod = await server.ssrLoadModule('/netlify/functions/chat.mjs')
          const webReq = new Request(`http://${req.headers.host || 'localhost'}${req.originalUrl}`, {
            method: req.method,
            headers: req.headers,
            body: bodyBuffer,
          })
          const webRes = await mod.default(webReq)
          res.statusCode = webRes.status
          webRes.headers.forEach((value, key) => res.setHeader(key, value))
          const text = await webRes.text()
          res.end(text)
        } catch (err) {
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: err?.message || 'Internal error' }))
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), netlifyFunctionsDevPlugin()],
})
