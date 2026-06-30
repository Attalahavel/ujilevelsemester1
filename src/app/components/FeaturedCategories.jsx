"use client";

import React from "react";
import Image from "next/image";

// Categories Feature Component (Next.js + JavaScript)
// Props:
//  - title: string
//  - categories: [{ id, name, icon, bg }]

export default function CategoriesFeature({
  title = "Categories",
  categories = [],
}) {
  return (
    <section className="w-full py-10">
      <div className="max-w-7xl mx-auto px-4">
        <h2 className="text-xl font-semibold text-gray-800 mb-6">
          {title}
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="group cursor-pointer bg-white border rounded-xl shadow-sm hover:shadow-md transition p-4 flex flex-col items-center text-center"
            >
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center mb-3 overflow-hidden"
                style={{ backgroundColor: cat.bg || "#f3f4f6" }}
              >
                {cat.icon ? (
                  <Image
                    src={cat.icon}
                    alt={cat.name}
                    width={40}
                    height={40}
                    className="object-contain"
                  />
                ) : (
                  <div className="text-gray-400">No Icon</div>
                )}
              </div>
              <p className="text-sm font-medium text-gray-700 group-hover:text-gray-900">
                {cat.name}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
