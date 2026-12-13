import { properties } from "@/lib/propertiesData"
import type { PropertyType } from "@/lib/propertiesData"

export { properties, PROPERTY_TYPES } from "@/lib/propertiesData"
export type { Property, PropertyType } from "@/lib/propertiesData"

export const marketSuggestionPercentages: Partial<
  Record<PropertyType, Record<string, number>>
> = {
  "Residential Plots": {
    Ankuli: 6,
    Lanjipalli: 4,
    "Gosani Nuagaon": 3,
    Bhanjanagar: 3,
    Gopalpur: 3,
    "Cuttack Puri Road": 6,
  },
  "Apartments / Flats": {
    Ankuli: 12,
    "Gajapati Nagar": 5,
    "Engineering School Road": 5,
    Gopalpur: 5,
    Buguda: 4,
    Koramangala: 6,
    "Jubilee Hills": 4,
    Powai: 4,
    Patia: 12,
  },
  "Independent Houses": {
    Ankuli: 8,
    Hillpatna: 4,
    Courtpeta: 3,
    Chatrapur: 4,
    Whitefield: 5,
    Chandrasekharpur: 5,
  },
  "Commercial Properties": {
    Ankuli: 8,
    "Gandhi Nagar": 6,
    "Aska Road": 3,
    Chatrapur: 4,
  },
  Villas: {
    Ankuli: 8,
    Lanjipalli: 6,
    Digapahandi: 4,
    Hinjilicut: 3,
    Indiranagar: 5,
    Assagao: 8,
  },
}

export const postalCodesByLocality: Record<string, string[]> = {
  Ankuli: ["760010"],
  Lanjipalli: ["760008"],
  "Gajapati Nagar": ["760001"],
  Hillpatna: ["760005"],
  "Gandhi Nagar": ["760001"],
  Gopalpur: ["761002"],
  Chatrapur: ["761020"],
  Hinjilicut: ["761102"],
  "Gosani Nuagaon": ["760003"],
  "Engineering School Road": ["760010"],
  Courtpeta: ["760001"],
  "Aska Road": ["760001"],
  Digapahandi: ["761012"],
  Bhanjanagar: ["761126"],
  Buguda: ["761118"],
  Indiranagar: ["560038"],
  Koramangala: ["560034"],
  Whitefield: ["560066"],
  "Jubilee Hills": ["500033"],
  Assagao: ["403507"],
  Powai: ["400076"],
  Patia: ["751024"],
  Chandrasekharpur: ["751016"],
  "Cuttack Puri Road": ["751002"],
}

export const postalCodeCityPrefixes: Record<string, string> = {
  "76": "Berhampur",
  "751": "Bhubaneswar",
  "560": "Bengaluru",
  "500": "Hyderabad",
  "400": "Mumbai",
  "403": "Goa",
}

export function getPostalCodeLocation(search: string) {
  const postalCode = search.match(/\b\d{3,6}\b/)?.[0]
  if (!postalCode) return undefined

  const locality = Object.entries(postalCodesByLocality).find(([, postalCodes]) =>
    postalCodes.includes(postalCode),
  )?.[0]
  const exactMatch = locality && properties.find((property) => property.locality === locality)
  if (exactMatch) {
    return { city: exactMatch.city, region: exactMatch.region, locality: exactMatch.locality }
  }

  const prefix = Object.keys(postalCodeCityPrefixes)
    .sort((first, second) => second.length - first.length)
    .find((item) => postalCode.startsWith(item))
  const city = prefix && postalCodeCityPrefixes[prefix]
  const cityMatch = city && properties.find((property) => property.city === city)
  return cityMatch ? { city: cityMatch.city, region: cityMatch.region } : undefined
}

export function normalizeLocationText(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()
}

export const citySearchAliases: Record<string, string[]> = {
  Berhampur: ["Brahmapur", "Bramhapur", "Bramhpur", "Berhampore"],
}

export function getCanonicalCitySearch(search: string) {
  const normalizedSearch = normalizeLocationText(search)
  return Object.entries(citySearchAliases).find(([city, aliases]) =>
    [city, ...aliases].some((name) => {
      const normalizedName = normalizeLocationText(name)
      return normalizedSearch.includes(normalizedName) ||
        (normalizedSearch.length >= 4 && normalizedName.startsWith(normalizedSearch))
    }),
  )?.[0]
}
