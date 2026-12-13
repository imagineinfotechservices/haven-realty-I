import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, BedDouble, Building2, MapPin, Ruler, Sofa } from "lucide-react"
import { PropertyMediaGallery } from "@/components/property-media-gallery"
import { PropertyPriceTrend } from "@/components/property-price-trend"
import { marketSuggestionPercentages, properties } from "@/lib/properties"

export function generateStaticParams() {
  return properties.map((property) => ({ id: String(property.id) }))
}

export default async function PropertyDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const property = properties.find((item) => String(item.id) === id)
  if (!property) notFound()

  const squareFeet = Number(property.size.replace(/,/g, "").match(/\d+(?:\.\d+)?/)?.[0])
  const pricePerSquareFoot = squareFeet > 0
    ? Math.round(property.numericPrice / squareFeet).toLocaleString("en-IN")
    : undefined
  const priceTrend = marketSuggestionPercentages[property.type]?.[property.locality] ?? 0
  const features = [
    { label: "Property type", value: property.type, icon: Building2 },
    { label: "Built-up / plot area", value: property.size, icon: Ruler },
    ...(property.bedrooms > 0
      ? [{ label: "Bedrooms", value: `${property.bedrooms}`, icon: BedDouble }]
      : []),
    ...(property.bathrooms > 0
      ? [{ label: "Bathrooms", value: `${property.bathrooms}`, icon: Sofa }]
      : []),
    { label: "Locality", value: property.locality, icon: MapPin },
  ]

  return (
    <main className="property-details-page">
      <header className="property-details-header">
        <Link href="/" className="details-back-link"><ArrowLeft size={17} /> Back to listings</Link>
        <Link href="/" className="details-brand">haven<span>.</span></Link>
      </header>
      <article className="property-details-main">
        <section className="property-details-card">
          <PropertyMediaGallery
            images={property.galleryImages}
            videoPath={property.videoPath}
            title={property.title}
          />
          <div className="property-details-content">
            <span className="section-kicker">{property.type}</span>
            <h1>{property.title}</h1>
            <p className="property-details-location"><MapPin size={16} /> {property.locality}, {property.city}, {property.region}</p>
            <strong className="property-details-price">{property.price}</strong>
            {pricePerSquareFoot && (
              <p className="property-details-unit-price">
                ₹{pricePerSquareFoot} per sq ft{property.rent ? " / mo" : ""} <span>· indicative</span>
              </p>
            )}
            <p className="property-details-description">{property.description}</p>
            <div className="property-details-specs">
              {property.bedrooms > 0 && <span><BedDouble size={17} /> {property.bedrooms} bedrooms</span>}
              {property.bathrooms > 0 && <span><Sofa size={17} /> {property.bathrooms} bathrooms</span>}
              <span><Building2 size={17} /> {property.size}</span>
            </div>
            <Link className="details-contact-button" href="/#sell">Contact about this property</Link>
          </div>
        </section>
        <section className="property-details-lower">
          <div className="property-features-card">
            <span className="section-kicker">AT A GLANCE</span>
            <h2>Property features</h2>
            <div className="property-feature-grid">
              {features.map(({ label, value, icon: Icon }) => (
                <div className="property-feature" key={label}>
                  <span className="property-feature-icon"><Icon size={18} /></span>
                  <span><small>{label}</small><strong>{value}</strong></span>
                </div>
              ))}
            </div>
          </div>
          <PropertyPriceTrend
            price={property.price}
            growthPercent={priceTrend}
            locality={property.locality}
          />
        </section>
      </article>
    </main>
  )
}
