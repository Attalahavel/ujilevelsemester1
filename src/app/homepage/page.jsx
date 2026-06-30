"use client"

import React, { useState, useEffect } from 'react';
import { BookOpen, Search, TrendingUp, Users, Clock, Star, ArrowRight, Calendar, Award, Bell, Menu, X, User, LogOut, Home, BarChart3, History, Heart, Filter, BookMarked, Share2, Loader, RefreshCw, AlertCircle } from 'lucide-react';
import Link from "next/link";
import { useRouter } from 'next/navigation';

export default function LibraryHomepage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [usingFallback, setUsingFallback] = useState(false);

  const fallbackBooks = [
    {
      id: 1,
      judul: 'Laskar Pelangi',
      penulis: 'Andrea Hirata',
      kategori: 'Fiksi',
      penerbit: 'Bentang Pustaka',
      tahun: 2005,
      isbn: '978-979-3062-79-2',
      jumlah_halaman: 529,
      stok: 5,
      tersedia: 3,
      lokasi: 'Rak A1 - Lantai 1',
      deskripsi: 'Novel inspiratif tentang perjuangan pendidikan di Belitung',
      bahasa: 'Indonesia',
      rating: 4.7,
      created_at: '2024-01-15'
    },
    {
      id: 2,
      judul: 'Bumi Manusia',
      penulis: 'Pramoedya Ananta Toer',
      kategori: 'Sejarah',
      penerbit: 'Hasta Mitra',
      tahun: 1980,
      isbn: '978-979-461-228-4',
      jumlah_halaman: 535,
      stok: 4,
      tersedia: 2,
      lokasi: 'Rak B3 - Lantai 2',
      deskripsi: 'Roman sejarah yang menggambarkan masa penjajahan Belanda',
      bahasa: 'Indonesia',
      rating: 4.8,
      created_at: '2024-01-14'
    }
  ];

  const fetchBooks = async (retryCount = 0) => {
    try {
      setLoading(true);
      setError('');
      
      console.log('Fetching books from API...');
      const response = await fetch('/api/books?status=available');
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }
      
      console.log('Books fetched successfully:', data.length);
      setBooks(data);
      setUsingFallback(false);
    } catch (error) {
      console.error('Error fetching books:', error);
      
      if (retryCount < 2) {
        console.log(`Retrying fetch... (${retryCount + 1}/2)`);
        setTimeout(() => fetchBooks(retryCount + 1), 1000);
        return;
      }
      
      setError('Gagal memuat data buku dari server. Menampilkan data demo.');
      setBooks(fallbackBooks);
      setUsingFallback(true);
    } finally {
      setLoading(false);
    }
  };

  const testDatabase = async () => {
    try {
      const response = await fetch('/api/test');
      const data = await response.json();
      console.log('Database test:', data);
      return data.status === 'success';
    } catch (error) {
      console.error('Database test failed:', error);
      return false;
    }
  };

  useEffect(() => {
    const initializeData = async () => {
      const dbConnected = await testDatabase();
      if (!dbConnected) {
        console.log('Database not connected, using fallback data');
        setBooks(fallbackBooks);
        setUsingFallback(true);
        setLoading(false);
        return;
      }
      await fetchBooks();
    };

    initializeData();
  }, []);

  const mappedBooks = books.map(book => ({
    id: book.id,
    title: book.judul,
    author: book.penulis,
    category: book.kategori || 'Umum',
    cover: getBookCover(book.kategori),
    rating: parseFloat(book.rating) || 4.5,
    borrowed: book.total_dipinjam || Math.floor(Math.random() * 50) + 20,
    available: book.tersedia,
    totalCopies: book.stok,
    isbn: book.isbn || '-',
    publisher: book.penerbit || '-',
    year: book.tahun || '-',
    pages: book.jumlah_halaman || '-',
    description: book.deskripsi || 'Deskripsi tidak tersedia.',
    language: book.bahasa || 'Indonesia',
    location: book.lokasi || 'Rak Umum', // PERBAIKAN: ganti 'lokati' dengan 'lokasi'
    dateAdded: book.created_at ? new Date(book.created_at).toISOString().split('T')[0] : '2024-01-01'
  }));

  function getBookCover(category) {
    const covers = {
      'Fiksi': '📚',
      'Sejarah': '📖',
      'Inspirasi': '📕',
      'Roman': '📘',
      'Sains': '🔬',
      'Teknologi': '💻',
      'Biografi': '👤',
      'Pendidikan': '🎓'
    };
    return covers[category] || '📚';
  }

  const popularBooks = mappedBooks.slice(0, 6);
  const newBooks = [...mappedBooks]
    .sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded))
    .slice(0, 4);

  const allBooks = [...popularBooks, ...newBooks];

  const categories = ['Semua', 'Fiksi', 'Sejarah', 'Inspirasi', 'Roman', 'Sains', 'Teknologi'];

  const stats = [
    { icon: BookOpen, label: 'Total Buku', value: books.length.toString(), color: 'bg-blue-500' },
    { icon: Users, label: 'Anggota Aktif', value: '342', color: 'bg-green-500' },
    { icon: TrendingUp, label: 'Peminjaman', value: '856', color: 'bg-purple-500' },
    { icon: Clock, label: 'Buku Tersedia', value: books.filter(b => b.tersedia > 0).length.toString(), color: 'bg-orange-500' }
  ];

  const filteredBooks = allBooks.filter(book => {
    const matchCategory = selectedCategory === 'Semua' || book.category === selectedCategory;
    const matchSearch = searchQuery === '' || 
      book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  const handleBookClick = (book) => {
    setSelectedBook(book);
    setShowDetailModal(true);
  };

  const handleBorrowBook = (book) => {
    if (book.available > 0) {
      alert(`Anda akan meminjam buku "${book.title}". Silakan konfirmasi di menu Riwayat.`);
      setShowDetailModal(false);
    }
  };

  const handleSearch = () => {
    console.log('Searching for:', searchQuery);
  };

  const handleLogout = () => {
    router.push('/');
  };

  const handleRetry = () => {
    fetchBooks();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="bg-gradient-to-br from-blue-600 to-purple-600 p-2 rounded-lg">
                <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-bold text-gray-800">STARPUS</h1>
                <p className="text-xs text-gray-500 hidden sm:block">Digital Library</p>
              </div>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center gap-6">
              <Link href="/homepage" className="flex items-center gap-2 text-blue-600 font-medium hover:text-blue-700">
                <Home className="w-4 h-4" />
                Beranda
              </Link>
              <Link href="/statistik" className="flex items-center gap-2 text-gray-600 hover:text-gray-800">
                <BarChart3 className="w-4 h-4" />
                Statistik
              </Link>
              <Link href="/riwayat" className="flex items-center gap-2 text-gray-600 hover:text-gray-800">
                <History className="w-4 h-4" />
                Riwayat
              </Link>
              <Link href="/wishlist" className="flex items-center gap-2 text-gray-600 hover:text-gray-800">
                <Heart className="w-4 h-4" />
                Wishlist
              </Link>
            </div>

            {/* User Menu */}
            <div className="hidden md:flex items-center gap-4">
              <button className="relative p-2 text-gray-600 hover:text-gray-800">
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              <div className="flex items-center gap-3 pl-4 border-l">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white font-bold">
                  A
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-800">Ahmad Fauzi</p>
                  <p className="text-xs text-gray-500">XII IPA 1</p>
                </div>
                <button 
                  onClick={handleLogout}
                  className="p-2 text-gray-600 hover:text-gray-800 transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Mobile Menu Button */}
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 text-gray-600"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Menu */}
          {isMobileMenuOpen && (
            <div className="md:hidden py-4 border-t">
              <div className="space-y-3">
                <Link href="/homepage" className="flex items-center gap-2 px-4 py-2 text-blue-600 bg-blue-50 rounded-lg">
                  <Home className="w-4 h-4" />
                  Beranda
                </Link>
                <Link href="/statistik" className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg">
                  <BarChart3 className="w-4 h-4" />
                  Statistik
                </Link>
                <Link href="/riwayat" className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg">
                  <History className="w-4 h-4" />
                  Riwayat
                </Link>
                <Link href="/wishlist" className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg">
                  <Heart className="w-4 h-4" />
                  Wishlist
                </Link>
                <button 
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg w-full text-left"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-500 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
              Selamat Datang di STARPUS
            </h1>
            <p className="text-lg sm:text-xl text-blue-100 mb-8">
              Jelajahi dunia pengetahuan dengan ribuan koleksi buku digital berkualitas
            </p>
            
            {/* Search Bar */}
            <div className="relative max-w-2xl mx-auto">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Cari judul buku, penulis, atau kategori..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                className="w-full pl-12 pr-24 py-4 rounded-full text-gray-800 focus:outline-none focus:ring-4 focus:ring-white/30 shadow-lg text-base"
              />
              <button 
                onClick={handleSearch}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-blue-600 text-white px-6 py-2 rounded-full hover:bg-blue-700 transition-colors font-medium"
              >
                Cari Buku
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, index) => (
            <div key={index} className="bg-white rounded-xl shadow-lg p-6 transform hover:scale-105 transition-transform">
              <div className="flex items-center gap-4">
                <div className={`${stat.color} p-3 rounded-xl`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">{stat.label}</p>
                  <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Error Message dengan Retry Button */}
        {error && (
          <div className="mb-6 bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded-lg flex items-center justify-between">
            <div className="flex items-center">
              <AlertCircle className="w-5 h-5 mr-2" />
              <span>{error}</span>
            </div>
            <button 
              onClick={handleRetry}
              className="flex items-center gap-2 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Coba Lagi
            </button>
          </div>
        )}

        {/* Demo Mode Indicator */}
        {usingFallback && (
          <div className="mb-6 bg-blue-50 border border-blue-200 text-blue-800 px-4 py-3 rounded-lg">
            <strong>Mode Demo:</strong> Sedang menggunakan data contoh. Pastikan database terhubung untuk data real-time.
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-12">
            <Loader className="w-8 h-8 text-blue-600 animate-spin" />
            <span className="ml-2 text-gray-600">Memuat data buku...</span>
          </div>
        )}

        {/* Quick Categories */}
        {!loading && (
          <>
            <div className="mb-12">
              <h3 className="text-2xl font-bold text-gray-800 mb-6">Jelajahi Kategori</h3>
              <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide">
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-6 py-3 rounded-full font-medium whitespace-nowrap transition-all ${
                      selectedCategory === category
                        ? 'bg-blue-600 text-white shadow-lg'
                        : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            {/* Buku Terbaru Section */}
            {!searchQuery && newBooks.length > 0 && (
              <div className="mb-12">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <Star className="w-6 h-6 text-green-600" />
                      </div>
                      Buku Terbaru
                    </h3>
                    <p className="text-gray-600 mt-2">Koleksi buku yang baru saja ditambahkan ke perpustakaan</p>
                  </div>
                  <button className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium mt-4 sm:mt-0">
                    Lihat Semua
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {newBooks.map((book) => (
                    <div 
                      key={book.id} 
                      onClick={() => handleBookClick(book)}
                      className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all cursor-pointer group border border-gray-100"
                    >
                      <div className="bg-gradient-to-br from-blue-50 to-purple-50 h-40 flex items-center justify-center text-6xl group-hover:scale-105 transition-transform">
                        {book.cover}
                      </div>
                      <div className="p-4">
                        <span className="inline-block text-xs font-semibold text-purple-600 bg-purple-50 px-2 py-1 rounded mb-2">
                          {book.category}
                        </span>
                        <h4 className="font-bold text-gray-800 mb-2 line-clamp-2 leading-tight">{book.title}</h4>
                        <p className="text-sm text-gray-600 line-clamp-1 mb-3">{book.author}</p>
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(book.dateAdded).toLocaleDateString('id-ID')}
                          </span>
                          <span className="flex items-center gap-1">
                            <Star className="w-3 h-3 text-yellow-400 fill-current" />
                            {book.rating}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Buku Populer / Search Results Section */}
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8">
                <div>
                  <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
                    <div className="p-2 bg-red-100 rounded-lg">
                      <TrendingUp className="w-6 h-6 text-red-600" />
                    </div>
                    {searchQuery ? 'Hasil Pencarian' : 'Buku Populer'}
                  </h3>
                  <p className="text-gray-600 mt-2">
                    {searchQuery 
                      ? `Ditemukan ${filteredBooks.length} buku untuk "${searchQuery}"`
                      : 'Buku yang paling banyak diminati oleh pembaca'
                    }
                  </p>
                </div>
              </div>

              {/* Books Grid */}
              {filteredBooks.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredBooks.map((book) => (
                    <div 
                      key={book.id} 
                      onClick={() => handleBookClick(book)}
                      className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all cursor-pointer border border-gray-100"
                    >
                      <div className="flex gap-4 p-4">
                        <div className="bg-gradient-to-br from-purple-50 to-pink-50 w-20 h-28 flex-shrink-0 rounded-lg flex items-center justify-center text-4xl">
                          {book.cover}
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="inline-block text-xs font-semibold text-purple-600 bg-purple-50 px-2 py-1 rounded mb-2">
                            {book.category}
                          </span>
                          <h4 className="font-bold text-gray-800 mb-2 line-clamp-2 leading-tight">{book.title}</h4>
                          <p className="text-sm text-gray-600 mb-3 line-clamp-1">{book.author}</p>
                          
                          <div className="flex items-center gap-2 mb-3">
                            <div className="flex items-center gap-1">
                              <Star className="w-4 h-4 text-yellow-400 fill-current" />
                              <span className="text-sm font-semibold text-gray-700">{book.rating}</span>
                            </div>
                            <span className="text-xs text-gray-500">•</span>
                            <span className="text-xs text-gray-500">📖 {book.borrowed} dipinjam</span>
                          </div>

                          <div className="flex items-center justify-between">
                            <span className={`text-sm font-semibold ${book.available > 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {book.available > 0 ? `${book.available} tersedia` : 'Tidak tersedia'}
                            </span>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                handleBookClick(book);
                              }}
                              className="px-3 py-1 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                            >
                              Lihat Detail
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                !loading && (
                  <div className="text-center py-16">
                    <Search className="w-20 h-20 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-2xl font-semibold text-gray-800 mb-2">Buku tidak ditemukan</h3>
                    <p className="text-gray-600 max-w-md mx-auto">
                      Coba kata kunci lain atau jelajahi kategori yang berbeda untuk menemukan buku yang Anda cari.
                    </p>
                  </div>
                )
              )}
            </div>

            {/* CTA Section */}
            {!searchQuery && books.length > 0 && (
              <div className="mt-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white text-center">
                <Award className="w-16 h-16 mx-auto mb-4" />
                <h3 className="text-3xl font-bold mb-4">Mulai Petualangan Membaca Anda</h3>
                <p className="text-lg text-blue-100 mb-6 max-w-2xl mx-auto leading-relaxed">
                  Bergabunglah dengan komunitas pembaca kami dan temukan dunia pengetahuan yang tak terbatas. 
                  Dapatkan akses ke ribuan buku, berbagi review, dan tingkatkan wawasan Anda.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <button className="bg-white text-blue-600 px-8 py-3 rounded-full font-semibold hover:bg-blue-50 transition-colors shadow-lg">
                    Jelajahi Katalog Lengkap
                  </button>
                  <button className="border-2 border-white text-white px-8 py-3 rounded-full font-semibold hover:bg-white hover:text-blue-600 transition-colors">
                    Lihat Panduan Pengguna
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedBook && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between z-10">
              <h3 className="text-xl font-bold text-gray-800">Detail Buku</h3>
              <button 
                onClick={() => setShowDetailModal(false)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-6 h-6 text-gray-600" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6">
              <div className="flex flex-col lg:flex-row gap-8 mb-8">
                {/* Book Cover */}
                <div className="flex-shrink-0">
                  <div className="bg-gradient-to-br from-purple-100 to-pink-100 w-48 h-64 rounded-xl flex items-center justify-center text-8xl shadow-lg">
                    {selectedBook.cover}
                  </div>
                </div>

                {/* Book Info */}
                <div className="flex-1 min-w-0">
                  <span className="inline-block text-sm font-semibold text-purple-600 bg-purple-50 px-3 py-1 rounded-full mb-4">
                    {selectedBook.category}
                  </span>
                  
                  <h2 className="text-3xl font-bold text-gray-800 mb-2">{selectedBook.title}</h2>
                  <p className="text-lg text-gray-600 mb-6">oleh {selectedBook.author}</p>

                  {selectedBook.rating && (
                    <div className="flex items-center gap-3 mb-6">
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star 
                            key={star}
                            className={`w-6 h-6 ${star <= Math.floor(selectedBook.rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                          />
                        ))}
                      </div>
                      <span className="text-xl font-bold text-gray-800">{selectedBook.rating}</span>
                      <span className="text-gray-500">({selectedBook.borrowed} peminjaman)</span>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4 mb-8">
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600 mb-1">Status Ketersediaan</p>
                      <p className={`text-lg font-bold ${selectedBook.available > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {selectedBook.available > 0 ? `${selectedBook.available} dari ${selectedBook.totalCopies} tersedia` : 'Sedang Dipinjam Semua'}
                      </p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600 mb-1">Lokasi</p>
                      <p className="text-lg font-bold text-gray-800">{selectedBook.location}</p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row gap-4">
                    <button 
                      onClick={() => handleBorrowBook(selectedBook)}
                      disabled={selectedBook.available === 0}
                      className={`flex-1 flex items-center justify-center gap-3 px-6 py-4 rounded-xl font-semibold transition-all ${
                        selectedBook.available > 0
                          ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg hover:shadow-xl'
                          : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      }`}
                    >
                      <BookMarked className="w-5 h-5" />
                      {selectedBook.available > 0 ? 'Pinjam Buku Sekarang' : 'Tidak Tersedia'}
                    </button>
                    <button className="flex items-center justify-center gap-3 px-6 py-4 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-colors">
                      <Heart className="w-5 h-5" />
                      Tambah ke Wishlist
                    </button>
                  </div>
                </div>
              </div>

              {/* Detailed Information */}
              <div className="border-t pt-8 space-y-8">
                {/* Description */}
                <div>
                  <h4 className="text-xl font-bold text-gray-800 mb-4">Deskripsi Buku</h4>
                  <p className="text-gray-700 leading-relaxed text-lg">{selectedBook.description}</p>
                </div>

                {/* Book Details */}
                <div>
                  <h4 className="text-xl font-bold text-gray-800 mb-4">Informasi Detail</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                      <BookOpen className="w-5 h-5 text-gray-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-600">ISBN</p>
                        <p className="font-semibold text-gray-800">{selectedBook.isbn}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                      <User className="w-5 h-5 text-gray-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-600">Penerbit</p>
                        <p className="font-semibold text-gray-800">{selectedBook.publisher}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                      <Calendar className="w-5 h-5 text-gray-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-600">Tahun Terbit</p>
                        <p className="font-semibold text-gray-800">{selectedBook.year}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                      <BookOpen className="w-5 h-5 text-gray-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-600">Jumlah Halaman</p>
                        <p className="font-semibold text-gray-800">{selectedBook.pages} halaman</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                      <BookOpen className="w-5 h-5 text-gray-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-600">Bahasa</p>
                        <p className="font-semibold text-gray-800">{selectedBook.language}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                      <TrendingUp className="w-5 h-5 text-gray-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-600">Total Peminjaman</p>
                        <p className="font-semibold text-gray-800">{selectedBook.borrowed} kali</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Borrowing Rules */}
                <div className="bg-blue-50 border-l-4 border-blue-600 p-6 rounded-lg">
                  <h4 className="text-lg font-bold text-gray-800 mb-3">📋 Ketentuan Peminjaman</h4>
                  <ul className="text-gray-700 space-y-2">
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 mt-1">•</span>
                      Durasi peminjaman maksimal 7 hari
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 mt-1">•</span>
                      Dapat diperpanjang 1x dengan ketentuan tidak ada antrian
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 mt-1">•</span>
                      Denda keterlambatan Rp 1.000/hari
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 mt-1">•</span>
                      Maksimal meminjam 3 buku sekaligus
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-gray-800 text-white mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h4 className="font-bold text-xl mb-4 flex items-center gap-2">
                <BookOpen className="w-6 h-6" />
                STARPUS
              </h4>
              <p className="text-gray-400 text-sm leading-relaxed">
                Platform perpustakaan digital modern untuk mendukung pembelajaran dan pengembangan literasi di era digital.
              </p>
            </div>
            <div>
              <h4 className="font-bold text-lg mb-4">Menu Utama</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link href="/homepage" className="hover:text-white transition-colors">Beranda</Link></li>
                <li><Link href="/katalog" className="hover:text-white transition-colors">Katalog Buku</Link></li>
                <li><Link href="/statistik" className="hover:text-white transition-colors">Statistik</Link></li>
                <li><Link href="/tentang" className="hover:text-white transition-colors">Tentang Kami</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-lg mb-4">Layanan</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link href="/bantuan" className="hover:text-white transition-colors">Pusat Bantuan</Link></li>
                <li><Link href="/panduan" className="hover:text-white transition-colors">Panduan Pengguna</Link></li>
                <li><Link href="/syarat" className="hover:text-white transition-colors">Syarat & Ketentuan</Link></li>
                <li><Link href="/privasi" className="hover:text-white transition-colors">Kebijakan Privasi</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-lg mb-4">Kontak</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li className="flex items-center gap-2">
                  <span>📧</span>
                  perpus@starpus.sch.id
                </li>
                <li className="flex items-center gap-2">
                  <span>📞</span>
                  (021) 1234-5678
                </li>
                <li className="flex items-center gap-2">
                  <span>📍</span>
                  Jl. Pendidikan No. 1, Jakarta
                </li>
                <li className="flex items-center gap-2">
                  <span>🕒</span>
                  Senin - Jumat: 08:00 - 16:00
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-700 mt-8 pt-8 text-center">
            <p className="text-gray-400 text-sm">
              &copy; 2024 STARPUS - Digital Library. All rights reserved. | 
              Dibangun dengan ❤️ untuk pendidikan Indonesia
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}