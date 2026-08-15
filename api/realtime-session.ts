/**
 * Handshake WebRTC unificado: el browser manda el SDP offer;
 * el servidor autentica con OPENAI_API_KEY y devuelve el SDP answer.
 * La API key nunca sale del servidor.
 */
import { buildRealtimeSessionPayload } from '../src/lib/juliaRealtimeConfig'

type Req = {
  method?: string
  body?: { language?: string; sdp?: string }
}

type Res = {
  status: (code: number) => Res
  json: (body: unknown) => void
}

export default async function handler(req: Req, res: Res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) {
    res.status(500).json({ error: 'Falta OPENAI_API_KEY en el servidor' })
    return
  }

  const language = typeof req.body?.language === 'string' ? req.body.language : 'es'
  const sdp = typeof req.body?.sdp === 'string' ? req.body.sdp : ''
  if (!sdp.trim()) {
    res.status(400).json({ error: 'Falta el SDP offer del navegador' })
    return
  }

  try {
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
      res.status(response.status).json({ error: message })
      return
    }

    if (!answerSdp.includes('v=0')) {
      res.status(502).json({ error: 'Respuesta de OpenAI sin SDP válido' })
      return
    }

    res.status(200).json({ sdp: answerSdp })
  } catch (error) {
    console.error('[realtime-session]', error)
    res.status(500).json({ error: 'No se pudo crear la sesión Realtime' })
  }
}
