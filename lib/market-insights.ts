import {
  getCanonicalCitySearch,
  getPostalCodeLocation,
  normalizeLocationText,
  properties,
  PROPERTY_TYPES,
} from "@/lib/properties"

export type MarketInsightLocation = {
  locality: string
  city: string
  count: number
  counts: Record<string, number>
}

export function getMarketInsights(query: string, selectedCity: string) {
  const search = query.trim()
  const postalLocation = getPostalCodeLocation(search)
  const normalizedSearch = normalizeLocationText(search)
  const locality = postalLocation?.locality ?? properties
    .map((property) => property.locality)
    .find((name) => {
      const normalizedName = normalizeLocationText(name)
      return normalizedSearch.includes(normalizedName) ||
        (normalizedSearch.length >= 3 && normalizedName.startsWith(normalizedSearch))
    })
  const localityCity = locality && properties.find((property) => property.locality === locality)?.city
  const city = postalLocation?.city ??
    getCanonicalCitySearch(search) ??
    properties.find((property) =>
      normalizeLocationText(search).includes(normalizeLocationText(property.city)),
    )?.city ??
    localityCity ??
    properties.find((property) => {
      const normalizedCity = normalizeLocationText(property.city)
      return normalizedSearch.includes(normalizedCity) ||
        (normalizedSearch.length >= 3 && normalizedCity.startsWith(normalizedSearch))
    })?.city ??
    properties.find((property) => normalizeLocationText(property.city) === normalizeLocationText(selectedCity))?.city ??
    properties.find((property) => normalizeLocationText(property.locality) === normalizeLocationText(selectedCity))?.city

  const matches = properties.filter((property) => {
    if (city) {
      return property.city === city || (city === "Berhampur" && property.region === "Ganjam")
    }
    if (locality) return property.locality === locality
    return false
  })

  const byLocality = new Map<string, MarketInsightLocation>()
  for (const property of matches) {
    const key = `${property.city}:${property.locality}`
    const insight = byLocality.get(key) ?? {
      locality: property.locality,
      city: property.city,
      count: 0,
      counts: Object.fromEntries(PROPERTY_TYPES.map((type) => [type, 0])),
    }
    insight.count += 1
    insight.counts[property.type] += 1
    byLocality.set(key, insight)
  }

  return {
    location: locality ?? city ?? selectedCity,
    city: city ?? selectedCity,
    locations: [...byLocality.values()].sort((first, second) =>
      Number(second.locality === locality) - Number(first.locality === locality) ||
      second.count - first.count ||
      first.locality.localeCompare(second.locality),
    ),
  }
}
