import type { WeddingSettings, Ceremony, GalleryItem, Guest, DirectusResponse } from '~/shared/types'

export function useDirectus() {
  const config = useRuntimeConfig()

  const baseUrl = config.public?.directusUrl || ''
  const token = config.public?.directusToken || ''

  function directusFetch<T>(
    endpoint: string,
    params?: Record<string, any>
  ): Promise<DirectusResponse<T>> {
    const headers: Record<string, string> = {}

    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }

    return $fetch(`${baseUrl}${endpoint}`, {
      headers,
      params,
    })
  }

  async function getWeddingSettings(): Promise<WeddingSettings> {
    const res = await directusFetch<WeddingSettings>('/items/wedding_settings')

    if (!res.data) {
      throw createError({
        statusCode: 500,
        statusMessage: 'Wedding settings not found',
      })
    }

    return res.data
  }

  async function getCeremonies(): Promise<Ceremony[]> {
    const res = await directusFetch<Ceremony[]>('/items/ceremonies', {
      sort: 'sort',
    })

    return res.data || []
  }

  async function getGallery(): Promise<GalleryItem[]> {
    const res = await directusFetch<GalleryItem[]>('/items/gallery_items', {
      sort: 'sort',
    })

    return res.data || []
  }

  // ✅ FIXED (clean + reusable)
  async function getGuest(code: string): Promise<Guest> {
    const res = await directusFetch<Guest[]>('/items/guests', {
      'filter[code][_eq]': code,
      limit: 1,
    })

    const guest = res.data?.[0]

    if (!guest) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Guest not found',
      })
    }

    return guest
  }

  function assetUrl(
    fileId: string,
    transforms?: { width?: number; height?: number; quality?: number }
  ): string {
    if (!fileId) return ''

    const params = new URLSearchParams()

    if (transforms?.width) params.set('width', String(transforms.width))
    if (transforms?.height) params.set('height', String(transforms.height))
    if (transforms?.quality) params.set('quality', String(transforms.quality))

    const query = params.toString()

    return `${baseUrl}/assets/${fileId}${query ? `?${query}` : ''}`
  }

  return {
    directusFetch,
    getWeddingSettings,
    getCeremonies,
    getGallery,
    getGuest,
    assetUrl,
  }
}