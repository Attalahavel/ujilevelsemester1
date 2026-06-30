"use client";

import React, { useRef } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";

// Next.js JavaScript BookSlider Component (no TypeScript)
export default function BookSlider({ title = "Recommended Books", books = [] }) {
  const sliderRef = useRef(null);

  const slideLeft = () => {
    if (sliderRef.current) {
      sliderRef.current.scrollBy({ left: -300, behavior: "smooth" });
    }
  };

  const slideRight = () => {
    if (sliderRef.current) {
      sliderRef.current.scrollBy({ left: 300, behavior: "smooth" });
    }
  };

  return (
    <section className="w-full py-8 select-none">
      <div className="flex items-center justify-between px-4 mb-4">
        <h2 className="text-xl font-semibold text-gray-800">{title}</h2>

        <div className="flex gap-2">
          <button
            onClick={slideLeft}
            className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 shadow"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={slideRight}
            className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 shadow"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div
        ref={sliderRef}
        className="flex gap-4 overflow-x-auto px-4 scrollbar-hide scroll-smooth"
        style={{ scrollbarWidth: "none" }}
      >
        {books.map((book) => (
          <div
            key={book.id}
            className="min-w-[150px] sm:min-w-[180px] bg-white rounded-xl shadow-md p-4 border hover:shadow-lg transition cursor-pointer"
          >
            <div className="w-full h-40 bg-gray-200 rounded-lg overflow-hidden relative">
              <Image
                src={book.cover}
                alt={book.title}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 150px, 180px"
              />
            </div>

            <h3 className="mt-3 text-sm font-semibold text-gray-900 line-clamp-2">
              {book.title}
            </h3>
            <p className="text-xs text-gray-600">{book.author}</p>

            <div className="flex items-center gap-1 mt-2 text-yellow-500">
              <Star className="w-4 h-4 fill-yellow-400" />
              <span className="text-xs text-gray-700">{book.rating}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
