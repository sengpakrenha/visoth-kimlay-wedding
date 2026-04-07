export function useDirectus() {
  const config = useRuntimeConfig();
  const baseUrl = config.public.directusUrl as string;
  const token = config.public.directusToken as string;

  // Safety check - throw clear error if Directus URL is not configured
  if (!baseUrl) {
    throw new Error(
      'Directus URL not configured. Please set NUXT_PUBLIC_DIRECTUS_URL in your .env file'
    );
  }

  function directusFetch<T>(
    endpoint: string,
    params?: Record<string, string>,
  ): Promise<T> {
    const url = `${baseUrl}${endpoint}`;
    const headers: Record<string, string> = {};
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    return $fetch<T>(url, {
      headers,
      params,
    });
  }

  async function getWeddingSettings(): Promise<WeddingSettings> {
    const res = await directusFetch<DirectusResponse<WeddingSettings>>(
      "/items/wedding_settings",
    );
    if (!res.data) {
      throw createError({
        statusCode: 500,
        statusMessage: "Wedding settings not found",
      });
    }
    return res.data;  // res.data is already the object, not an array
  }

  async function getCeremonies(): Promise<Ceremony[]> {
    const res = await directusFetch<DirectusResponse<Ceremony[]>>(
      "/items/ceremonies",
      {
        sort: "sort",
      },
    );
    return res.data;
  }

  async function getGallery(): Promise<GalleryItem[]> {
    const res = await directusFetch<DirectusResponse<GalleryItem[]>>(
      "/items/gallery_items",
      {
        sort: "sort",
      },
    );
    return res.data;
  }

  // Fixed ✅
  async function getGuest(code: string): Promise<Guest> {
    const url = `${baseUrl}/items/guests?filter[code][_eq]=${encodeURIComponent(code)}&limit=1`;
    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;
    const res = await $fetch<DirectusResponse<Guest[]>>(url, { headers });
    if (!res.data[0]) throw createError({ statusCode: 404, statusMessage: 'Guest not found' });
    return res.data[0];
  }

  function assetUrl(
    fileId: string,
    transforms?: { width?: number; height?: number; quality?: number },
  ): string {
    if (!fileId) return "";
    let url = `${baseUrl}/assets/${fileId}`;
    const params = new URLSearchParams();
    if (transforms?.width) params.set("width", String(transforms.width));
    if (transforms?.height) params.set("height", String(transforms.height));
    if (transforms?.quality) params.set("quality", String(transforms.quality));
    const qs = params.toString();
    return qs ? `${url}?${qs}` : url;
  }

  return {
    directusFetch,
    getWeddingSettings,
    getCeremonies,
    getGallery,
    getGuest,
    assetUrl,
  };
}
