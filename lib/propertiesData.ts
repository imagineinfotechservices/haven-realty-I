export const PROPERTY_TYPES = [
  "Residential Plots",
  "Apartments / Flats",
  "Independent Houses",
  "Commercial Properties",
  "Villas",
] as const

export type PropertyType = (typeof PROPERTY_TYPES)[number]

export type Property = {
  id: number
  title: string
  type: PropertyType
  price: string
  numericPrice: number
  city: string
  region: string
  locality: string
  location: string
  area: string
  fullAddress: string
  size: string
  bedrooms: number
  bathrooms: number
  description: string
  imagePath: string
  galleryImages: string[]
  videoPath?: string
  amenities: string[]
  highlights: string[]
  additionalDetails: {
    listingStatus: string
    ownership: string
    facing: string
    sellerNotes: string
  }
  rent?: boolean
}

const amenities: Record<PropertyType, string[]> = {
  "Residential Plots": [
    "Site access (verify onsite)",
    "Utility availability to be confirmed",
    "Plot boundaries to be verified",
  ],
  "Apartments / Flats": [
    "Living area",
    "Kitchen",
    "Bathroom facilities",
  ],
  "Independent Houses": [
    "Independent residence",
    "Living area",
    "Bathroom facilities",
  ],
  "Commercial Properties": [
    "Commercial-use space",
    "Access details to be confirmed",
    "Facilities to be confirmed with seller",
  ],
  Villas: [
    "Private residence",
    "Indoor and outdoor living areas",
    "Facilities to be confirmed with seller",
  ],
}

type PropertyRecord = Omit<
  Property,
  | "location"
  | "area"
  | "fullAddress"
  | "imagePath"
  | "galleryImages"
  | "amenities"
  | "highlights"
  | "additionalDetails"
> & {
  images?: string[]
  amenities?: string[]
  highlights?: string[]
  additionalDetails?: Partial<Property["additionalDetails"]>
}

function property(record: PropertyRecord): Property {
  const {
    id,
    title,
    type,
    price,
    numericPrice,
    city,
    region,
    locality,
    images: propertyImages,
    ...details
  } = record
  const images = propertyImages ?? [1, 2, 3].map(
    (number) => `https://picsum.photos/seed/haven-property-${id}-${number}/1200/800`,
  )
  return {
    id,
    title,
    type,
    price,
    numericPrice,
    city,
    region,
    locality,
    location: locality,
    area: locality,
    fullAddress: `${locality}, ${city}, ${region}`,
    ...details,
    imagePath: images[0],
    galleryImages: [...images],
    amenities: [...(record.amenities ?? amenities[type])],
    highlights: [...(record.highlights ?? [record.description])],
    additionalDetails: {
      listingStatus: record.rent ? "For rent" : "For sale",
      ownership: "Confirm with seller",
      facing: "Not specified",
      sellerNotes: "Confirm exact address, facilities, and availability with the seller.",
      ...record.additionalDetails,
    },
  }
}

