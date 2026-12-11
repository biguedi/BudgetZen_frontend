import { FetchError } from 'ofetch'

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public errors: Record<string, string[]> = {},
    public data: any = null,
  ) {
    super(message)
  }

  /** Premier message d'erreur pour un champ. */
  field(name: string): string | undefined {
    return this.errors[name]?.[0]
  }
}

function toApiError(e: unknown): ApiError {
  if (e instanceof FetchError) {
    const status = e.response?.status ?? 0
    const data: any = e.data
    let message = data?.message || 'Une erreur est survenue.'
    if (status === 0) message = 'Impossible de joindre le serveur. Vérifiez votre connexion.'
    else if (status === 429) message = data?.errors?.email?.[0] || 'Trop de requêtes. Patientez quelques instants.'
    else if (status === 419) message = 'Session expirée. Rechargez la page.'
    else if (status >= 500) message = 'Erreur du serveur. Réessayez plus tard.'
    return new ApiError(message, status, data?.errors ?? {}, data)
  }
  return new ApiError((e as Error)?.message || 'Erreur inconnue.', 0)
}

/**
 * Client HTTP commun (8.3) : préfixe /api/v1, cookies Sanctum + CSRF, gestion des erreurs.
 */
export function useApi() {
  const client = useSanctumClient()
  const user = useSanctumUser()
  const config = useRuntimeConfig()

  async function request<T = any>(method: string, url: string, opts: { query?: any, body?: any } = {}): Promise<T> {
    try {
      return await client<T>(`/api/v1${url}`, { method: method as any, query: opts.query, body: opts.body })
    }
    catch (e) {
      const err = toApiError(e)
      if (err.status === 401 && user.value) {
        user.value = null
        await navigateTo('/login')
      }
      throw err
    }
  }

  /** Télécharge un fichier (exports CSV, XLSX, PDF, données). */
  async function download(url: string, query: Record<string, any> = {}, fallbackName = 'export') {
    try {
      const res = await client.raw(`/api/v1${url}`, { method: 'GET', query, responseType: 'blob' })
      const disposition = res.headers.get('content-disposition') || ''
      const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(disposition)
      const name = match?.[1] ? decodeURIComponent(match[1]) : fallbackName
      const blobUrl = URL.createObjectURL(res._data as Blob)
      const a = document.createElement('a')
      a.href = blobUrl
      a.download = name
      document.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(blobUrl), 2000)
    }
    catch (e) {
      const err = toApiError(e)
      // Les erreurs d'un blob arrivent sous forme de Blob : on tente de lire le JSON.
      if (e instanceof FetchError && e.data instanceof Blob) {
        try { err.message = JSON.parse(await e.data.text()).message || err.message }
        catch { /* ignore */ }
      }
      throw err
    }
  }

  /** URL absolue d'une ressource de l'API (ex. pièce jointe ouverte dans un nouvel onglet). */
  const url = (path: string) => `${config.public.apiBase}/api/v1${path}`

  return {
    get: <T = any>(url: string, query?: any) => request<T>('GET', url, { query }),
    post: <T = any>(url: string, body?: any) => request<T>('POST', url, { body }),
    put: <T = any>(url: string, body?: any) => request<T>('PUT', url, { body }),
    patch: <T = any>(url: string, body?: any) => request<T>('PATCH', url, { body }),
    del: <T = any>(url: string, body?: any) => request<T>('DELETE', url, { body }),
    upload: <T = any>(url: string, form: FormData) => request<T>('POST', url, { body: form }),
    download,
    url,
  }
}
