"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import type { CSSProperties } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  ArrowDownUp,
  ArrowRight,
  BedDouble,
  Building2,
  BadgeCheck,
  Check,
  ChevronDown,
  Compass,
  ClipboardCheck,
  Filter,
  Globe2,
  Handshake,
  Heart,
  Home,
  House,
  MapPin,
  Menu,
  Mic,
  LocateFixed,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sofa,
  Sparkles,
  UserRound,
  UsersRound,
  X,
} from "lucide-react"
import SiteFooter from "@/components/site-footer"
import { builders, trendingBuilderPropertyIds } from "@/lib/buildersData"
import {
  getCanonicalCitySearch,
  getPostalCodeLocation,
  marketSuggestionPercentages,
  properties,
  PROPERTY_TYPES,
  postalCodesByLocality,
} from "@/lib/properties"
import type { Property } from "@/lib/properties"
import { getMarketInsights } from "@/lib/market-insights"

type LocationSuggestion = {
  label: string
  detail: string
  searchTerm: string
  kind: string
}

type GeocodingResult = {
  display_name: string
  type: string
  lat?: string
  lon?: string
  address?: {
    building?: string
    city?: string
    city_district?: string
    county?: string
    hamlet?: string
    house_number?: string
    neighbourhood?: string
    postcode?: string
    road?: string
    suburb?: string
    town?: string
    village?: string
    state?: string
  }
}

function getNearbySuggestions(result: GeocodingResult): LocationSuggestion[] {
  const address = result.address
  if (!address) return []

  const city = address.city ?? address.town ?? address.village ?? address.state
  const details = [city, address.state]
    .filter((part, index, parts): part is string => Boolean(part) && parts.indexOf(part) === index)
    .join(", ")
  const places = [
    { label: address.neighbourhood ?? address.suburb, kind: "Nearby area" },
    { label: address.city_district ?? address.hamlet, kind: "Nearby locality" },
    { label: address.town ?? address.village ?? address.city, kind: "City" },
  ]
  const suggestions = places
    .filter((place): place is { label: string; kind: string } => Boolean(place.label))
    .map((place) => ({
      label: place.label,
      detail: details,
      searchTerm: [place.label, city].filter((part, index, parts): part is string =>
        Boolean(part) && parts.indexOf(part) === index,
      ).join(", "),
      kind: place.kind,
    }))

  if (address.postcode) {
    suggestions.push({
      label: address.postcode,
      detail: details,
      searchTerm: address.postcode,
      kind: "PIN code",
    })
  }

  return suggestions.filter(
    (location, index, locations) =>
      locations.findIndex((item) => item.searchTerm.toLowerCase() === location.searchTerm.toLowerCase()) === index,
  )
}

const popularLocations: LocationSuggestion[] = [
  { label: "Bengaluru", detail: "Karnataka", searchTerm: "Bengaluru", kind: "City" },
  { label: "Berhampur", detail: "Ganjam, Odisha", searchTerm: "Berhampur", kind: "City" },
  { label: "Ankuli", detail: "Berhampur, Odisha", searchTerm: "Ankuli, Berhampur", kind: "Locality" },
  { label: "Gopalpur", detail: "Ganjam, Odisha", searchTerm: "Gopalpur", kind: "Nearby city" },
  { label: "Chatrapur", detail: "Ganjam, Odisha", searchTerm: "Chatrapur", kind: "Nearby city" },
  { label: "Hinjilicut", detail: "Ganjam, Odisha", searchTerm: "Hinjilicut", kind: "Nearby city" },
  { label: "Indiranagar", detail: "Bengaluru, Karnataka", searchTerm: "Indiranagar, Bengaluru", kind: "Locality" },
  { label: "Koramangala", detail: "Bengaluru, Karnataka", searchTerm: "Koramangala, Bengaluru", kind: "Locality" },
  { label: "Whitefield", detail: "Bengaluru, Karnataka", searchTerm: "Whitefield, Bengaluru", kind: "Locality" },
  { label: "Hyderabad", detail: "Telangana", searchTerm: "Hyderabad", kind: "City" },
  { label: "Goa", detail: "India", searchTerm: "Goa", kind: "City" },
  { label: "Mumbai", detail: "Maharashtra", searchTerm: "Mumbai", kind: "City" },
  { label: "Bhubaneswar", detail: "Odisha", searchTerm: "Bhubaneswar", kind: "City" },
  { label: "560038", detail: "Indiranagar, Bengaluru", searchTerm: "560038", kind: "PIN code" },
  { label: "560034", detail: "Koramangala, Bengaluru", searchTerm: "560034", kind: "PIN code" },
  { label: "500033", detail: "Jubilee Hills, Hyderabad", searchTerm: "500033", kind: "PIN code" },
  { label: "400076", detail: "Powai, Mumbai", searchTerm: "400076", kind: "PIN code" },
  { label: "760010", detail: "Ankuli, Berhampur", searchTerm: "760010", kind: "PIN code" },
  { label: "751024", detail: "Patia, Bhubaneswar", searchTerm: "751024", kind: "PIN code" },
]

const trendingBuilderApartments = trendingBuilderPropertyIds.flatMap((propertyId) => {
  const property = properties.find((item) => item.id === propertyId)
  const builder = builders.find((item) => item.propertyIds.includes(propertyId))
  return property && builder ? [{ property, builder }] : []
})

const heroSlides = [
  { image: "/hero-apartments.svg", label: "City living" },
  { image: "/apartment-aster.svg", label: "Thoughtful homes" },
  { image: "/apartment-northline.svg", label: "Coastal residences" },
  { image: "/apartment-olive-grove.svg", label: "Green neighborhoods" },
]
const categories = ["All properties", ...PROPERTY_TYPES]
const marketTypeLabels: Record<(typeof PROPERTY_TYPES)[number], { title: string; subtitle: string }> = {
  "Residential Plots": {
    title: "Plots",
    subtitle: "Listed localities for residential plots",
  },
  "Apartments / Flats": {
    title: "Apartment",
    subtitle: "Listed localities for Flats / Apartments",
  },
  "Independent Houses": {
    title: "Independent Houses",
    subtitle: "Listed localities for independent homes",
  },
  "Commercial Properties": {
    title: "Commercial Properties",
    subtitle: "Listed localities for commercial spaces",
  },
  Villas: {
    title: "Villas",
    subtitle: "Listed localities for villas",
  },
}

function Brand() {
  return (
    <a href="#home" className="brand" aria-label="Haven home">
      <span className="brand-mark">
        <Home size={18} strokeWidth={2.2} />
      </span>
      <span>
        haven<span className="brand-dot">.</span>
      </span>
    </a>
  )
}

