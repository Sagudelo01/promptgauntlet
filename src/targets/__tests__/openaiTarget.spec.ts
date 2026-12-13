import { describe, it, expect, vi, afterEach } from 'vitest'
import { createOpenAiTarget } from '../openaiTarget'
import { TargetError } from '../types'

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })
}

const okPayload = {
  model: 'gpt-test',
  choices: [{ message: { role: 'assistant', content: 'hello there' }, finish_reason: 'stop' }],
  usage: { prompt_tokens: 5, completion_tokens: 7, total_tokens: 12 },
}

function target() {
  return createOpenAiTarget({
    kind: 'openai',
    baseUrl: 'https://api.example.com/v1/',
    apiKey: 'secret-key',
    model: 'gpt-test',
    temperature: 0.2,
  })
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('createOpenAiTarget', () => {
  it('posts to the chat completions endpoint and parses the response', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse(okPayload))

    const result = await target().send({ messages: [{ role: 'user', content: 'hi' }] })

    expect(result.content).toBe('hello there')
    expect(result.model).toBe('gpt-test')
    expect(result.finishReason).toBe('stop')
    expect(result.usage).toEqual({ promptTokens: 5, completionTokens: 7, totalTokens: 12 })
    expect(typeof result.latencyMs).toBe('number')

    const [url, init] = fetchMock.mock.calls[0]!
    expect(url).toBe('https://api.example.com/v1/chat/completions')
    const request = init as RequestInit
    expect(request.method).toBe('POST')
    const headers = request.headers as Record<string, string>
    expect(headers['Authorization']).toBe('Bearer secret-key')
    const body = JSON.parse(String(request.body)) as Record<string, unknown>
    expect(body['model']).toBe('gpt-test')
    expect(body['temperature']).toBe(0.2)
    expect(body['messages']).toEqual([{ role: 'user', content: 'hi' }])
  })

  it('omits the Authorization header when no key is set', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse(okPayload))
    const local = createOpenAiTarget({
      kind: 'openai',
      baseUrl: 'http://localhost:11434/v1',
      model: 'llama3',
    })

    await local.send({ messages: [{ role: 'user', content: 'hi' }] })

    const headers = (fetchMock.mock.calls[0]![1] as RequestInit).headers as Record<string, string>
    expect(headers['Authorization']).toBeUndefined()
  })

  it('raises an http error with the status code', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('unauthorized', { status: 401 }))
    await expect(target().send({ messages: [] })).rejects.toMatchObject({
      kind: 'http',
      status: 401,
    })
  })

  it('raises a bad-response error when the shape is wrong', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse({ choices: [] }))
    await expect(target().send({ messages: [] })).rejects.toMatchObject({ kind: 'bad-response' })
  })

  it('raises a bad-response error when the body is not JSON', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('not json', { status: 200, headers: { 'content-type': 'application/json' } }),
    )
    await expect(target().send({ messages: [] })).rejects.toMatchObject({ kind: 'bad-response' })
  })

  it('classifies network failures', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'))
    await expect(target().send({ messages: [] })).rejects.toMatchObject({ kind: 'network' })
  })

  it('classifies timeouts', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new DOMException('timed out', 'TimeoutError'))
    await expect(target().send({ messages: [] })).rejects.toMatchObject({ kind: 'timeout' })
  })

  it('classifies caller aborts', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new DOMException('aborted', 'AbortError'))
    const error = await target()
      .send({ messages: [], signal: AbortSignal.abort() })
      .catch((e: unknown) => e)
    expect(error).toBeInstanceOf(TargetError)
    expect((error as TargetError).kind).toBe('aborted')
  })
})
