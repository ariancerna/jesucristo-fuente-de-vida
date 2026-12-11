import { useEffect, useMemo, useState } from 'react'
import { defaultBlogData } from '../data/blog'

/* Caché de módulo para el JSON publicado: se pide una sola vez por sesión. */
let published = null

/**
 * Datos del blog en dos niveles de prioridad:
 *   1. /data/posts.json publicado en el sitio.
 *   2. Respaldo empaquetado en el bundle.
 */
export default function useBlogData() {
  const [data, setData] = useState(() => published ?? defaultBlogData)

  useEffect(() => {
    if (published) return
    const ctrl = new AbortController()
    fetch('/data/posts.json', { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json && Array.isArray(json.posts) && json.posts.length > 0) {
          published = json
          setData(json)
        }
      })
      .catch(() => {
        /* sin red o archivo ausente: se queda el respaldo empaquetado */
      })
    return () => ctrl.abort()
  }, [])

  return useMemo(() => {
    const all = data.posts ?? []
    const featured = all.find((p) => p.id === data.featuredId) ?? all[0] ?? null
    const posts = all.filter((p) => p !== featured)
    return { featured, posts, all }
  }, [data])
}