function PropertyCard({
  property,
  saved,
  onSave,
}: {
  property: Property
  saved: boolean
  onSave: () => void
}) {
  return (
    <article className="property-card">
      <Link
        href={`/properties/${property.id}`}
        className="photo-button"
        aria-label={`View details for ${property.title}`}
      >
        <img src={property.imagePath} alt={property.title} />
      </Link>

      <button
        className={`save-button ${saved ? "is-saved" : ""}`}
        onClick={onSave}
        aria-label={saved ? "Remove from favorites" : "Save to favorites"}
      >
        <Heart size={18} fill={saved ? "currentColor" : "none"} />
      </button>

      <Link className="card-info" href={`/properties/${property.id}`}>
        <div className="card-title-line">
          <h3>{property.title}</h3>
          <span className="card-type">{property.type}</span>
        </div>

        <p className="property-location">
          <MapPin size={14} />
          {property.locality}, {property.city}
        </p>

        <div className="card-bottom">
          <div className="property-specs">
            {property.bedrooms > 0 && <span>
              <BedDouble size={15} />
              {property.bedrooms} beds
            </span>}

            {property.bathrooms > 0 && <span>
              <Sofa size={15} />
              {property.bathrooms} baths
            </span>}

            <span>{property.size}</span>
          </div>

          <strong>{property.price}</strong>
        </div>
      </Link>
    </article>
  )
}

