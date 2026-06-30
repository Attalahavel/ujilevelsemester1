"use client"

import React from 'react';

/**
 * BannerComponent.jsx
 * Simple, responsive hero/banner component using Tailwind CSS.
 * Default export a React component.
 * Props:
 *  - title (string)
 *  - subtitle (string)
 *  - ctaText (string)
 *  - ctaHref (string)
 *  - imageUrl (string) optional background image
 *  - overlay (boolean) whether to show dark overlay (default: true)
 *
 * Usage:
 *  <Banner
 *    title="Velssentials — New Collection"
 *    subtitle="Comfort, style, and sustainability. Explore the drop." 
 *    ctaText="Shop Now"
 *    ctaHref="/shop"
 *    imageUrl="/images/hero.jpg"
 *  />
 */

export default function Banner({
  title = 'Welcome to Velssentials',
  subtitle = 'Minimal pieces. Maximum impact.',
  ctaText = 'Explore',
  ctaHref = '#',
  imageUrl = null,
  overlay = true,
}) {
  return (
    <header
      className="relative w-full bg-gray-50 overflow-hidden"
      aria-label="Hero banner"
    >
      {/* Background image */}
      <div
        className={`absolute inset-0 pointer-events-none transition-opacity duration-700 ${
          imageUrl ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          backgroundImage: imageUrl ? `url(${imageUrl})` : undefined,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
        aria-hidden={!imageUrl}
      />

      {/* Overlay for contrast */}
      {overlay && (
        <div
          className="absolute inset-0 bg-gradient-to-r from-black/45 via-black/30 to-transparent"
          aria-hidden="true"
        />
      )}

      <div className="relative max-w-7xl mx-auto px-6 py-20 sm:py-28 lg:py-36">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="text-center lg:text-left">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white drop-shadow-md">
              {title}
            </h1>
            <p className="mt-4 text-base sm:text-lg md:text-xl text-white/90 max-w-2xl mx-auto lg:mx-0">
              {subtitle}
            </p>

            <div className="mt-8 flex justify-center lg:justify-start gap-4">
              <a
                href={ctaHref}
                className="inline-flex items-center gap-3 rounded-full px-6 py-3 bg-white text-gray-900 font-semibold shadow-md hover:shadow-lg transition-transform transform hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-white"
              >
                <span>{ctaText}</span>
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path d="M5 12h14M13 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>

              <a
                href="#features"
                className="inline-flex items-center px-4 py-3 border rounded-full text-white/95 border-white/40 hover:border-white/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-white"
              >
                Learn more
              </a>
            </div>
          </div>

          {/* Right column: optional promo card */}
          <div className="hidden lg:flex justify-end">
            <div className="w-full max-w-sm bg-white/10 backdrop-blur-md rounded-2xl p-6 shadow-lg border border-white/10">
              <p className="text-sm text-white/90">Limited time</p>
              <h3 className="mt-2 text-lg font-semibold text-white">Free shipping on orders over Rp500.000</h3>
              <p className="mt-3 text-sm text-white/80">Use code <span className="font-medium">VELFREE</span> at checkout.</p>
              <div className="mt-4">
                <a
                  href="/promo"
                  className="inline-block px-4 py-2 rounded-full bg-white text-gray-900 font-semibold shadow-sm"
                >
                  Dapatkan Promo
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Decorative wave SVG at bottom */}
      <svg
        className="absolute left-0 right-0 bottom-0 w-full h-20 sm:h-28"
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path fill="#ffffff" d="M0,224L48,213.3C96,203,192,181,288,176C384,171,480,181,576,170.7C672,160,768,128,864,122.7C960,117,1056,139,1152,160C1248,181,1344,203,1392,213.3L1440,224L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z" />
      </svg>
    </header>
  );
}
