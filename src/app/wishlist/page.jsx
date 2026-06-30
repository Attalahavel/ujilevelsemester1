"use client"

import React, { useState, useEffect } from 'react';
import { Heart, Star, Share2, Trash2, Loader, ChevronRight, Search, Filter, SortAsc, Eye, Plus } from 'lucide-react';

export default function WishlistPage() {
  const [wishlist, setWishlist] = useState([]);
  const [filteredWishlist, setFilteredWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('rating');
  const [selectedBook, setSelectedBook] = useState(null); // For modal

  const API_BASE_URL = 'https://api.yourlib.com/v1';
  const API_TOKEN = 'your_auth_token_here';

  const fetchWishlist = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/user/wishlist`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${API_TOKEN}`,
          'Content-Type': 'application/json'
        }
      });
      if (!response.ok) throw new Error('Failed to fetch wishlist');
      const data = await response.json();
      setWishlist(data.books || data);
      setFilteredWishlist(data.books || data);
    } catch (error) {
      console.error('Error fetching wishlist:', error);
      const mockData = [
        { id: 1, title: 'Atomic Habits', author: 'James Clear', rating: 4.8, cover: 'https://images.unsplash.com/photo-1589998059171-988d887df646?w=400', category: 'Self-Help', addedDate: '2023-10-01' },
        { id: 2, title: 'Sapiens', author: 'Yuval Noah Harari', rating: 4.6, cover: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400', category: 'History', addedDate: '2023-09-15' },
        { id: 3, title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman', rating: 4.7, cover: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400', category: 'Psychology', addedDate: '2023-08-20' },
        { id: 4, title: 'The Lean Startup', author: 'Eric Ries', rating: 4.5, cover: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400', category: 'Business', addedDate: '2023-07-10' }
      ];
      setWishlist(mockData);
      setFilteredWishlist(mockData);
    } finally {
      setLoading(false);
    }
  };

  const removeFromWishlist = async (bookId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/user/wishlist/${bookId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${API_TOKEN}`,
          'Content-Type': 'application/json'
        }
      });
      if (!response.ok) throw new Error('Failed to remove from wishlist');
      fetchWishlist();
      alert('Berhasil dihapus dari wishlist!');
    } catch (error) {
      setWishlist(wishlist.filter(book => book.id !== bookId));
      setFilteredWishlist(filteredWishlist.filter(book => book.id !== bookId));
      alert('Berhasil dihapus dari wishlist!');
    }
  };


  const openBookDetail = (book) => {
    setSelectedBook(book);
  };

  const closeModal = () => {
    setSelectedBook(null);
  };

  // Filter and sort logic
  useEffect(() => {
    let filtered = wishlist.filter(book =>
      (selectedCategory === 'All' || book.category === selectedCategory) &&
      (book.title.toLowerCase().includes(searchQuery.toLowerCase()) || book.author.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    if (sortBy === 'rating') {
      filtered.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'title') {
      filtered.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === 'date') {
      filtered.sort((a, b) => new Date(b.addedDate) - new Date(a.addedDate));
    }

    setFilteredWishlist(filtered);
  }, [wishlist, searchQuery, selectedCategory, sortBy]);

  useEffect(() => {
    fetchWishlist();
  }, []);

  const categories = ['All', ...new Set(wishlist.map(book => book.category))];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-12 h-12 text-indigo-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600 font-medium">Memuat wishlist...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Wishlist Saya</h1>
              <p className="text-gray-600 mt-2">Koleksi buku favorit Anda. ({filteredWishlist.length} buku)</p>
            </div>
            <button className="text-indigo-600 hover:text-indigo-700 font-medium text-sm flex items-center gap-1">
              Lihat Semua <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Filters and Search */}
      <div className="max-w-7xl mx-auto px-6 py-4 bg-white border-b border-gray-200">
        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Cari berdasarkan judul atau penulis..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-2 bg-gray-100 border-0 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-2 bg-gray-100 border-0 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-2 bg-gray-100 border-0 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              <option value="rating">Sort: Rating</option>
              <option value="title">Sort: Judul</option>
              <option value="date">Sort: Tanggal</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto p-6">
        {filteredWishlist.length === 0 ? (
          <div className="text-center py-12">
            <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4 animate-pulse" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Wishlist Kosong</h3>
            <p className="text-gray-600">Tambahkan buku ke wishlist Anda untuk melihatnya di sini. Jelajahi koleksi kami!</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredWishlist.map((book) => (
              <div key={book.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-xl transition-all duration-300 group">
                <div className="aspect-[3/4] overflow-hidden relative">
                  <img 
                    src={book.cover}
                    alt={book.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <button 
                      onClick={() => openBookDetail(book)}
                      className="bg-white text-indigo-600 px-4 py-2 rounded-lg font-semibold text-sm hover:bg-indigo-50 transition"
                    >
                      <Eye className="w-4 h-4 inline mr-1" /> Lihat Detail
                    </button>
                  </div>
                </div>
                <div className="p-4">
                  <span className="inline-block px-2 py-1 bg-indigo-50 text-indigo-600 text-xs font-semibold rounded mb-2">
                    {book.category}
                  </span>
                  <h3 className="font-bold text-gray-900 mb-1 line-clamp-2">{book.title}</h3>
                  <p className="text-sm text-gray-600 mb-2">{book.author}</p>
                  <div className="flex items-center gap-1 mb-3">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-semibold text-gray-900">{book.rating}</span>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => removeFromWishlist(book.id)}
                      className="p-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <button className="p-2 hover:bg-gray-100 rounded-lg transition">
                      <Share2 className="w-4 h-4 text-gray-600" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Modal for Book Detail */}
      {selectedBook && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <img src={selectedBook.cover} alt={selectedBook.title} className="w-full h-64 object-cover rounded-lg mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">{selectedBook.title}</h3>
            <p className="text-gray-600 mb-2">Penulis: {selectedBook.author}</p>
            <p className="text-gray-600 mb-2">Kategori: {selectedBook.category}</p>
            <p className="text-gray-600 mb-4">Rating: {selectedBook.rating} ⭐</p>
            <div className="flex gap-2">
              <button onClick={closeModal} className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition">
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
