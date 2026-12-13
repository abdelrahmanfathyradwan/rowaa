'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

export type HeroSlide = {
  id: string;
  src: string;
  alt: string;
  label: string;
  href: string;
};

export function HeroSlider({
  slides,
  isEn = false,
}: {
  slides: HeroSlide[];
  isEn?: boolean;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = slides.length;
  const safeIndex = count > 0 ? activeIndex % count : 0;

  useEffect(() => {
    if (count <= 1 || paused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 4500);
    return () => clearInterval(timer);
  }, [count, paused]);

  if (count === 0) {
    return (
      <div className="editorial-hero__visual">
        <div className="product-card__placeholder" dir="ltr">
          ROWAA
        </div>
      </div>
    );
  }

  const current = slides[safeIndex];

  return (
    <div
      className="editorial-hero__visual hero-slider"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {slides.map((slide, idx) => (
        <Link
          key={slide.id}
          href={slide.href}
          className={`hero-slider__slide${
            idx === safeIndex ? ' hero-slider__slide--active' : ''
          }`}
          aria-hidden={idx !== safeIndex}
          tabIndex={idx === safeIndex ? 0 : -1}
        >
          <Image
            src={slide.src}
            alt={slide.alt}
            fill
            priority={idx === 0}
            sizes="(max-width: 959px) 100vw, 48vw"
            className="editorial-hero__img hero-slider__img"
          />
          <span className="hero-slider__caption">{slide.label}</span>
        </Link>
      ))}

      {count > 1 ? (
        <>
          <button
            type="button"
            className="hero-slider__arrow hero-slider__arrow--prev"
            onClick={() => setActiveIndex((prev) => (prev - 1 + count) % count)}
            aria-label={isEn ? 'Previous slide' : 'الشريحة السابقة'}
          >
            {isEn ? '‹' : '›'}
          </button>
          <button
            type="button"
            className="hero-slider__arrow hero-slider__arrow--next"
            onClick={() => setActiveIndex((prev) => (prev + 1) % count)}
            aria-label={isEn ? 'Next slide' : 'الشريحة التالية'}
          >
            {isEn ? '›' : '‹'}
          </button>

          <div className="hero-slider__dots" role="tablist" aria-label={current.label}>
            {slides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={idx === safeIndex}
                aria-label={slide.label}
                onClick={() => setActiveIndex(idx)}
                className={`hero-slider__dot${
                  idx === safeIndex ? ' hero-slider__dot--active' : ''
                }`}
              />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
