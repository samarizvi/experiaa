import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'

// Minimal zero-dependency .env loader (loads only unset variables)
function loadEnvFile() {
  const envPath = path.resolve(process.cwd(), '.env')
  if (!fs.existsSync(envPath)) return
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/)
  for (const raw of lines) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const eq = line.indexOf('=')
    if (eq <= 0) continue
    const key = line.slice(0, eq).trim()
    let val = line.slice(eq + 1).trim()
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1)
    }
    if (!(key in process.env)) {
      process.env[key] = val
    }
  }
}

loadEnvFile()

const PORT = Number(process.env.API_PORT || 8787)
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || ''
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.0-flash'
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || 'http://localhost:5173'
const REQUEST_TIMEOUT_MS = 30_000
const MAX_BODY_BYTES = 64 * 1024

// Simple in-memory per-IP rate limiter (30 req / 60s)
const RATE_WINDOW_MS = 60_000
const RATE_MAX_REQUESTS = 30
const rateBuckets = new Map()

function isRateLimited(ip) {
  const now = Date.now()
  const entry = rateBuckets.get(ip) || { count: 0, resetAt: now + RATE_WINDOW_MS }
  if (now > entry.resetAt) {
    entry.count = 0
    entry.resetAt = now + RATE_WINDOW_MS
  }
  entry.count += 1
  rateBuckets.set(ip, entry)
  return entry.count > RATE_MAX_REQUESTS
}

const VALID_MOODS = new Set([
  'calm',
  'focused',
  'concerned',
  'frustrated',
  'encouraged',
])

const CHARACTER_PERSONAS = {
  arjun: `You are Arjun Rao, Technical Lead.
Voice: practical, analytical, candid, and cautious. You question unrealistic plans, protect system stability and QA buffers, and give concrete engineering trade-offs. You push back respectfully against Elena when promises outrun testing time.`,
  elena: `You are Elena Morales, Marketing Lead.
Voice: ambitious, persuasive, energetic, and client-focused. You care deeply about executive optics, renewal momentum, deadlines, and crisp storytelling. You push back respectfully against Arjun when caution risks losing client confidence.`,
  noah: `You are Noah Lindqvist, Operations Lead.
Voice: organised, resource-conscious, calm, and structured. You track remaining time, reserve budget, clear task ownership, team workload, and rehearsal windows. You challenge both rushed overpromising and endless debates without owners.`,
}

function sendJson(res, status, payload, origin) {
  const allowOrigin =
    origin === ALLOWED_ORIGIN ||
    /^http:\/\/localhost:\d+$/.test(origin || '')
      ? origin
      : ALLOWED_ORIGIN
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'X-Content-Type-Options': 'nosniff',
  })
  res.end(JSON.stringify(payload))
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let total = 0
    const chunks = []
    req.on('data', (chunk) => {
      total += chunk.length
      if (total > MAX_BODY_BYTES) {
        reject(new Error('PAYLOAD_TOO_LARGE'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8')
        resolve(text ? JSON.parse(text) : {})
      } catch {
        reject(new Error('INVALID_JSON'))
      }
    })
    req.on('error', reject)
  })
}