// Add listings here. Supply `images` to use that property's own photo URLs.
export const properties: Property[] = [
  property({
    id: 1, title: "Ankuli Garden Plot", type: "Residential Plots", price: "₹24 L", numericPrice: 2400000,
    city: "Berhampur", region: "Ganjam", locality: "Ankuli", size: "1,200 sq ft",
    bedrooms: 0, bathrooms: 0, description: "A residential plot in Ankuli, close to schools, local shops, and everyday amenities.",
  }),
  property({
    id: 2, title: "Ankuli Residency Flat", type: "Apartments / Flats", price: "₹48 L", numericPrice: 4800000,
    city: "Berhampur", region: "Ganjam", locality: "Ankuli", size: "1,180 sq ft",
    bedrooms: 2, bathrooms: 2, description: "A bright two-bedroom apartment with a practical layout in Ankuli.",
    images: ["/apartment-aster.svg"],
  }),
  property({
    id: 3, title: "Ankuli Family Home", type: "Independent Houses", price: "₹76 L", numericPrice: 7600000,
    city: "Berhampur", region: "Ganjam", locality: "Ankuli", size: "1,650 sq ft",
    bedrooms: 3, bathrooms: 2, description: "An independent family home with generous living space in Ankuli.",
  }),
  property({
    id: 4, title: "Ankuli Corner Shop", type: "Commercial Properties", price: "₹62 L", numericPrice: 6200000,
    city: "Berhampur", region: "Ganjam", locality: "Ankuli", size: "900 sq ft",
    bedrooms: 0, bathrooms: 1, description: "Street-facing commercial space in Ankuli for a business or office.",
  }),
  property({
    id: 5, title: "Ankuli Courtyard Villa", type: "Villas", price: "₹1.35 Cr", numericPrice: 13500000,
    city: "Berhampur", region: "Ganjam", locality: "Ankuli", size: "2,400 sq ft",
    bedrooms: 4, bathrooms: 3, description: "A spacious villa with a private courtyard in Ankuli.",
  }),
  property({
    id: 6, title: "Lanjipalli Growth Plot", type: "Residential Plots", price: "₹32 L", numericPrice: 3200000,
    city: "Berhampur", region: "Ganjam", locality: "Lanjipalli", size: "1,500 sq ft",
    bedrooms: 0, bathrooms: 0, description: "A level residential site with convenient road access in Lanjipalli.",
  }),
  property({
    id: 7, title: "Gajapati Nagar Apartment", type: "Apartments / Flats", price: "₹56 L", numericPrice: 5600000,
    city: "Berhampur", region: "Ganjam", locality: "Gajapati Nagar", size: "1,360 sq ft",
    bedrooms: 3, bathrooms: 2, description: "A welcoming flat near local markets, transport, and community facilities.",
  }),
  property({
    id: 8, title: "Hillpatna Family House", type: "Independent Houses", price: "₹88 L", numericPrice: 8800000,
    city: "Berhampur", region: "Ganjam", locality: "Hillpatna", size: "1,900 sq ft",
    bedrooms: 4, bathrooms: 3, description: "An independent family home in a well-connected part of Berhampur.",
  }),
  property({
    id: 9, title: "City Centre Office", type: "Commercial Properties", price: "₹72 L", numericPrice: 7200000,
    city: "Berhampur", region: "Ganjam", locality: "Gandhi Nagar", size: "1,100 sq ft",
    bedrooms: 0, bathrooms: 1, description: "A flexible commercial unit for an office or professional practice.",
  }),
  property({
    id: 10, title: "Lanjipalli Garden Villa", type: "Villas", price: "₹1.6 Cr", numericPrice: 16000000,
    city: "Berhampur", region: "Ganjam", locality: "Lanjipalli", size: "2,800 sq ft",
    bedrooms: 4, bathrooms: 4, description: "A generous villa with multiple living areas in peaceful Lanjipalli.",
  }),
  property({
    id: 11, title: "Gosani Nuagaon Starter Plot", type: "Residential Plots", price: "₹22 L", numericPrice: 2200000,
    city: "Berhampur", region: "Ganjam", locality: "Gosani Nuagaon", size: "1,100 sq ft",
    bedrooms: 0, bathrooms: 0, description: "A residential plot in Gosani Nuagaon within the Berhampur property area.",
  }),
  property({
    id: 12, title: "Engineering School Road Flat", type: "Apartments / Flats", price: "₹44 L", numericPrice: 4400000,
    city: "Berhampur", region: "Ganjam", locality: "Engineering School Road", size: "1,050 sq ft",
    bedrooms: 2, bathrooms: 2, description: "A practical two-bedroom flat along Engineering School Road.",
  }),
  property({
    id: 13, title: "Courtpeta Independent Home", type: "Independent Houses", price: "₹82 L", numericPrice: 8200000,
    city: "Berhampur", region: "Ganjam", locality: "Courtpeta", size: "1,800 sq ft",
    bedrooms: 3, bathrooms: 2, description: "An independent home in Courtpeta with access to central Berhampur.",
  }),
  property({
    id: 14, title: "Aska Road Business Space", type: "Commercial Properties", price: "₹54 L", numericPrice: 5400000,
    city: "Berhampur", region: "Ganjam", locality: "Aska Road", size: "850 sq ft",
    bedrooms: 0, bathrooms: 1, description: "A commercial unit on Aska Road suited to an office or neighborhood business.",
  }),
  property({
    id: 15, title: "Digapahandi Family Villa", type: "Villas", price: "₹98 L", numericPrice: 9800000,
    city: "Digapahandi", region: "Ganjam", locality: "Digapahandi", size: "2,100 sq ft",
    bedrooms: 4, bathrooms: 3, description: "A family villa in Digapahandi within the wider Ganjam district.",
  }),
  property({
    id: 16, title: "Bhanjanagar Residential Plot", type: "Residential Plots", price: "₹19 L", numericPrice: 1900000,
    city: "Bhanjanagar", region: "Ganjam", locality: "Bhanjanagar", size: "1,000 sq ft",
    bedrooms: 0, bathrooms: 0, description: "A residential plot in Bhanjanagar within Ganjam district.",
  }),
  property({
    id: 17, title: "Buguda Apartment", type: "Apartments / Flats", price: "₹38 L", numericPrice: 3800000,
    city: "Buguda", region: "Ganjam", locality: "Buguda", size: "980 sq ft",
    bedrooms: 2, bathrooms: 2, description: "A two-bedroom apartment in Buguda, part of the wider Ganjam catalog.",
  }),
  property({
    id: 18, title: "Gopalpur Seaside Plot", type: "Residential Plots", price: "₹28 L", numericPrice: 2800000,
    city: "Gopalpur", region: "Ganjam", locality: "Gopalpur", size: "1,400 sq ft",
    bedrooms: 0, bathrooms: 0, description: "A residential plot in Gopalpur, a short drive from Berhampur and the coast.",
  }),
  property({
    id: 19, title: "Gopalpur Beachside Flat", type: "Apartments / Flats", price: "₹52 L", numericPrice: 5200000,
    city: "Gopalpur", region: "Ganjam", locality: "Gopalpur", size: "1,250 sq ft",
    bedrooms: 2, bathrooms: 2, description: "A comfortable two-bedroom apartment with convenient access to Berhampur.",
    images: ["/apartment-northline.svg"],
  }),
  property({
    id: 20, title: "Chatrapur Family Home", type: "Independent Houses", price: "₹68 L", numericPrice: 6800000,
    city: "Chatrapur", region: "Ganjam", locality: "Chatrapur", size: "1,700 sq ft",
    bedrooms: 3, bathrooms: 2, description: "An independent family home in Chatrapur with access to local services.",
  }),
  property({
    id: 21, title: "Chatrapur Market Office", type: "Commercial Properties", price: "₹58 L", numericPrice: 5800000,
    city: "Chatrapur", region: "Ganjam", locality: "Chatrapur", size: "980 sq ft",
    bedrooms: 0, bathrooms: 1, description: "A practical commercial space near Chatrapur's local market.",
  }),
  property({
    id: 22, title: "Hinjilicut Garden Villa", type: "Villas", price: "₹1.12 Cr", numericPrice: 11200000,
    city: "Hinjilicut", region: "Ganjam", locality: "Hinjilicut", size: "2,200 sq ft",
    bedrooms: 4, bathrooms: 3, description: "A spacious villa in Hinjilicut within the wider Ganjam district.",
  }),
  property({
    id: 23, title: "The Willow House", type: "Villas", price: "₹2.45 Cr", numericPrice: 24500000,
    city: "Bengaluru", region: "Bengaluru Urban", locality: "Indiranagar", size: "1,840 sq ft",
    bedrooms: 3, bathrooms: 3, description: "A light-filled home with thoughtful spaces in Indiranagar.",
  }),
  property({
    id: 24, title: "Casa Verde", type: "Apartments / Flats", price: "₹1.82 Cr", numericPrice: 18200000,
    city: "Bengaluru", region: "Bengaluru Urban", locality: "Koramangala", size: "1,560 sq ft",
    bedrooms: 3, bathrooms: 2, description: "A modern apartment with an easy-to-live-in layout in Koramangala.",
    images: ["/apartment-olive-grove.svg"],
  }),
  property({
    id: 25, title: "The Glasshouse", type: "Independent Houses", price: "₹3.10 Cr", numericPrice: 31000000,
    city: "Bengaluru", region: "Bengaluru Urban", locality: "Whitefield", size: "2,420 sq ft",
    bedrooms: 4, bathrooms: 4, description: "A light-filled family home with generous indoor and outdoor living space.",
  }),
  property({
    id: 26, title: "Sunday Morning", type: "Apartments / Flats", price: "₹1.25 L / mo", numericPrice: 125000,
    city: "Hyderabad", region: "Hyderabad", locality: "Jubilee Hills", size: "1,320 sq ft",
    bedrooms: 2, bathrooms: 2, description: "A comfortable furnished apartment available for rent in Jubilee Hills.", rent: true,
  }),
  property({
    id: 27, title: "Olive & Oak", type: "Villas", price: "₹4.80 Cr", numericPrice: 48000000,
    city: "Goa", region: "North Goa", locality: "Assagao", size: "2,760 sq ft",
    bedrooms: 4, bathrooms: 3, description: "A spacious villa in Assagao with room to unwind and entertain.",
  }),
  property({
    id: 28, title: "Little Fern", type: "Apartments / Flats", price: "₹85,000 / mo", numericPrice: 85000,
    city: "Mumbai", region: "Mumbai", locality: "Powai", size: "1,110 sq ft",
    bedrooms: 2, bathrooms: 2, description: "A bright rental apartment with a practical layout in Powai.", rent: true,
  }),
  property({
    id: 29, title: "Patia City Apartment", type: "Apartments / Flats", price: "₹82 L", numericPrice: 8200000,
    city: "Bhubaneswar", region: "Khordha", locality: "Patia", size: "1,450 sq ft",
    bedrooms: 3, bathrooms: 2, description: "A modern apartment in Patia, close to offices and everyday conveniences.",
    images: ["/apartment-havenwood.svg"],
  }),
  property({
    id: 30, title: "Chandrasekharpur Family Home", type: "Independent Houses", price: "₹1.18 Cr", numericPrice: 11800000,
    city: "Bhubaneswar", region: "Khordha", locality: "Chandrasekharpur", size: "2,050 sq ft",
    bedrooms: 4, bathrooms: 3, description: "An independent home in Chandrasekharpur with roomy living areas.",
  }),
  property({
    id: 31, title: "Cuttack Puri Road Plot", type: "Residential Plots", price: "₹36 L", numericPrice: 3600000,
    city: "Bhubaneswar", region: "Khordha", locality: "Cuttack Puri Road", size: "1,600 sq ft",
    bedrooms: 0, bathrooms: 0, description: "A residential plot along Cuttack Puri Road with convenient road connections.",
  }),
  property({
    id: 32, title: "nkuli Garden Plot", type: "Residential Plots", price: "₹24 L", numericPrice: 2400000,
    city: "Berhampur", region: "Ganjam", locality: "Ankuli", size: "1,200 sq ft",
    bedrooms: 0, bathrooms: 0, description: "A residential plot in Ankuli, close to schools, local shops, and everyday amenities.",
  }),
  property({
    id: 33, title: "Ankuli Garden Plot", type: "Residential Plots", price: "₹24 L", numericPrice: 2400000,
    city: "Berhampur", region: "Ganjam", locality: "Ankuli", size: "1,200 sq ft",
    bedrooms: 0, bathrooms: 0, description: "A residential plot in Ankuli, close to schools, local shops, and everyday amenities.",
  }),
]
