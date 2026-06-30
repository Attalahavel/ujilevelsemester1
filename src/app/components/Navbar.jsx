"use client";

export default function Navbar() {
  return (
    <nav className="p-4 bg-white shadow fixed top-0 w-full z-50">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <h1 className="text-2xl font-bold text-blue-600">STARPUS</h1>

        <div className="hidden md:flex gap-6 text-gray-600 font-medium">
          <a href="/homepage">Beranda</a>
          <a href="/buku">Koleksi Buku</a>
          <a href="/dashboard">Dashboard</a>
          <a href="/wishlist">Wishlist</a>
        </div>

        <a 
          href="/auth"
          className="px-4 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700"
        >
          Masuk
        </a>
      </div>
    </nav>
  );
}