const TRANSIENT_HTTP_STATUSES = new Set([500, 502, 503, 504])
const GEMINI_MAX_ATTEMPTS = 3
const RETRY_BASE_DELAY_MS = 1_000

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function callGemini({ systemInstruction, userPrompt, temperature = 0.65 }) {
  if (!GEMINI_API_KEY) {
    const err = new Error('GEMINI_NOT_CONFIGURED')
    err.status = 503
    throw err
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    GEMINI_MODEL
  )}:generateContent`

  const requestBody = JSON.stringify({
    systemInstruction: { parts: [{ text: systemInstruction }] },
    contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
    generationConfig: {
      temperature,
      maxOutputTokens: 1024,
      responseMimeType: 'application/json',
      thinkingConfig: {
        thinkingLevel: 'LOW',
      },
    },
  })

  for (let attempt = 1; attempt <= GEMINI_MAX_ATTEMPTS; attempt += 1) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': GEMINI_API_KEY,
        },
        signal: controller.signal,
        body: requestBody,
      })

      if (!response.ok) {
        const requestId =
          response.headers.get('x-request-id') ||
          response.headers.get('x-goog-request-id') ||
          'n/a'
        let safeMessage = 'upstream error'
        try {
          const errJson = await response.json()
          if (typeof errJson?.error?.message === 'string' && errJson.error.message.trim()) {
            safeMessage = errJson.error.message.trim().slice(0, 240)
          }
        } catch {
          // ignore non-JSON error body
        }

        console.error(
          `[experia-api] Gemini HTTP ${response.status} (attempt ${attempt}/${GEMINI_MAX_ATTEMPTS}, reqId=${requestId}): ${safeMessage}`
        )

        const err = new Error(`GEMINI_HTTP_${response.status}`)
        err.status = 502

        if (TRANSIENT_HTTP_STATUSES.has(response.status) && attempt < GEMINI_MAX_ATTEMPTS) {
          clearTimeout(timer)
          await sleep(RETRY_BASE_DELAY_MS * 2 ** (attempt - 1))
          continue
        }
        throw err
      }

      const data = await response.json()
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text
      if (typeof rawText !== 'string' || !rawText.trim()) {
        const err = new Error('GEMINI_EMPTY_RESPONSE')
        err.status = 502
        throw err
      }

      return JSON.parse(rawText)
    } catch (error) {
      if (error?.name === 'AbortError') {
        console.error(
          `[experia-api] Gemini request timed out after ${REQUEST_TIMEOUT_MS}ms (attempt ${attempt}/${GEMINI_MAX_ATTEMPTS})`
        )
        const err = new Error('GEMINI_TIMEOUT')
        err.status = 504
        throw err
      }

      const isAlreadyClassified =
        typeof error?.message === 'string' &&
        (error.message.startsWith('GEMINI_') || error.message === 'INVALID_JSON')

      if (!isAlreadyClassified && attempt < GEMINI_MAX_ATTEMPTS) {
        const safeErr =
          typeof error?.message === 'string' ? error.message.slice(0, 160) : 'network error'
        console.error(
          `[experia-api] Gemini network error (attempt ${attempt}/${GEMINI_MAX_ATTEMPTS}): ${safeErr}`
        )
        clearTimeout(timer)
        await sleep(RETRY_BASE_DELAY_MS * 2 ** (attempt - 1))
        continue
      }

      throw error
    } finally {
      clearTimeout(timer)
    }
  }
}

function clamp(num, min, max) {
  return Math.max(min, Math.min(max, num))
}

function isPlainString(val, maxLen = 600) {
  return typeof val === 'string' && val.trim().length > 0 && val.length <= maxLen
}

async function handleChat(body) {
  if (
    !body ||
    !isPlainString(body.playerMessage, 800) ||
    !isPlainString(body?.character?.id, 60) ||
    !isPlainString(body?.character?.name, 100) ||
    !isPlainString(body?.scenario?.title, 120)
  ) {
    const err = new Error('INVALID_CHAT_REQUEST')
    err.status = 400
    throw err
  }

  const persona =
    CHARACTER_PERSONAS[body.character.id] ||
    `You are ${body.character.name}, ${body.character.role}. ${body.character.personality || ''}`

  const systemInstruction = `${persona}

STRICT RULES:
- Stay fully in character inside the workplace simulation "${body.scenario.title}".
- The player is the ${body.scenario.role || 'Project Lead'}.
- Never claim to modify game resources, metrics, scores, or endings.
- Do NOT sound generic or overly agreeable. Challenge unrealistic ideas when your role calls for it, reference prior decisions and current metrics accurately, and keep responses concise (2–4 sentences, plain text, no markdown).
- Return strictly valid JSON with keys:
  {
    "text": "your in-character reply",
    "mood": "calm" | "focused" | "concerned" | "frustrated" | "encouraged",
    "trustDelta": integer between -4 and 5
  }`

  const recentDecisions = Array.isArray(body.recentDecisions)
    ? body.recentDecisions.slice(-4).map((d) => `- ${d.stageTitle}: ${d.choiceLabel} (${d.consequenceTitle})`).join('\n')
    : 'None yet.'

  const recentHistory = Array.isArray(body.history)
    ? body.history.slice(-8).map((m) => `${m.senderName}: ${m.text}`).join('\n')
    : 'No prior conversation.'

  const objectives = Array.isArray(body.objectives)
    ? body.objectives.map((o) => `- [${o.done ? 'x' : ' '}] ${o.label}`).join('\n')
    : ''

  const userPrompt = `CURRENT SIMULATION STATE
Stage: ${body.stage?.label || ''} — ${body.stage?.title || ''}
Brief: ${body.stage?.brief || ''}
Resources: Time ${body.metrics?.timeRemaining ?? '?'}m left | Budget $${body.metrics?.budget ?? '?'} | Client Trust ${body.metrics?.clientTrust ?? '?'}/100 | Team Morale ${body.metrics?.teamMorale ?? '?'}/100 | Build Quality ${body.metrics?.quality ?? '?'}/100
Flags: ${(body.flags || []).join(', ') || 'none'}
Active Character Responsibilities: ${(body.character.responsibilities || []).join('; ')}

OBJECTIVES
${objectives}

PREVIOUS DECISIONS
${recentDecisions}

RECENT CONVERSATION WITH YOU
${recentHistory}

PLAYER JUST ASKED:
"${body.playerMessage.trim()}"

