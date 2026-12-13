'use client';

import { useState } from 'react';
import Image from 'next/image';
import type { WuiltProductImage } from '@/types/wuilt';

type ProductGalleryProps = {
  title: string;
  images: WuiltProductImage[];
};

export function ProductGallery({ title, images }: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const count = images.length;
  const safeIndex = selectedIndex < count ? selectedIndex : 0;
  const activeImage = images[safeIndex] ?? null;

  if (!activeImage) {
    return (
      <div className="gallery">
        <div className="gallery__main">
          <div className="product-card__placeholder" dir="ltr">
            ROWAA
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="gallery">
      <div className="gallery__main">
        <Image
          key={activeImage.id}
          src={activeImage.src}
          alt={activeImage.altText || title}
          width={activeImage.width || 900}
          height={activeImage.height || 900}
          priority
          sizes="(max-width: 959px) 100vw, 50vw"
          className="gallery__main-img"
        />

        {count > 1 ? (
          <>
            <button
              type="button"
              className="hero-slider__arrow hero-slider__arrow--prev"
              onClick={() => setSelectedIndex((safeIndex - 1 + count) % count)}
              aria-label="Previous image"
            >
              ‹
            </button>
            <button
              type="button"
              className="hero-slider__arrow hero-slider__arrow--next"
              onClick={() => setSelectedIndex((safeIndex + 1) % count)}
              aria-label="Next image"
            >
              ›
            </button>
          </>
        ) : null}
      </div>

      {count > 1 ? (
        <div className="gallery__thumbs" role="list" aria-label="صور المنتج">
          {images.map((image, idx) => (
            <button
              key={image.id}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              aria-label={`عرض صورة ${idx + 1}`}
              aria-pressed={idx === safeIndex}
              className={`gallery__thumb${
                idx === safeIndex ? ' gallery__thumb--active' : ''
              }`}
            >
              <Image
                src={image.src}
                alt={image.altText || `${title} - ${idx + 1}`}
                width={140}
                height={140}
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
