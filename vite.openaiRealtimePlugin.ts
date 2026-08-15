import type { Plugin } from 'vite'
import { loadEnv } from 'vite'
import { buildRealtimeSessionPayload } from './src/lib/juliaRealtimeConfig'

/** Middleware local que imita `/api/realtime-session` en `npm run dev`. */
export function openaiRealtimeDevPlugin(): Plugin {
  return {
    name: 'openai-realtime-dev',
    configureServer(server) {
      server.middlewares.use('/api/realtime-session', (req, res, next) => {
        if (req.method !== 'POST') {
          next()
          return
        }

        void (async () => {
          try {
            const chunks: Buffer[] = []
            for await (const chunk of req) {
              chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
            }
            const raw = Buffer.concat(chunks).toString('utf8')
            const body = raw ? (JSON.parse(raw) as { language?: string; sdp?: string }) : {}
            const language = body.language || 'es'
            const sdp = typeof body.sdp === 'string' ? body.sdp : ''

            const env = loadEnv(server.config.mode, process.cwd(), '')
            const apiKey = env.OPENAI_API_KEY || process.env.OPENAI_API_KEY
            if (!apiKey) {
              res.statusCode = 500
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ error: 'Falta OPENAI_API_KEY en .env' }))
              return
            }

            if (!sdp.trim()) {
              res.statusCode = 400
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ error: 'Falta el SDP offer del navegador' }))
              return
            }

            const session = JSON.stringify(buildRealtimeSessionPayload(language))
            const fd = new FormData()
            fd.set('sdp', sdp)
            fd.set('session', session)

            const response = await fetch('https://api.openai.com/v1/realtime/calls', {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${apiKey}`,
              },
              body: fd,
            })

            const answerSdp = await response.text()

            if (!response.ok) {
              let message = 'OpenAI rechazó la conexión de voz'
              try {
                const parsed = JSON.parse(answerSdp) as { error?: { message?: string } }
                if (parsed.error?.message) message = parsed.error.message
              } catch {
                if (answerSdp.trim()) message = answerSdp.slice(0, 240)
              }
              console.error('[openai-realtime-dev] OpenAI error', response.status, message)
              res.statusCode = response.status
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ error: message }))
              return
            }

            if (!answerSdp.includes('v=0')) {
              res.statusCode = 502
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ error: 'Respuesta de OpenAI sin SDP válido' }))
              return
            }

            res.statusCode = 200
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ sdp: answerSdp }))
          } catch (error) {
            console.error('[openai-realtime-dev]', error)
            res.statusCode = 500
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ error: 'No se pudo crear la sesión Realtime' }))
          }
        })()
      })
    },
  }
}
