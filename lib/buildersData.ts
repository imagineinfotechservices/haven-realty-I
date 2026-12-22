export type Builder = {
  id: string
  name: string
  logo: string
  location: string
  description: string
  propertyIds: number[]
}

export const trendingBuilderPropertyIds = [2, 19, 24, 29]

// Builder details and property IDs are kept here so the directory is easy to edit.
export const builders: Builder[] = [
  {
    id: "aster-homes",
    name: "Aster Homes",
    logo: "/builder-logos/aster-homes.svg",
    location: "Berhampur, Odisha",
    description: "Thoughtful homes and neighborhood spaces made for everyday living.",
    propertyIds: [1, 2, 3, 4, 5, 6, 7],
  },
  {
    id: "cedar-stone",
    name: "Cedar & Stone",
    logo: "/builder-logos/cedar-stone.svg",
    location: "Ganjam, Odisha",
    description: "Grounded in local character, with room for the next chapter.",
    propertyIds: [8, 9, 10, 11, 12, 13, 14, 15, 16, 17],
  },
  {
    id: "northline-developers",
    name: "Northline Developers",
    logo: "/builder-logos/northline-developers.svg",
    location: "Ganjam Coast, Odisha",
    description: "Well-considered places with a fresh perspective on coastal living.",
    propertyIds: [18, 19, 20, 21, 22],
  },
  {
    id: "olive-grove-estates",
    name: "Olive Grove Estates",
    logo: "/builder-logos/olive-grove-estates.svg",
    location: "Bengaluru, Karnataka",
    description: "Modern residences with a little more breathing room.",
    propertyIds: [23, 24, 25, 26, 27, 28],
  },
  {
    id: "havenwood-realty",
    name: "Havenwood Realty",
    logo: "/builder-logos/havenwood-realty.svg",
    location: "Bhubaneswar, Odisha",
    description: "Homes designed around the people and places that matter.",
    propertyIds: [29, 30, 31, 32, 33],
  },
]
