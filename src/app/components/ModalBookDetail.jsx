"use client";

import React from "react";
import Image from "next/image";
import { X, Star, BookOpen, Heart } from "lucide-react";

// Book Detail Modal (Next.js + JavaScript)
// Props:
//  - open: boolean
//  - onClose: function
//  - book: { id, title, author, cover, rating, description, year, pages }

export default function BookDetailModal({ open, onClose, book }) {
  if (!open || !book) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      {/* Modal Container */}
      <div className="relative bg-white w-full max-w-xl rounded-2xl shadow-xl overflow-hidden animate-fadeIn">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 p-2 rounded-full bg-gray-100 hover:bg-gray-200"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Content */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-6">
          {/* Book Cover */}
          <div className="relative w-full h-56 rounded-lg overflow-hidden bg-gray-200">
            <Image
              src={book.cover}
              alt={book.title}
              fill
              className="object-cover"
            />
          </div>

          {/* Info */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900">{book.title}</h2>
            <p className="text-sm text-gray-600 mb-3">by {book.author}</p>

            <div className="flex items-center gap-1 text-yellow-500 mb-2">
              <Star className="w-4 h-4 fill-yellow-400" />
              <span className="text-xs text-gray-700">{book.rating}</span>
            </div>

            <p className="text-sm text-gray-700 line-clamp-5 mb-4">{book.description}</p>

            <div className="flex flex-col gap-1 text-sm text-gray-700">
              <p><strong>Year:</strong> {book.year}</p>
              <p><strong>Pages:</strong> {book.pages}</p>
            </div>

            {/* Actions */}
            <div className="mt-5 flex gap-3">

              <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-800 rounded-lg shadow hover:bg-gray-200">
                <Heart className="w-4 h-4" /> Wishlist
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Optional animation (add to globals.css)
// .animate-fadeIn {
//   animation: fadeIn 0.25s ease-out;
// }
// @keyframes fadeIn {
//   from { opacity: 0; transform: scale(0.95); }
//   to { opacity: 1; transform: scale(1); }
// }