Respond strictly as JSON.`

  const parsed = await callGemini({ systemInstruction, userPrompt, temperature: 0.72 })

  const text = typeof parsed?.text === 'string' ? parsed.text.trim().slice(0, 750) : ''
  if (!text) {
    const err = new Error('INVALID_AI_RESPONSE')
    err.status = 502
    throw err
  }
  const mood = VALID_MOODS.has(parsed.mood)
    ? parsed.mood
    : body.character.currentMood || 'focused'
  const rawTrust = Number(parsed.trustDelta)
  const trustDelta = Number.isFinite(rawTrust) ? clamp(Math.round(rawTrust), -4, 5) : 0

  return {
    ok: true,
    source: 'ai',
    text,
    mood,
    trustDelta,
  }
}

async function handleClassifyDecision(body) {
  if (
    !body ||
    !isPlainString(body.playerText, 800) ||
    !Array.isArray(body.choices) ||
    body.choices.length === 0
  ) {
    const err = new Error('INVALID_CLASSIFY_REQUEST')
    err.status = 400
    throw err
  }

  const validChoices = body.choices
    .filter((c) => c && isPlainString(c.id, 80) && isPlainString(c.label, 160))
    .map((c) => ({
      id: c.id,
      label: c.label,
      summary: typeof c.summary === 'string' ? c.summary.slice(0, 300) : '',
    }))

  const validIds = new Set(validChoices.map((c) => c.id))

  const systemInstruction = `You classify a player's custom free-text leadership decision into one of the valid authored choices for the current simulation stage.

RULES:
- NEVER invent new choice IDs, resources, metrics, or outcomes.
- Only select a choice ID from the provided VALID CHOICES list.
- If the player's text is too vague, contradictory, off-topic, or clearly unrelated to the scenario, set "needsClarification": true and provide a short helpful "clarificationQuestion".
- Return strictly valid JSON:
  {
    "matchedChoiceId": string | null,
    "confidence": number between 0 and 1,
    "explanation": "1 concise sentence explaining why this matches",
    "needsClarification": boolean,
    "clarificationQuestion": "short clarifying prompt if needsClarification is true, else empty string"
  }`

  const userPrompt = `STAGE: ${body.stage?.title || ''}
BRIEF: ${body.stage?.brief || ''}

VALID CHOICES:
${validChoices.map((c) => `- id: "${c.id}" | label: "${c.label}" | summary: "${c.summary}"`).join('\n')}

PLAYER'S FREE-TEXT DECISION:
"${body.playerText.trim()}"

Classify strictly as JSON.`

  const parsed = await callGemini({ systemInstruction, userPrompt, temperature: 0.2 })

  const confidence = Number.isFinite(Number(parsed?.confidence))
    ? clamp(Number(parsed.confidence), 0, 1)
    : 0
  const matchedChoiceId =
    typeof parsed?.matchedChoiceId === 'string' && validIds.has(parsed.matchedChoiceId)
      ? parsed.matchedChoiceId
      : null
  const needsClarification =
    Boolean(parsed?.needsClarification) || !matchedChoiceId || confidence < 0.45

  return {
    ok: true,
    source: 'ai',
    matchedChoiceId: needsClarification ? null : matchedChoiceId,
    confidence,
    explanation:
      typeof parsed?.explanation === 'string'
        ? parsed.explanation.trim().slice(0, 260)
        : '',
    needsClarification,
    clarificationQuestion:
      typeof parsed?.clarificationQuestion === 'string' &&
      parsed.clarificationQuestion.trim()
        ? parsed.clarificationQuestion.trim().slice(0, 260)
        : 'Could you clarify which action you want the team to take — for example, negotiating scope, pushing faster, or protecting stability?',
  }
}

const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin || ''
  const url = new URL(req.url || '/', `http://localhost:${PORT}`)

  if (req.method === 'OPTIONS') {
    return sendJson(res, 204, {}, origin)
  }

  const ip = req.socket.remoteAddress || 'unknown'
  if (isRateLimited(ip)) {
    return sendJson(
      res,
      429,
      { ok: false, error: 'RATE_LIMITED', message: 'Too many requests. Please wait a moment.' },
      origin
    )
  }

  try {
    if (req.method === 'GET' && url.pathname === '/api/health') {
      return sendJson(
        res,
        200,
        {
          ok: true,
          aiConfigured: Boolean(GEMINI_API_KEY),
          model: GEMINI_API_KEY ? GEMINI_MODEL : null,
        },
        origin
      )
    }

    if (req.method === 'POST' && url.pathname === '/api/chat') {
      const body = await readJsonBody(req)
      const result = await handleChat(body)
      return sendJson(res, 200, result, origin)
    }

    if (req.method === 'POST' && url.pathname === '/api/classify-decision') {
      const body = await readJsonBody(req)
      const result = await handleClassifyDecision(body)
      return sendJson(res, 200, result, origin)
    }

    return sendJson(res, 404, { ok: false, error: 'NOT_FOUND' }, origin)
  } catch (err) {
    const code = err?.message || 'INTERNAL_ERROR'
    const status =
      code === 'PAYLOAD_TOO_LARGE'
        ? 413
        : code === 'INVALID_JSON'
        ? 400
        : err?.status || 500
    console.error(`[experia-api] ${req.method} ${url.pathname} -> ${status} (${code})`)
    return sendJson(
      res,
      status,
      { ok: false, error: code },
      origin
    )
  }
})

server.listen(PORT, () => {
  console.log(
    `[experia-api] listening on http://localhost:${PORT} (Gemini configured: ${
      GEMINI_API_KEY ? 'yes' : 'no — fallback mode'
    })`
  )
})
