// One Gemini Live session on an ephemeral token, watched for 720 s.
// RED (exit 1): a socket closes with no goAway before it. GREEN (exit 0): none did.
// Flags: --auth=token|key  --model=<id>  --until=<s>  --resume-at=<s> (reconnect with the resumption handle)
import { GoogleGenAI, Modality } from '@google/genai'

const arg = (name, dflt) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] ?? dflt
const auth = arg('auth', 'token')
const model = arg('model', 'gemini-4-live')
const resumeAt = Number(arg('resume-at', 0))
const apiKey = process.env.GEMINI_API_KEY
if (!apiKey) throw new Error('Set GEMINI_API_KEY')
const httpOptions = { apiVersion: 'v1beta' }

const t0 = Date.now()
const log = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s]`, ...a)

let ai
if (auth === 'key') {
  ai = new GoogleGenAI({ apiKey, httpOptions })
} else {
  // A token as the docs show: one use, valid 60 minutes.
  const { name } = await new GoogleGenAI({ apiKey }).authTokens.create({
    config: { uses: 1, expireTime: new Date(Date.now() + 60 * 60_000).toISOString(), httpOptions },
  })
  log('token minted')
  ai = new GoogleGenAI({ apiKey: name, httpOptions })
}
log(`model=${model} auth=${auth} resumeAt=${resumeAt}`)

const config = {
  responseModalities: [Modality.AUDIO],
  sessionResumption: {},
  contextWindowCompression: { slidingWindow: {} },
}
let handle = null
let current = null
const goAways = new Set()

function finish(red) {
  log(red ? 'RED: a socket closed with no goAway first' : 'GREEN: no socket closed without a goAway')
  process.exit(red ? 1 : 0)
}

function open(n, extra = {}) {
  return ai.live.connect({
    model,
    config: { ...config, ...extra },
    callbacks: {
      onopen: () => log(`#${n} open`),
      onmessage: (m) => {
        if (m.goAway) { goAways.add(n); log(`#${n} goAway`, JSON.stringify(m.goAway)) }
        if (m.sessionResumptionUpdate?.resumable && m.sessionResumptionUpdate.newHandle) handle = m.sessionResumptionUpdate.newHandle
        if (m.serverContent?.turnComplete) log(`#${n} turnComplete`)
      },
      onclose: (e) => {
        const retired = current?.n !== n
        log(`#${n} close code=${e.code} reason=${JSON.stringify(e.reason)} goAway=${goAways.has(n)}${retired ? ' (closed by client)' : ''}`)
        if (!retired) finish(!goAways.has(n))
      },
    },
  }).then((session) => ({ n, session }))
}

current = await open(1)
const ask = () => current.session?.sendRealtimeInput({ text: 'What time is it?' })
ask()
setInterval(ask, 60_000)

if (resumeAt) setTimeout(async () => {
  const previous = current
  log(`resuming with handle: ${handle ? 'yes' : 'none'}`)
  current = { n: previous.n + 1 }
  const opening = open(previous.n + 1, { sessionResumption: { handle } })
  previous.session.close()
  current = await opening
}, resumeAt * 1000)

setTimeout(() => finish(false), Number(arg('until', 720)) * 1000)
