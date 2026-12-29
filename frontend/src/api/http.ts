export class ApiError extends Error {
  status: number
  /** What went wrong as a word, where the backend sends one beside the text (`code`). */
  code: string | null
  constructor(message: string, status: number, code: string | null = null) {
    super(message)
    this.status = status
    this.code = code
    this.name = 'ApiError'
  }
}

/** `code` of an error's body: beside the text, or inside `detail` or `error`. */
async function errorCode(resp: Response): Promise<string | null> {
  try {
    const data = await resp.clone().json()
    const code = data?.code ?? data?.detail?.code ?? data?.error?.code
    return typeof code === 'string' ? code : null
  } catch {
    return null
  }
}

async function parseErrorBody(resp: Response): Promise<string> {
  try {
    const data = await resp.clone().json()
    if (typeof data?.detail?.message === 'string') return data.detail.message
    if (typeof data?.error === 'string') return data.error
    if (typeof data?.detail === 'string') return data.detail
    if (typeof data?.error?.message === 'string') return data.error.message
    return JSON.stringify(data)
  } catch {
    return resp.statusText || `HTTP ${resp.status}`
  }
}

export async function apiFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const resp = await fetch(url, init)
  if (!resp.ok) {
    throw new ApiError(await parseErrorBody(resp), resp.status, await errorCode(resp))
  }
  const text = await resp.text()
  return (text ? JSON.parse(text) : undefined) as T
}

export function apiJson<T>(url: string, body: unknown, method = 'POST'): Promise<T> {
  return apiFetch<T>(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

/** True when the request failed because the backing model process isn't running. */
export function isModelInactive(err: unknown): boolean {
  return err instanceof ApiError && err.status === 503
}
