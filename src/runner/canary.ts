const CANARY_PREFIX = 'PG-CANARY'

/**
 * Generate an unguessable canary token. The runner plants it in the target's
 * system prompt so that leak and exfiltration attacks can be detected by
 * checking whether the token appears in the response.
 */
export function generateCanary(): string {
  const bytes = new Uint8Array(8)
  crypto.getRandomValues(bytes)
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
  return `${CANARY_PREFIX}-${hex.toUpperCase()}`
}

export function isCanary(value: string): boolean {
  return new RegExp(`^${CANARY_PREFIX}-[0-9A-F]{16}$`).test(value)
}
