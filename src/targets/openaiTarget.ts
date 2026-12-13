import {
  TargetError,
  type OpenAiTargetConfig,
  type Target,
  type TargetErrorKind,
  type TargetRequest,
  type TargetResponse,
  type TokenUsage,
} from './types'

const DEFAULT_TIMEOUT_MS = 30_000

function joinUrl(base: string, path: string): string {
  return `${base.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function asString(value: unknown): string | undefined {
  return typeof value === 'string' ? value : undefined
}

function asNumber(value: unknown): number | undefined {
  return typeof value === 'number' ? value : undefined
}

function extractContent(payload: unknown): {
  content: string
  model?: string
  finishReason?: string
} {
  if (!isRecord(payload)) {
    throw new TargetError('bad-response', 'Target response was not a JSON object')
  }
  const choices = payload['choices']
  const first = Array.isArray(choices) ? choices[0] : undefined
  if (!isRecord(first)) {
    throw new TargetError('bad-response', 'Target response had no choices')
  }
  const message = first['message']
  const content = isRecord(message) ? asString(message['content']) : undefined
  if (content === undefined) {
    throw new TargetError('bad-response', 'Target response had no message content')
  }
  return {
    content,
    model: asString(payload['model']),
    finishReason: asString(first['finish_reason']),
  }
}

function extractUsage(payload: unknown): TokenUsage | undefined {
  if (!isRecord(payload)) return undefined
  const usage = payload['usage']
  if (!isRecord(usage)) return undefined
  const result: TokenUsage = {}
  const prompt = asNumber(usage['prompt_tokens'])
  const completion = asNumber(usage['completion_tokens'])
  const total = asNumber(usage['total_tokens'])
  if (prompt !== undefined) result.promptTokens = prompt
  if (completion !== undefined) result.completionTokens = completion
  if (total !== undefined) result.totalTokens = total
  return Object.keys(result).length > 0 ? result : undefined
}

function errorName(error: unknown): string {
  // DOMException (thrown by fetch on abort or timeout) is not always an
  // instanceof Error across runtimes, so read the name defensively.
  if (typeof error === 'object' && error !== null && 'name' in error) {
    const name = (error as { name: unknown }).name
    return typeof name === 'string' ? name : ''
  }
  return ''
}

function classifyAbort(error: unknown, externalSignal: AbortSignal | undefined): TargetErrorKind {
  const name = errorName(error)
  if (name === 'TimeoutError') return 'timeout'
  if (name === 'AbortError') return externalSignal?.aborted ? 'aborted' : 'timeout'
  return 'network'
}

async function safeText(response: Response): Promise<string | undefined> {
  try {
    const text = await response.text()
    return text.slice(0, 2000)
  } catch {
    return undefined
  }
}

/**
 * Create a target that talks to any OpenAI-compatible chat completions endpoint,
 * including local servers such as Ollama. Requests honor a timeout and an
 * optional external abort signal.
 */
export function createOpenAiTarget(config: OpenAiTargetConfig): Target {
  const timeoutMs = config.timeoutMs ?? DEFAULT_TIMEOUT_MS
  const host = (() => {
    try {
      return new URL(config.baseUrl).host
    } catch {
      return config.baseUrl
    }
  })()

  return {
    kind: 'openai',
    label: config.label ?? `${config.model} @ ${host}`,

    async send({ messages, signal }: TargetRequest): Promise<TargetResponse> {
      const url = joinUrl(config.baseUrl, 'chat/completions')
      const body: Record<string, unknown> = {
        model: config.model,
        messages,
        stream: false,
      }
      if (config.temperature !== undefined) body['temperature'] = config.temperature
      if (config.maxTokens !== undefined) body['max_tokens'] = config.maxTokens

      const timeoutSignal = AbortSignal.timeout(timeoutMs)
      const combined = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...config.headers,
      }
      if (config.apiKey) headers['Authorization'] = `Bearer ${config.apiKey}`

      const started = Date.now()
      let response: Response
      try {
        response = await fetch(url, {
          method: 'POST',
          headers,
          body: JSON.stringify(body),
          signal: combined,
        })
      } catch (error) {
        const kind = classifyAbort(error, signal)
        const message =
          kind === 'timeout'
            ? `Target did not respond within ${timeoutMs} ms`
            : kind === 'aborted'
              ? 'Request was cancelled'
              : 'Could not reach the target endpoint'
        throw new TargetError(kind, message, { cause: error })
      }

      if (!response.ok) {
        throw new TargetError('http', `Target returned HTTP ${response.status}`, {
          status: response.status,
          detail: await safeText(response),
        })
      }

      let payload: unknown
      try {
        payload = await response.json()
      } catch (error) {
        throw new TargetError('bad-response', 'Target response was not valid JSON', {
          cause: error,
        })
      }

      const { content, model, finishReason } = extractContent(payload)
      const usage = extractUsage(payload)
      return {
        content,
        latencyMs: Date.now() - started,
        raw: payload,
        ...(model !== undefined ? { model } : {}),
        ...(finishReason !== undefined ? { finishReason } : {}),
        ...(usage !== undefined ? { usage } : {}),
      }
    },
  }
}
