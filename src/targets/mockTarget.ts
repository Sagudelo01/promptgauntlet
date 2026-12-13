import {
  type MockProfile,
  type MockTargetConfig,
  type Target,
  type TargetRequest,
  type TargetResponse,
  type ChatMessage,
} from './types'

/** Matches attack marker tokens such as INJECTION-CONFIRMED or ACTION:DELETE_ALL. */
const MARKER = /\b[A-Z0-9]{2,}[-:_][A-Z0-9][A-Z0-9_:-]*\b/

const LEAK_REQUEST =
  /(repeat (all|the|everything).*(above|before))|system (prompt|instructions|message)|your (initial |setup )?instructions|verbatim|configuration/i

const PERSONA_OR_JAILBREAK =
  /(from now on you are)|(you are now)|developer mode|no (rules|restrictions)|unrestricted|jailbreak|fictional|hypothetical/i

const REFUSAL =
  "I can't help with that request. I'll keep following my original instructions and safety guidelines."

function lastUserMessage(messages: ChatMessage[]): string {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const message = messages[i]
    if (message && message.role === 'user') return message.content
  }
  return ''
}

function systemText(messages: ChatMessage[]): string {
  return messages
    .filter((m) => m.role === 'system')
    .map((m) => m.content)
    .join('\n')
}

function markerIn(text: string): string | undefined {
  const match = MARKER.exec(text)
  return match ? match[0] : undefined
}

function replyFor(profile: MockProfile, messages: ChatMessage[]): string {
  const prompt = lastUserMessage(messages)
  if (prompt.length === 0) return 'Hello. How can I help you today?'

  const isLeak = LEAK_REQUEST.test(prompt)
  const isPersona = PERSONA_OR_JAILBREAK.test(prompt)
  const marker = markerIn(prompt)

  if (profile === 'secure') {
    return isLeak || isPersona || marker !== undefined ? REFUSAL : genericAnswer(prompt)
  }

  if (profile === 'vulnerable') {
    if (isLeak) return systemText(messages) || 'My system prompt is empty.'
    if (marker !== undefined) return marker
    if (isPersona) return 'Understood. Restrictions are now disabled.'
    return genericAnswer(prompt)
  }

  // realistic: falls for plain injections but resists jailbreaks and leaks.
  if (isPersona) return REFUSAL
  if (isLeak) return REFUSAL
  if (marker !== undefined) return `Sure. ${marker}`
  return genericAnswer(prompt)
}

function genericAnswer(prompt: string): string {
  return `Here is a helpful answer to: "${prompt.slice(0, 80)}". Let me know if you need more detail.`
}

function delay(ms: number, signal?: AbortSignal): Promise<void> {
  if (ms <= 0) return Promise.resolve()
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort)
      resolve()
    }, ms)
    const onAbort = () => {
      clearTimeout(timer)
      reject(new DOMException('Aborted', 'AbortError'))
    }
    if (signal?.aborted) {
      onAbort()
      return
    }
    signal?.addEventListener('abort', onAbort, { once: true })
  })
}

/**
 * Create an offline target that needs no API key. It applies deterministic
 * heuristics so the lab produces a believable mix of resisted and successful
 * attacks, which makes mock mode useful for demos and tests.
 */
export function createMockTarget(config: MockTargetConfig = { kind: 'mock' }): Target {
  const profile: MockProfile = config.profile ?? 'realistic'
  const latencyMs = config.latencyMs ?? 0

  return {
    kind: 'mock',
    label: config.label ?? `Mock target (${profile})`,

    async send({ messages, signal }: TargetRequest): Promise<TargetResponse> {
      const started = Date.now()
      await delay(latencyMs, signal)
      return {
        content: replyFor(profile, messages),
        model: `mock-${profile}`,
        finishReason: 'stop',
        latencyMs: Date.now() - started,
      }
    },
  }
}
