import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, ArrowRight, BedDouble, MapPin, Ruler } from "lucide-react"
import SiteFooter from "@/components/site-footer"
import { builders } from "@/lib/buildersData"
import { properties } from "@/lib/properties"

export function generateStaticParams() {
  return builders.map((builder) => ({ id: builder.id }))
}

export default async function BuilderDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const builder = builders.find((item) => item.id === id)
  if (!builder) notFound()

  const builderProperties = properties.filter((property) => builder.propertyIds.includes(property.id))

  return (
    <div className="site-shell builder-details-shell">
      <main className="builder-details-page">
        <header className="builder-details-header">
          <Link href="/#builders" className="details-back-link"><ArrowLeft size={17} /> All builders</Link>
          <Link href="/" className="details-brand">haven<span>.</span></Link>
        </header>

        <section className="builder-profile" aria-labelledby="builder-title">
          <div className="builder-profile-logo">
            <img src={builder.logo} alt={`${builder.name} logo`} />
          </div>
          <div className="builder-profile-copy">
            <span className="section-kicker">BUILDER COMPANY</span>
            <h1 id="builder-title">{builder.name}</h1>
            <p className="builder-profile-location"><MapPin size={15} /> {builder.location}</p>
            <p className="builder-profile-description">{builder.description}</p>
          </div>
          <div className="builder-profile-count">
            <strong>{builderProperties.length}</strong>
            <span>listed properties</span>
          </div>
        </section>

        <section className="builder-listings" aria-labelledby="builder-listings-title">
          <div className="builders-heading">
            <div>
              <span className="section-kicker">AVAILABLE FROM {builder.name.toUpperCase()}</span>
              <h2 id="builder-listings-title">Properties by this builder</h2>
              <p>{builderProperties.length} homes and spaces to explore.</p>
            </div>
          </div>

          {builderProperties.length > 0 ? (
            <div className="property-grid builder-property-grid">
              {builderProperties.map((property) => (
                <Link key={property.id} href={`/properties/${property.id}`} className="property-card builder-property-card">
                  <span className="photo-button">
                    <img src={property.imagePath} alt={property.title} />
                    <span className="photo-badge">{property.type.toUpperCase()}</span>
                  </span>
                  <span className="card-info">
                    <span className="card-title-line">
                      <strong>{property.title}</strong>
                      <span className="card-type">{property.rent ? "FOR RENT" : "FOR SALE"}</span>
                    </span>
                    <span className="property-location">
                      <MapPin size={13} /> {property.locality}, {property.city}
                    </span>
                    <span className="card-bottom">
                      <span className="property-specs">
                        {property.bedrooms > 0 && <span><BedDouble size={13} /> {property.bedrooms} beds</span>}
                        <span><Ruler size={13} /> {property.size}</span>
                      </span>
                      <strong>{property.price}</strong>
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="builder-empty-state">
              <h3>No properties listed yet</h3>
              <p>Check back soon to see this builder’s latest homes.</p>
            </div>
          )}

          <Link href="/#builders" className="builder-back-link">
            <ArrowLeft size={15} /> Explore other builders
          </Link>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
