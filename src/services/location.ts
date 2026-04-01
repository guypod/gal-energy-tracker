export interface LocationResult {
  latitude: number
  longitude: number
  label?: string
}

export async function getCurrentLocation(): Promise<LocationResult | null> {
  if (!navigator.geolocation) return null

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords
        resolve({ latitude, longitude })
        // Reverse geocode in background — caller can await separately
      },
      () => resolve(null),
      { timeout: 5000, maximumAge: 60000 },
    )
  })
}

export async function reverseGeocode(latitude: number, longitude: number): Promise<string | undefined> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`,
      { headers: { 'Accept-Language': 'en' } },
    )
    if (!res.ok) return undefined
    const data = await res.json() as { address?: { city?: string; town?: string; suburb?: string; country?: string } }
    const a = data.address ?? {}
    const parts = [a.city ?? a.town ?? a.suburb, a.country].filter(Boolean)
    return parts.join(', ') || undefined
  } catch {
    return undefined
  }
}
