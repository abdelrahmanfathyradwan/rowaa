'use client';

import { useRef } from 'react';

type HorizontalCarouselProps = {
  children: React.ReactNode;
  ariaLabel: string;
  isEn?: boolean;
};

export function HorizontalCarousel({
  children,
  ariaLabel,
  isEn = false,
}: HorizontalCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  function scrollTrack(direction: 'prev' | 'next') {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(el.clientWidth * 0.78, 260);
    const sign = isEn
      ? direction === 'next'
        ? 1
        : -1
      : direction === 'next'
      ? -1
      : 1;
    el.scrollBy({ left: sign * step, behavior: 'smooth' });
  }

  return (
    <div className="carousel" role="region" aria-label={ariaLabel}>
      <button
        type="button"
        className="carousel__arrow carousel__arrow--prev"
        onClick={() => scrollTrack('prev')}
        aria-label={isEn ? 'Scroll previous' : 'السابق'}
      >
        {isEn ? '‹' : '›'}
      </button>

      <div ref={trackRef} className="carousel__track">
        {children}
      </div>

      <button
        type="button"
        className="carousel__arrow carousel__arrow--next"
        onClick={() => scrollTrack('next')}
        aria-label={isEn ? 'Scroll next' : 'التالي'}
      >
        {isEn ? '›' : '‹'}
      </button>
    </div>
  );
}
