"use client"

import { useState } from "react"
import { ChevronLeft, ChevronRight, Play } from "lucide-react"

export function PropertyMediaGallery({
  images,
  videoPath,
  title,
}: {
  images: string[]
  videoPath?: string
  title: string
}) {
  const media = [
    ...images.map((src) => ({ src, type: "image" as const })),
    ...(videoPath ? [{ src: videoPath, type: "video" as const }] : []),
  ]
  const [activeIndex, setActiveIndex] = useState(0)
  const activeMedia = media[activeIndex]
  const selectMedia = (index: number) => {
    setActiveIndex((index + media.length) % media.length)
  }

  return (
    <section className="property-gallery" aria-label={`${title} photos and video`}>
      <div className="property-gallery-main">
        {activeMedia.type === "video" ? (
          <video
            className="property-gallery-video"
            src={activeMedia.src}
            poster={images[0]}
            controls
            playsInline
            aria-label={`${title} video tour`}
          />
        ) : (
          <img
            className="property-gallery-image"
            src={activeMedia.src}
            alt={`${title} property view ${activeIndex + 1}`}
          />
        )}
        <span className="property-gallery-count">
          {activeMedia.type === "video" ? "Video tour" : `${activeIndex + 1} / ${images.length}`}
        </span>
        {media.length > 1 && (
          <>
            <button
              className="property-gallery-arrow property-gallery-prev"
              type="button"
              onClick={() => selectMedia(activeIndex - 1)}
              aria-label="Show previous media"
            >
              <ChevronLeft size={22} />
            </button>
            <button
              className="property-gallery-arrow property-gallery-next"
              type="button"
              onClick={() => selectMedia(activeIndex + 1)}
              aria-label="Show next media"
            >
              <ChevronRight size={22} />
            </button>
          </>
        )}
      </div>
      <div className="property-gallery-thumbnails" aria-label="Choose a photo or video">
        {media.map((item, index) => (
          <button
            key={`${item.type}-${item.src}`}
            type="button"
            className={`property-gallery-thumbnail${index === activeIndex ? " is-active" : ""}`}
            onClick={() => selectMedia(index)}
            aria-label={item.type === "video" ? "Play property video tour" : `Show photo ${index + 1}`}
            aria-pressed={index === activeIndex}
          >
            <img src={item.type === "video" ? images[0] : item.src} alt="" />
            {item.type === "video" && <span><Play size={16} fill="currentColor" /></span>}
          </button>
        ))}
      </div>
    </section>
  )
}