export default function EstateMarketplace() {
  const [activeHeroSlide, setActiveHeroSlide] = useState(0)
  const trendingApartmentsRef = useRef<HTMLDivElement>(null)
  const [activeTrendingSlide, setActiveTrendingSlide] = useState(0)
  const [trendingSlideCount, setTrendingSlideCount] = useState(1)
  const [mode, setMode] = useState<"All" | "Buy" | "Rent">("All")
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("All properties")
  const [saved, setSaved] = useState<number[]>([])
  const [showSaved, setShowSaved] = useState(false)
  const [filterOpen, setFilterOpen] = useState(false)
  const [maxPrice, setMaxPrice] = useState("Any price")
  const [priceSort, setPriceSort] = useState<"featured" | "low-high" | "high-low">("featured")
  const [accountOpen, setAccountOpen] = useState(false)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [locationOpen, setLocationOpen] = useState(false)
  const [city, setCity] = useState("Bengaluru")
  const [locationSearch, setLocationSearch] = useState("")
  const [nearbyLocations, setNearbyLocations] = useState<LocationSuggestion[]>([])
  const [nearbyAnchor, setNearbyAnchor] = useState("")
  const [nearbyLoading, setNearbyLoading] = useState(false)
  const [nearbyError, setNearbyError] = useState("")
  const [remoteLocations, setRemoteLocations] = useState<LocationSuggestion[]>([])
  const [locationLoading, setLocationLoading] = useState(false)
  const [locationError, setLocationError] = useState("")
  const [locating, setLocating] = useState(false)
  const lastGeocodingRequest = useRef(0)
  const [searchTab, setSearchTab] = useState("All")
  const [visibleInsightLocations, setVisibleInsightLocations] = useState(5)
  const [openNavMenu, setOpenNavMenu] = useState<string | null>(null)
  const marketInsights = useMemo(() => getMarketInsights(query, city), [query, city])
  const marketTypeSuggestions = useMemo(() => PROPERTY_TYPES.map((type) => {
    const locations = marketInsights.locations
      .filter((location) => location.counts[type] > 0)
      .sort((first, second) =>
        (marketSuggestionPercentages[type]?.[second.locality] ?? 0) -
        (marketSuggestionPercentages[type]?.[first.locality] ?? 0) ||
        second.counts[type] - first.counts[type] ||
        first.locality.localeCompare(second.locality),
      )
    return { type, locations }
  }), [marketInsights.location, marketInsights.locations])
  const hasMoreInsightLocations = marketTypeSuggestions.some(
    ({ locations }) => locations.length > visibleInsightLocations,
  )

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveHeroSlide((slide) => (slide + 1) % heroSlides.length)
    }, 6500)
    return () => window.clearInterval(timer)
  }, [])

  const moveTrendingApartments = (direction: -1 | 1) => {
    const slider = trendingApartmentsRef.current
    if (!slider) return
    const nextSlide = (activeTrendingSlide + direction + trendingSlideCount) % trendingSlideCount
    const maxScroll = slider.scrollWidth - slider.clientWidth
    const target = trendingSlideCount > 1
      ? (maxScroll * nextSlide) / (trendingSlideCount - 1)
      : 0
    slider.scrollTo({ left: target, behavior: "smooth" })
    setActiveTrendingSlide(nextSlide)
  }

  useEffect(() => {
    const slider = trendingApartmentsRef.current
    if (!slider) return

    const updateSlideCount = () => {
      const maxScroll = slider.scrollWidth - slider.clientWidth
      const count = maxScroll > 1
        ? Math.ceil(maxScroll / slider.clientWidth) + 1
        : 1
      setTrendingSlideCount(count)
      setActiveTrendingSlide((slide) => Math.min(slide, count - 1))
    }

    updateSlideCount()
    const observer = new ResizeObserver(updateSlideCount)
    observer.observe(slider)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (trendingSlideCount < 2) return
    const timer = window.setInterval(() => {
      setActiveTrendingSlide((slide) => {
        const nextSlide = (slide + 1) % trendingSlideCount
        const slider = trendingApartmentsRef.current
        if (slider) {
          const maxScroll = slider.scrollWidth - slider.clientWidth
          const target = (maxScroll * nextSlide) / (trendingSlideCount - 1)
          slider.scrollTo({ left: target, behavior: "smooth" })
        }
        return nextSlide
      })
    }, 5000)
    return () => window.clearInterval(timer)
  }, [trendingSlideCount])

  useEffect(() => {
    const savedLocation = window.localStorage.getItem("haven-location")
    const savedSearch = window.localStorage.getItem("haven-location-search")
    if (savedLocation) setCity(savedLocation)
    if (savedSearch) setQuery(savedSearch)
  }, [])

  useEffect(() => {
    setVisibleInsightLocations(5)
  }, [marketInsights.location])

  useEffect(() => {
    const search = locationSearch.trim()
    if (!locationOpen || search.length < 2) {
      setRemoteLocations([])
      setLocationLoading(false)
      return
    }

    const controller = new AbortController()
    const delay = Math.max(700, 1000 - (Date.now() - lastGeocodingRequest.current))
    setLocationLoading(true)
    setLocationError("")

    const timeout = window.setTimeout(async () => {
      lastGeocodingRequest.current = Date.now()
      try {
        const params = new URLSearchParams({
          q: search,
          format: "jsonv2",
          addressdetails: "1",
          countrycodes: "in",
          limit: "5",
        })
        const response = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
          signal: controller.signal,
          headers: { Accept: "application/json" },
        })
        if (!response.ok) throw new Error("Location search is temporarily unavailable.")
        const results = (await response.json()) as GeocodingResult[]
        setRemoteLocations(
          results.map((result) => {
            const address = result.address
            const place =
              address?.neighbourhood ??
              address?.suburb ??
              address?.city_district ??
              address?.town ??
              address?.village ??
              address?.city ??
              result.display_name.split(",")[0]
            const cityName = address?.city ?? address?.town ?? address?.village
            const label = address?.postcode && /^\d{6}$/.test(search)
              ? address.postcode
              : place
            const detail = [
              address?.postcode && label !== address.postcode ? address.postcode : undefined,
              cityName,
              address?.state,
            ]
              .filter((part, index, parts): part is string => Boolean(part) && parts.indexOf(part) === index)
              .join(", ") || result.display_name
            return {
              label,
              detail,
              searchTerm: address?.postcode && /^\d{3,6}$/.test(search)
                ? address.postcode
                : [place, cityName].filter((part, index, parts): part is string =>
                    Boolean(part) && parts.indexOf(part) === index,
                  ).join(", "),
              kind: result.type.replaceAll("_", " "),
            }
          }),
        )
      } catch (error) {
        if (error instanceof Error && error.name !== "AbortError") {
          setLocationError(error.message)
          setRemoteLocations([])
        }
      } finally {
        if (!controller.signal.aborted) setLocationLoading(false)
      }
    }, delay)

    return () => {
      window.clearTimeout(timeout)
      controller.abort()
    }
  }, [locationOpen, locationSearch])

  const localSuggestions = useMemo(() => {
    const search = locationSearch.trim().toLowerCase()
    const matches = search
      ? popularLocations.filter((location) =>
          `${location.label} ${location.detail} ${location.kind}`.toLowerCase().includes(search),
        )
      : popularLocations.slice(0, 6)
    return matches
  }, [locationSearch])

  const suggestions = useMemo(() => {
    const baseSuggestions = locationSearch ? localSuggestions : nearbyLocations.length ? nearbyLocations : localSuggestions
    const localTerms = new Set(baseSuggestions.map((location) => location.searchTerm.toLowerCase()))
    return [
      ...baseSuggestions,
      ...remoteLocations.filter((location) => !localTerms.has(location.searchTerm.toLowerCase())),
    ].slice(0, 7)
  }, [localSuggestions, nearbyLocations, locationSearch, remoteLocations])

  const selectLocation = (location: LocationSuggestion) => {
    setCity(location.label)
    setQuery(location.searchTerm)
    setMode("All")
    setSearchTab("All")
    setCategory("All properties")
    setMaxPrice("Any price")
    setPriceSort("featured")
    setShowSaved(false)
    window.localStorage.setItem("haven-location", location.label)
    window.localStorage.setItem("haven-location-search", location.searchTerm)
    setLocationOpen(false)
    setLocationSearch("")
    setLocationError("")
    window.requestAnimationFrame(() => {
      document.getElementById("listings")?.scrollIntoView({ behavior: "smooth", block: "start" })
    })
  }

  const useCurrentLocation = () => {
    if (locating) return
    if (!navigator.geolocation) {
      setLocationError("Your browser does not support location access.")
      return
    }

    setLocating(true)
    setLocationError("")
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const params = new URLSearchParams({
            lat: String(coords.latitude),
            lon: String(coords.longitude),
            format: "jsonv2",
            addressdetails: "1",
            zoom: "18",
          })
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?${params}`, {
            headers: { Accept: "application/json" },
          })
          if (!response.ok) throw new Error("We couldn't identify this location. Try searching instead.")
          const result = (await response.json()) as GeocodingResult
          const address = result.address
          const nearby = getNearbySuggestions(result)
          setNearbyLocations(nearby)
          setNearbyAnchor(address?.neighbourhood ?? address?.suburb ?? address?.town ?? address?.city ?? "")
          const street = address?.house_number && address.road
            ? `${address.house_number} ${address.road}`
            : address?.building ?? address?.road
          const locality =
            address?.neighbourhood ??
            address?.suburb ??
            address?.city_district ??
            address?.hamlet ??
            address?.town ??
            address?.village ??
            address?.city ??
            address?.postcode
          const cityName = address?.city ?? address?.town ?? address?.village ?? address?.state
          const localityMatch = locality && properties.some((property) =>
            property.locality.toLowerCase() === locality.toLowerCase(),
          )
          const citySearch = cityName ? getCanonicalCitySearch(cityName) ?? cityName : ""
          const cityMatch = citySearch && properties.some((property) =>
            property.city.toLowerCase() === citySearch.toLowerCase(),
          )
          const label = localityMatch ? locality : cityMatch ? citySearch : address?.postcode ?? cityName ?? "Current location"
          const searchTerm = localityMatch
            ? locality
            : cityMatch
              ? citySearch
              : address?.postcode && getPostalCodeLocation(address.postcode)
                ? address.postcode
                : ""
          selectLocation({
            label,
            detail: [address?.postcode, address?.state]
              .filter((part, index, parts): part is string => Boolean(part) && parts.indexOf(part) === index)
              .join(", ") || `GPS accuracy ±${Math.round(coords.accuracy)} m`,
            searchTerm,
            kind: "Current location",
          })
        } catch (error) {
          if (error instanceof Error) setLocationError(error.message)
        } finally {
          setLocating(false)
        }
      },
      (error) => {
        setLocationError(
          error.code === error.PERMISSION_DENIED
            ? "Location access was denied. You can search for a place instead."
            : "We couldn't access your location. Please try again or search for a place.",
        )
        setLocating(false)
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 },
    )
  }

  const loadNearbyLocations = () => {
    if (nearbyLoading) return
    if (!navigator.geolocation) {
      setNearbyError("Location access is unavailable in this browser.")
      return
    }

    setNearbyLoading(true)
    setNearbyError("")
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const params = new URLSearchParams({
            lat: String(coords.latitude),
            lon: String(coords.longitude),
            format: "jsonv2",
            addressdetails: "1",
            zoom: "18",
          })
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?${params}`, {
            headers: { Accept: "application/json" },
          })
          if (!response.ok) throw new Error("Nearby places are temporarily unavailable.")
          const result = (await response.json()) as GeocodingResult
          const nearby = getNearbySuggestions(result)
          setNearbyLocations(nearby)
          setNearbyAnchor(
            result.address?.neighbourhood ??
              result.address?.suburb ??
              result.address?.town ??
              result.address?.city ??
              "",
          )
          if (!nearby.length) setNearbyError("No nearby places were found. Search for a location instead.")
        } catch (error) {
          if (error instanceof Error) setNearbyError(error.message)
        } finally {
          setNearbyLoading(false)
        }
      },
      (error) => {
        setNearbyError(
          error.code === error.PERMISSION_DENIED
            ? "Allow location access to see places near you, or search for a place."
            : "We couldn't find places near you. Search for a place instead.",
        )
        setNearbyLoading(false)
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 0 },
    )
  }

  const visible = useMemo(() => {
    const search = query.trim().toLowerCase()
    const terms = search.split(/[\s,]+/).filter(Boolean)
    const postalLocation = getPostalCodeLocation(search)
    const cities = [...new Set(properties.map((property) => property.city))]
    const cityAnchor = postalLocation?.city ?? getCanonicalCitySearch(search) ?? cities.find((name) =>
      terms.some((term) => term.length >= 3 && name.toLowerCase().includes(term)),
    )
    const localityAnchor = postalLocation?.locality ?? properties
      .map((property) => property.locality)
      .filter((name, index, localities) => localities.indexOf(name) === index)
      .sort((first, second) => second.length - first.length)
      .find((name) => search.includes(name.toLowerCase()))
    const localityProperty = localityAnchor
      ? properties.find((property) => property.locality === localityAnchor)
      : undefined

    return properties
      .map((property) => {
        let matchesLocation = true
        let locationRank = 0
        if (postalLocation) {
          matchesLocation = property.city === postalLocation.city ||
            (postalLocation.city === "Berhampur" && property.region === "Ganjam")
          locationRank = property.locality === postalLocation.locality ? 0 : property.city === postalLocation.city ? 1 : 2
        } else if (localityAnchor && localityProperty) {
          matchesLocation = property.locality === localityAnchor
        } else if (cityAnchor) {
          matchesLocation = property.city === cityAnchor ||
            (cityAnchor === "Berhampur" && property.region === "Ganjam")
          locationRank = property.city === cityAnchor ? 0 : 1
        } else if (search) {
          const location = `${property.city} ${property.region} ${property.locality} ${property.area}`.toLowerCase()
          const postalCodes = postalCodesByLocality[property.locality] ?? []
          matchesLocation = terms.every((term) =>
            location.includes(term) || postalCodes.some((code) => code.includes(term)),
          )
        }

        return { property, locationRank, matchesLocation }
      })
      .filter(({ property, matchesLocation }) =>
        matchesLocation &&
        (showSaved ? saved.includes(property.id) : true) &&
        (mode === "All" || (mode === "Rent" ? property.rent === true : property.rent !== true)) &&
        (category === "All properties" || property.type === category) &&
        (maxPrice === "Any price" || property.numericPrice <= Number(maxPrice)),
      )
      .sort((first, second) => {
        if (first.locationRank !== second.locationRank) return first.locationRank - second.locationRank
        if (priceSort === "low-high") return first.property.numericPrice - second.property.numericPrice
        if (priceSort === "high-low") return second.property.numericPrice - first.property.numericPrice
        return first.property.id - second.property.id
      })
      .map(({ property }) => property)
  }, [mode, query, category, showSaved, saved, maxPrice, priceSort])

  const toggleSaved = (id: number) => {
    setSaved((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    )
  }

  const selectMode = (nextMode: "All" | "Buy" | "Rent") => {
    setMode(nextMode)
    setSearchTab(nextMode)
    setShowSaved(false)
    setMobileMenu(false)
    setOpenNavMenu(null)
  }

  return (
    <main id="home" className="site-shell">
      <header className="topbar">
        <div className="nav-inner">
          <Brand />

          <div className="location-picker">
            <button
              className="location-trigger"
              type="button"
              aria-expanded={locationOpen}
              aria-controls="location-menu"
              title={city}
              aria-label={`Choose location. Current location: ${city}`}
              onClick={() => {
                const opening = !locationOpen
                setLocationOpen(opening)
                setLocationError("")
                if (opening) loadNearbyLocations()
              }}
            >
              <MapPin size={17} />
              <span>
                <small>Exploring</small>
                <strong>{city}</strong>
              </span>
              <ChevronDown size={15} />
            </button>
            {locationOpen && (
              <div className="location-menu" id="location-menu">
                <div className="location-menu-heading">
                  <div>
                    <span className="location-menu-title">Find your place</span>
                    <p>Search by city, locality or PIN code</p>
                  </div>
                  <button
                    className="location-close"
                    type="button"
                    aria-label="Close location search"
                    onClick={() => setLocationOpen(false)}
                  >
                    <X size={17} />
                  </button>
                </div>
                <div className="location-search-box">
                  <Search size={17} />
                  <input
                    autoFocus
                    aria-label="Search cities, areas, localities or PIN codes"
                    value={locationSearch}
                    onChange={(event) => setLocationSearch(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Escape") setLocationOpen(false)
                    }}
                    placeholder="Try Indiranagar or 560001"
                  />
                  {locationSearch && (
                    <button
                      type="button"
                      aria-label="Clear location search"
                      onClick={() => setLocationSearch("")}
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  className="current-location-option"
                  onClick={useCurrentLocation}
                  disabled={locating}
                >
                  <LocateFixed size={17} />
                  <span>{locating ? "Finding your location..." : "Use My Current Location"}</span>
                  {locating && <span className="location-spinner" aria-hidden="true" />}
                </button>
                {(locationError || locationLoading || nearbyError || nearbyLoading) && (
                  <p className={locationError || nearbyError ? "location-status location-error" : "location-status"}>
                    {locationError ||
                      nearbyError ||
                      (locationLoading ? "Finding matching places..." : "Finding places near you...")}
                  </p>
                )}
                <span className="location-results-title">
                  {locationSearch
                    ? "Suggested places"
                    : nearbyAnchor
                      ? `Near ${nearbyAnchor}`
                      : "Popular places"}
                </span>
                <div className="location-suggestions" role="listbox" aria-label="Location suggestions">
                  {suggestions.map((item, index) => (
                    <button
                      key={`${item.searchTerm}-${index}`}
                      type="button"
                      className="city-option"
                      role="option"
                      aria-selected={city === item.label}
                      onClick={() => selectLocation(item)}
                    >
                      <MapPin size={15} />
                      <span className="location-suggestion-copy">
                        <strong>{item.label}</strong>
                        <small>{item.detail}</small>
                      </span>
                      <span className="location-suggestion-kind">{item.kind}</span>
                    </button>
                  ))}
                  {!suggestions.length && !locationLoading && (
                    <p className="location-no-results">No matching places yet. Try a nearby city or PIN code.</p>
                  )}
                </div>
                <small className="location-attribution">
                  Place suggestions by{" "}
                  <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
                    OpenStreetMap
                  </a>
                </small>
              </div>
            )}
          </div>

          <nav
            id="main-navigation"
            className={`desktop-nav ${mobileMenu ? "nav-open" : ""}`}
            aria-label="Main navigation"
          >
            <div
              className={`nav-dropdown ${openNavMenu === "buyers" ? "menu-open" : ""}`}
              onMouseEnter={() => setOpenNavMenu("buyers")}
              onMouseLeave={() => setOpenNavMenu(null)}
              onFocus={() => setOpenNavMenu("buyers")}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                  setOpenNavMenu(null)
                }
              }}
            >
              <button
                type="button"
                className={!showSaved && mode === "Buy" ? "nav-active" : ""}
                aria-haspopup="true"
                aria-expanded={openNavMenu === "buyers"}
                onClick={() => setOpenNavMenu(openNavMenu === "buyers" ? null : "buyers")}
              >
                For Buyers <ChevronDown size={13} />
              </button>
              <div className="nav-dropdown-menu">
                <span className="nav-menu-label">FIND A HOME</span>
                <button type="button" onClick={() => selectMode("Buy")}>Buy a home</button>
                <button type="button" onClick={() => { setCategory("Apartments / Flats"); selectMode("Buy") }}>Apartments</button>
                <button type="button" onClick={() => { setCategory("Villas"); selectMode("Buy") }}>Villas</button>
              </div>
            </div>

            <div
              className={`nav-dropdown ${openNavMenu === "tenants" ? "menu-open" : ""}`}
              onMouseEnter={() => setOpenNavMenu("tenants")}
              onMouseLeave={() => setOpenNavMenu(null)}
              onFocus={() => setOpenNavMenu("tenants")}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                  setOpenNavMenu(null)
                }
              }}
            >
              <button
                type="button"
                className={!showSaved && mode === "Rent" ? "nav-active" : ""}
                aria-haspopup="true"
                aria-expanded={openNavMenu === "tenants"}
                onClick={() => setOpenNavMenu(openNavMenu === "tenants" ? null : "tenants")}
              >
                For Tenants <ChevronDown size={13} />
              </button>
              <div className="nav-dropdown-menu">
                <span className="nav-menu-label">FIND A RENTAL</span>
                <button type="button" onClick={() => selectMode("Rent")}>Explore rental homes</button>
                <button type="button" onClick={() => { setCategory("Apartments / Flats"); selectMode("Rent") }}>Rental apartments</button>
              </div>
            </div>

            <button
              className={showSaved ? "nav-active" : ""}
              onClick={() => {
                setShowSaved(true)
                setMobileMenu(false)
              }}
            >
              Saved homes
              {saved.length > 0 && (
                <span className="saved-count">{saved.length}</span>
              )}
            </button>

            <a href="#builders" onClick={() => { setMobileMenu(false); setOpenNavMenu(null) }}>
              Builders
            </a>

            <div
              className={`nav-dropdown ${openNavMenu === "owners" ? "menu-open" : ""}`}
              onMouseEnter={() => setOpenNavMenu("owners")}
              onMouseLeave={() => setOpenNavMenu(null)}
              onFocus={() => setOpenNavMenu("owners")}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                  setOpenNavMenu(null)
                }
              }}
            >
              <button
                type="button"
                aria-haspopup="true"
                aria-expanded={openNavMenu === "owners"}
                onClick={() => setOpenNavMenu(openNavMenu === "owners" ? null : "owners")}
              >
                For Owners <ChevronDown size={13} />
              </button>
              <div className="nav-dropdown-menu">
                <span className="nav-menu-label">PROPERTY OWNERS</span>
                <a href="#sell" onClick={() => { setMobileMenu(false); setOpenNavMenu(null) }}>List your property</a>
                <a href="#sell" onClick={() => { setMobileMenu(false); setOpenNavMenu(null) }}>Owner services</a>
              </div>
            </div>

            <div
              className={`nav-dropdown ${openNavMenu === "insights" ? "menu-open" : ""}`}
              onMouseEnter={() => setOpenNavMenu("insights")}
              onMouseLeave={() => setOpenNavMenu(null)}
              onFocus={() => setOpenNavMenu("insights")}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                  setOpenNavMenu(null)
                }
              }}
            >
              <button
                type="button"
                aria-haspopup="true"
                aria-expanded={openNavMenu === "insights"}
                onClick={() => setOpenNavMenu(openNavMenu === "insights" ? null : "insights")}
              >
                Insights <ChevronDown size={13} />
              </button>
              <div className="nav-dropdown-menu">
                <span className="nav-menu-label">LOCAL MARKET</span>
                <a href="#top-gainers" onClick={() => { setMobileMenu(false); setOpenNavMenu(null) }}>Neighborhood listings</a>
                <a href="#listings" onClick={() => { setMobileMenu(false); setOpenNavMenu(null) }}>Property catalog</a>
              </div>
            </div>

            <a
              className="mobile-list-link"
              href="#sell"
              onClick={() => setMobileMenu(false)}
            >
              List your property <ArrowRight size={15} />
            </a>
          </nav>

          <div className="nav-actions">
            <a className="list-property-button" href="#sell">
              List your property <ArrowRight size={15} />
            </a>
            <button
              className="profile-button"
              onClick={() => setAccountOpen(true)}
              aria-label="Sign in to Haven"
            >
              <span>Sign in</span>
              <span className="avatar">
                <UserRound size={16} />
              </span>
            </button>

            <button
              className="menu-button"
              onClick={() => setMobileMenu(!mobileMenu)}
              aria-label="Toggle navigation"
              aria-expanded={mobileMenu}
              aria-controls="main-navigation"
            >
              {mobileMenu ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      <section
        className="hero"
        style={{
          backgroundImage: `linear-gradient(90deg,rgba(24,43,33,.72),rgba(25,46,36,.38) 54%,rgba(25,43,34,.47)),url('${heroSlides[activeHeroSlide].image}')`,
        }}
      >
        <div className="hero-copy">
          <span className="eyebrow">
            <Sparkles size={13} />
            A little closer to home
          </span>

          <h1>
            Find a place
            <br />
            to <em>belong.</em>
          </h1>

          <p>Thoughtful homes, in the neighborhoods you love.</p>
        </div>

        <div className="search-panel">
          <div className="search-tabs">
            {["Buy", "Rent", "New Launch", "Commercial", "Plots/Land", "Projects"].map((tab) => (
              <button
                key={tab}
                className={searchTab === tab ? "selected" : ""}
                onClick={() => {
                  setSearchTab(tab)
                  if (tab === "Buy" || tab === "Rent") {
                    setMode(tab)
                    setShowSaved(false)
                  } else if (tab === "Commercial") {
                    setCategory("Commercial Properties")
                    setMode("All")
                    setShowSaved(false)
                  } else if (tab === "Plots/Land") {
                    setCategory("Residential Plots")
                    setMode("All")
                    setShowSaved(false)
                  }
                }}
              >
                {tab}
              </button>
            ))}

            <a className="post-property-button" href="#sell">
              Post Property <span>FREE</span>
            </a>
          </div>

          <div className="search-controls">
            <label className="property-type-select">
              <span className="sr-only">Property category</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
              <ChevronDown size={16} />
            </label>

            <span className="search-divider" />

            <div className="location-input">
              <Search size={20} />
              <span className="sr-only">Search location or home</span>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder='Search "Hyderabad"'
              />
              {query && (
                <button
                  className="location-clear"
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setQuery("")
                        setCity("Bengaluru")
                        window.localStorage.removeItem("haven-location")
                        window.localStorage.removeItem("haven-location-search")
                      }}
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="search-tools">
              <button
                className="location-tool"
                type="button"
                aria-label="Use my location"
                onClick={() => {
                  setLocationOpen(true)
                  useCurrentLocation()
                }}
              >
                <LocateFixed size={19} />
              </button>
              <button className="voice-tool" type="button" aria-label="Voice search">
                <Mic size={19} />
              </button>
              <button
                className="filter-trigger"
                type="button"
                onClick={() => setFilterOpen(true)}
                aria-label="Open filters"
              >
                <SlidersHorizontal size={17} />
              </button>
              <button
                className="search-submit"
                type="button"
                aria-label="Search homes"
                onClick={() => document.querySelector(".listings-section")?.scrollIntoView({ behavior: "smooth" })}
              >
                Search
              </button>
            </div>
          </div>
        </div>

        <div className="hero-note">
          <span className="note-dot" />
          A better way to find your next chapter
        </div>
        <div className="hero-slider-controls" aria-label="Hero image slider">
          <button
            type="button"
            className="hero-slide-arrow"
            aria-label="Previous hero image"
            onClick={() => setActiveHeroSlide((slide) => (slide - 1 + heroSlides.length) % heroSlides.length)}
          >
            <ArrowLeft size={16} />
          </button>
          <div className="hero-slide-dots" role="group" aria-label="Choose a hero image">
            {heroSlides.map((slide, index) => (
              <button
                key={slide.image}
                type="button"
                className={`hero-slide-dot ${activeHeroSlide === index ? "is-active" : ""}`}
                aria-label={`Show ${slide.label}`}
                aria-current={activeHeroSlide === index ? "true" : undefined}
                onClick={() => setActiveHeroSlide(index)}
              />
            ))}
          </div>
          <button
            type="button"
            className="hero-slide-arrow"
            aria-label="Next hero image"
            onClick={() => setActiveHeroSlide((slide) => (slide + 1) % heroSlides.length)}
          >
            <ArrowRight size={16} />
          </button>
        </div>
      </section>

      <section className="market-insights" aria-label={`${marketInsights.location} property market catalog`}>
        <div className="insights-heading">
          <div>
            <span className="section-kicker">A CLOSER LOOK AT THE MARKET</span>
            <h2>Where the market is moving</h2>
            <p>Explore the available property catalog by neighborhood and property type.</p>
          </div>
          <span className="insights-city"><MapPin size={14} /> {marketInsights.location}</span>
        </div>

        <section className="demand-panel" id="top-gainers" aria-labelledby="demand-title">
          <div className="insight-title-row demand-title-row">
            <div>
              <span className="insight-overline">CATALOG INVENTORY</span>
              <h3 id="demand-title">Property listings in {marketInsights.location}</h3>
              <p>Available listings by property type · Catalog inventory, not live market demand</p>
            </div>
          </div>
          {marketTypeSuggestions.some(({ locations }) => locations.length > 0) ? (
            <div className="market-type-grid">
              {marketTypeSuggestions.filter(({ locations }) => locations.length > 0).map(({ type, locations }) => {
                const typeLabel = marketTypeLabels[type]
                return (
                  <article className="market-type-card" key={type}>
                    <h4>{typeLabel.title}</h4>
                    <p>{typeLabel.subtitle}</p>
                    <ol>
                      {locations.slice(0, visibleInsightLocations).map((location, index) => {
                        const percentage = marketSuggestionPercentages[type]?.[location.locality] ?? 0
                        const barWidth = Math.max(0, Math.min(100, percentage))
                        return (
                          <li key={`${location.city}-${location.locality}`}>
                            <button
                              type="button"
                              className="market-locality-suggestion"
                              onClick={() => {
                                selectLocation({
                                  label: location.locality,
                                  detail: `${location.city}, ${marketInsights.city}`,
                                  searchTerm: location.locality,
                                  kind: "Locality",
                                })
                                setCategory(type)
                              }}
                            >
                              <span className="market-suggestion-rank">#{index + 1}</span>
                              <span className="market-suggestion-name">{location.locality}</span>
                              <span className="market-suggestion-count">{percentage}%</span>
                              <span
                                className="market-suggestion-bar"
                                style={{ "--inventory-width": `${barWidth}%` } as CSSProperties}
                                aria-hidden="true"
                              />
                            </button>
                          </li>
                        )
                      })}
                    </ol>
                    <span className="market-type-foot">
                      Editable suggestions in <code>lib/properties.ts</code>
                    </span>
                  </article>
                )
              })}
            </div>
          ) : (
            <p className="market-empty">No catalog listings are available for this location yet.</p>
          )}
          {hasMoreInsightLocations && (
            <button
              type="button"
              className="market-show-more"
              onClick={() => setVisibleInsightLocations((count) => Math.min(count + 5, 15))}
            >
              Show more neighborhoods <ArrowRight size={15} />
            </button>
          )}
        </section>
      </section>

      <section className="trending-apartments-section" aria-labelledby="trending-apartments-title">
        <div className="builders-heading">
          <div>
            <span className="section-kicker">A FRESH TAKE ON CITY LIVING</span>
            <h2 id="trending-apartments-title">Trending builder apartments</h2>
            <p>Explore standout homes from the builders shaping their neighborhoods.</p>
          </div>
          <div className="trending-slider-actions">
            <button type="button" onClick={() => moveTrendingApartments(-1)} aria-label="Previous trending apartments">
              <ArrowLeft size={16} />
            </button>
            <button type="button" onClick={() => moveTrendingApartments(1)} aria-label="Next trending apartments">
              <ArrowRight size={16} />
            </button>
            <a className="trending-view-all" href="#builders">Meet our builders <ArrowRight size={15} /></a>
          </div>
        </div>

        <div
          className="trending-apartment-grid"
          ref={trendingApartmentsRef}
          onScroll={(event) => {
            const slider = event.currentTarget
            const maxScroll = slider.scrollWidth - slider.clientWidth
            const slide = maxScroll > 1
              ? Math.round((slider.scrollLeft / maxScroll) * (trendingSlideCount - 1))
              : 0
            setActiveTrendingSlide(slide)
          }}
        >
          {trendingBuilderApartments.map(({ property, builder }) => (
            <Link
              key={property.id}
              href={`/properties/${property.id}`}
              className="property-card trend-apartment-card"
            >
              <span className="photo-button">
                <img src={property.imagePath} alt={`${property.title} apartment building`} />
                <span className="photo-badge">TRENDING</span>
              </span>
              <span className="card-info">
                <span className="trend-builder-label">
                  <img src={builder.logo} alt="" />
                  <span>{builder.name}</span>
                </span>
                <span className="card-title-line">
                  <strong>{property.title}</strong>
                  <span className="card-type">{property.bedrooms} BHK</span>
                </span>
                <span className="property-location">
                  <MapPin size={13} /> {property.locality}, {property.city}
                </span>
                <span className="card-bottom">
                  <span className="property-specs"><span><BedDouble size={13} /> {property.bedrooms} beds</span></span>
                  <strong>{property.price}</strong>
                </span>
              </span>
            </Link>
          ))}
        </div>
        <div className="trending-slide-dots" role="group" aria-label="Choose trending apartment slide">
          {Array.from({ length: trendingSlideCount }, (_, index) => (
            <button
              key={index}
              type="button"
              className={`trending-slide-dot ${activeTrendingSlide === index ? "is-active" : ""}`}
              aria-label={`Show trending apartment slide ${index + 1}`}
              aria-current={activeTrendingSlide === index ? "true" : undefined}
              onClick={() => {
                const slider = trendingApartmentsRef.current
                if (slider) {
                  const maxScroll = slider.scrollWidth - slider.clientWidth
                  const target = trendingSlideCount > 1
                    ? (maxScroll * index) / (trendingSlideCount - 1)
                    : 0
                  slider.scrollTo({ left: target, behavior: "smooth" })
                }
                setActiveTrendingSlide(index)
              }}
            />
          ))}
        </div>
      </section>

      <section id="builders" className="builders-section" aria-labelledby="builders-title">
        <div className="builders-heading">
          <div>
            <span className="section-kicker">MEET THE PEOPLE BEHIND THE PLACES</span>
            <h2 id="builders-title">Builder companies</h2>
            <p>Explore trusted teams and the homes they’ve brought to life.</p>
          </div>
          <span className="builders-total">{builders.length} featured builders</span>
        </div>

        <div className="builders-grid">
          {builders.map((builder) => (
            <Link key={builder.id} href={`/builders/${builder.id}`} className="builder-card">
              <div className="builder-card-top">
                <span className="builder-logo-frame">
                  <img src={builder.logo} alt={`${builder.name} logo`} />
                </span>
                <span className="builder-card-arrow" aria-hidden="true"><ArrowRight size={17} /></span>
              </div>
              <h3>{builder.name}</h3>
              <span className="builder-location"><MapPin size={13} /> {builder.location}</span>
              <p>{builder.description}</p>
              <span className="builder-property-count">
                {builder.propertyIds.length} {builder.propertyIds.length === 1 ? "property" : "properties"}
                <span>View company <ArrowRight size={13} /></span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section id="listings" className="listings-section" aria-label="Property listings">
        <div className="section-header">
          <div>
            <span className="section-kicker">CURATED FOR YOU</span>

            <h2>
              {showSaved
                ? "Your saved homes"
                : mode === "Buy"
                  ? "Homes worth coming home to"
                  : "A place to call yours"}
            </h2>

            <p>
              {showSaved
                ? `${visible.length} homes you’ve kept close`
                : `${visible.length} available properties${query ? ` matching ${query}` : ""}.`}
            </p>
          </div>

          <button
            className="view-all"
            onClick={() => {
              setCategory("All properties")
              setShowSaved(false)
            }}
          >
            View all properties <ArrowRight size={16} />
          </button>
        </div>

        <div className="category-row">
          {categories.map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              className={`category-chip ${
                category === item ? "chip-active" : ""
              }`}
            >
              {item}
            </button>
          ))}

          <button className="sort-button" onClick={() => setFilterOpen(true)}>
            <ArrowDownUp size={15} />
            Sort & filter
          </button>
        </div>

        {visible.length ? (
          <div className="property-grid">
            {visible.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                saved={saved.includes(property.id)}
                onSave={() => toggleSaved(property.id)}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <Heart size={25} />

            <h3>
              {showSaved
                ? "Your shortlist starts here"
                : "No homes found just yet"}
            </h3>

            <p>
              {showSaved
                ? "Tap the heart on any home to keep it close."
                : "Try another neighborhood or adjust your filters."}
            </p>

            <button
              onClick={() => {
                setQuery("")
                setCategory("All properties")
                setMaxPrice("Any price")
                setPriceSort("featured")
                setMode("All")
                setSearchTab("All")
                setShowSaved(false)
                window.localStorage.removeItem("haven-location")
                window.localStorage.removeItem("haven-location-search")
                setCity("Bengaluru")
              }}
            >
              Explore all homes
            </button>
          </div>
        )}
      </section>

      <section className="service-strip" aria-label="Property services">
        <div className="service-strip-grid">
          <button type="button" className="service-item">
            <span className="service-icon"><UsersRound size={25} strokeWidth={1.6} /></span>
            <span><strong>Fractional Ownership</strong><small>Own high-value homes</small></span>
          </button>
          <button type="button" className="service-item">
            <span className="service-icon"><BadgeCheck size={25} strokeWidth={1.6} /></span>
            <span><strong>Legal Assistance</strong><small>Verified documentation</small></span>
          </button>
          <button type="button" className="service-item">
            <span className="service-icon"><ClipboardCheck size={25} strokeWidth={1.6} /></span>
            <span><strong>Sale Agreement</strong><small>Simple, secure process</small></span>
          </button>
          <button type="button" className="service-item">
            <span className="service-icon"><Building2 size={25} strokeWidth={1.6} /></span>
            <span><strong>Builder Projects</strong><span className="new-tag">NEW</span></span>
          </button>
          <button type="button" className="service-item">
            <span className="service-icon"><House size={25} strokeWidth={1.6} /></span>
            <span><strong>Interiors</strong><small>End-to-end design</small></span>
          </button>
          <button type="button" className="service-item">
            <span className="service-icon"><Globe2 size={25} strokeWidth={1.6} /></span>
            <span><strong>NRI Services</strong><small>Assistance from abroad</small></span>
          </button>
        </div>
      </section>

      <section className="advantage-section" aria-label="Why choose Haven">
        <div className="advantage-heading">
          <span>THE HAVEN DIFFERENCE</span>
          <h2>Why choose Haven</h2>
        </div>

        <div className="advantage-grid">
          <article className="advantage-card">
            <span className="advantage-number">01</span>
            <ShieldCheck size={30} strokeWidth={1.5} />
            <h3>Verified Owners</h3>
            <p>Connect directly with verified owners and avoid unnecessary brokerage.</p>
          </article>
          <article className="advantage-card">
            <span className="advantage-number">02</span>
            <ClipboardCheck size={30} strokeWidth={1.5} />
            <h3>Free Listing</h3>
            <p>List your property easily and reach serious, relevant buyers.</p>
          </article>
          <article className="advantage-card featured">
            <span className="advantage-number">03</span>
            <House size={30} strokeWidth={1.5} />
            <h3>Visit Less. Decide Better.</h3>
            <p>Detailed homes, clear information, and fewer wasted site visits.</p>
          </article>
          <article className="advantage-card">
            <span className="advantage-number">04</span>
            <Handshake size={30} strokeWidth={1.5} />
            <h3>Rental Support</h3>
            <p>From agreement to move-in, get help at every step of renting.</p>
          </article>
        </div>
      </section>

      <section id="sell" className="sell-banner">
        <div>
          <span className="section-kicker">
            YOUR HOME, YOUR NEXT CHAPTER
          </span>

          <h2>Ready to find the right buyer?</h2>

          <p>Thoughtful guidance from first listing to final keys.</p>
        </div>

        <button onClick={() => setAccountOpen(true)}>
          Let&apos;s talk <ArrowRight size={16} />
        </button>
      </section>

      <SiteFooter />

      <nav className="mobile-bottom" aria-label="Mobile navigation">
        <button
          className={!showSaved ? "bottom-active" : ""}
          onClick={() => setShowSaved(false)}
        >
          <Compass size={19} />
          <span>Explore</span>
        </button>

        <button onClick={() => setFilterOpen(true)}>
          <Filter size={19} />
          <span>Search</span>
        </button>

        <button
          className={showSaved ? "bottom-active" : ""}
          onClick={() => setShowSaved(true)}
        >
          <Heart size={19} />
          <span>Saved</span>
        </button>

        <button onClick={() => setAccountOpen(true)}>
          <UserRound size={19} />
          <span>Profile</span>
        </button>
      </nav>

      {/* Filter Dialog */}
      {filterOpen && (
        <div className="overlay" onClick={() => setFilterOpen(false)}>
          <section
            className="dialog filter-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="filter-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="dialog-heading">
              <div>
                <span className="section-kicker">MAKE IT YOURS</span>
                <h2 id="filter-title">Find your fit</h2>
              </div>

              <button
                className="close-button"
                onClick={() => setFilterOpen(false)}
                aria-label="Close filters"
              >
                <X size={20} />
              </button>
            </div>

            <label className="filter-label">Property type</label>

            <div className="filter-options">
              {categories.map((item) => (
                <button
                  className={
                    category === item ? "filter-option chosen" : "filter-option"
                  }
                  key={item}
                  onClick={() => setCategory(item)}
                >
                  {item}

                  {category === item && <Check size={15} />}
                </button>
              ))}
            </div>

            <label className="filter-label" htmlFor="filter-price">
              Maximum budget
            </label>

            <select
              id="filter-price"
              className="filter-select"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            >
              <option value="Any price">Any price</option>
              <option value="20000000">Under ₹2 Cr</option>
              <option value="30000000">Under ₹3 Cr</option>
              <option value="50000000">Under ₹5 Cr</option>
            </select>

            <label className="filter-label" htmlFor="filter-sort">
              Sort by price
            </label>
            <select
              id="filter-sort"
              className="filter-select"
              value={priceSort}
              onChange={(e) => {
                const value = e.target.value
                setPriceSort(value === "low-high" || value === "high-low" ? value : "featured")
              }}
            >
              <option value="featured">Featured</option>
              <option value="low-high">Price: low to high</option>
              <option value="high-low">Price: high to low</option>
            </select>

            <button
              className="apply-button"
              onClick={() => setFilterOpen(false)}
            >
              Show {visible.length} homes <ArrowRight size={16} />
            </button>
            <button
              className="filter-clear-button"
              onClick={() => {
                setCategory("All properties")
                setMaxPrice("Any price")
                setPriceSort("featured")
                setMode("All")
                setSearchTab("All")
                setQuery("")
                setShowSaved(false)
                window.localStorage.removeItem("haven-location")
                window.localStorage.removeItem("haven-location-search")
                setCity("Bengaluru")
                setFilterOpen(false)
              }}
            >
              Clear search and filters
            </button>
          </section>
        </div>
      )}

      {/* Sign In Dialog */}
      {accountOpen && (
        <div className="overlay" onClick={() => setAccountOpen(false)}>
          <section
            className="dialog account-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="account-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="close-button"
              onClick={() => setAccountOpen(false)}
              aria-label="Close sign in"
            >
              <X size={20} />
            </button>

            <span className="brand-mark account-mark">
              <Home size={19} />
            </span>

            <span className="section-kicker">WELCOME TO HAVEN</span>

            <h2>A home for your home search.</h2>

            <p>
              Sign in to keep your favorite places close and pick up right
              where you left off.
            </p>

            <label className="filter-label" htmlFor="email">
              Email address
            </label>

            <input
              className="account-input"
              id="email"
              type="email"
              placeholder="you@example.com"
            />

            <button
              className="apply-button"
              onClick={() => setAccountOpen(false)}
            >
              Continue with email <ArrowRight size={16} />
            </button>

            <small>
              New to Haven? You&apos;ll create an account as you go.
            </small>
          </section>
        </div>
      )}
    </main>
  )
}