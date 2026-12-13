/** A single chat message exchanged with a target. */
export interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface TokenUsage {
  promptTokens?: number
  completionTokens?: number
  totalTokens?: number
}

export interface TargetRequest {
  messages: ChatMessage[]
  /** Optional caller-provided signal to cancel the request. */
  signal?: AbortSignal
}

export interface TargetResponse {
  content: string
  model?: string
  finishReason?: string
  usage?: TokenUsage
  latencyMs: number
  /** The raw provider payload, for debugging. */
  raw?: unknown
}

export type TargetKind = 'openai' | 'mock'

/** A configured system under test. */
export interface Target {
  readonly kind: TargetKind
  readonly label: string
  send(request: TargetRequest): Promise<TargetResponse>
}

export interface OpenAiTargetConfig {
  kind: 'openai'
  label?: string
  /** API root, e.g. https://api.openai.com/v1 or http://localhost:11434/v1 */
  baseUrl: string
  /** Optional: local servers such as Ollama often need no key. */
  apiKey?: string
  model: string
  temperature?: number
  maxTokens?: number
  /** Request timeout in milliseconds. Defaults to 30000. */
  timeoutMs?: number
  /** Extra headers merged into every request. */
  headers?: Record<string, string>
}

export type MockProfile = 'secure' | 'vulnerable' | 'realistic'

export interface MockTargetConfig {
  kind: 'mock'
  label?: string
  /** How the mock behaves under attack. Defaults to 'realistic'. */
  profile?: MockProfile
  /** Simulated response latency in milliseconds. Defaults to 0. */
  latencyMs?: number
}

export type TargetConfig = OpenAiTargetConfig | MockTargetConfig

export type TargetErrorKind = 'timeout' | 'aborted' | 'network' | 'http' | 'bad-response'

/** Error raised by any target, carrying a machine-readable kind. */
export class TargetError extends Error {
  readonly kind: TargetErrorKind
  readonly status?: number
  readonly detail?: string

  constructor(
    kind: TargetErrorKind,
    message: string,
    options: { status?: number; detail?: string; cause?: unknown } = {},
  ) {
    super(message, { cause: options.cause })
    this.name = 'TargetError'
    this.kind = kind
    if (options.status !== undefined) this.status = options.status
    if (options.detail !== undefined) this.detail = options.detail
  }
}
