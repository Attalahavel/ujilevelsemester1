"use client" 

import React, { useState, useEffect } from 'react';
import { 
  BookOpen, Search, Bell, User, Menu, X, Home, Book, 
  Calendar, Clock, TrendingUp, Award, Settings, LogOut,
  ChevronRight, Star, Download, Heart, Share2, Eye, Loader,
  ArrowRight, Bookmark, Users, Library
} from 'lucide-react';
import RiwayatPeminjaman from '../components/RiwayatPeminjaman';
import ProfilePage from '../components/ProfilePage';
import { UserIdManager } from '../utils/userIdManager';

// Konfigurasi API - gunakan relative URL untuk menghindari CORS
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

export default function LibraryDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState(null);
  const [stats, setStats] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [allBooks, setAllBooks] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Fetch User Data dari API
  const fetchUserData = async () => {
    try {
      // Ambil user ID yang login dari localStorage
      const authToken = localStorage.getItem('auth_token');
      const loggedInUserId = localStorage.getItem('logged_in_user_id');
      const loggedInUserData = localStorage.getItem('logged_in_user_data');
      
      let userData = null;
      let userId = null;
      
      // Coba ambil data user yang login
      if (loggedInUserData) {
        try {
          userData = JSON.parse(loggedInUserData);
          userId = userData.id;
        } catch (e) {
          console.log('Error parsing user data:', e);
        }
      }
      
      // Fallback ke UserIdManager jika tidak ada data login
      if (!userData) {
        userId = UserIdManager.getUserId();
        userData = {
          id: userId,
          name: 'Guest User',
          email: 'guest@example.com',
          memberType: 'Basic'
        };
      }
      
      // Ambil statistik dari API borrowing
      let borrowedCount = 0;
      let completedCount = 0;
      
      try {
        const borrowingResponse = await fetch(`${API_BASE_URL}/borrowing?userId=${userId}`);
        if (borrowingResponse.ok) {
          const borrowingData = await borrowingResponse.json();
          const borrowings = Array.isArray(borrowingData) ? borrowingData : (borrowingData.borrowings || []);
          
          borrowedCount = borrowings.filter(b => b.status === 'borrowed').length;
          completedCount = borrowings.filter(b => b.status === 'returned').length;
        }
      } catch (error) {
        console.error('Error fetching borrowing stats:', error);
      }

      const user = {
        id: userId,
        name: userData.name,
        email: userData.email,
        memberType: userData.memberType || 'Basic',
        avatar: userData.name?.charAt(0)?.toUpperCase() || 'U',
        joinDate: userData.joinDate || '2024-01-15',
        borrowedCount: borrowedCount,
        completedCount: completedCount
      };
      
      setUserData(user);
      setStats([
        { 
          label: 'Total Peminjaman', 
          value: user.borrowedCount.toString(), 
          icon: <BookOpen className="w-6 h-6" />, 
          color: 'bg-blue-500' 
        },
        { 
          label: 'Buku Dipinjam', 
          value: user.borrowedCount.toString(), 
          icon: <Award className="w-6 h-6" />, 
          color: 'bg-purple-500' 
        },
        { 
          label: 'Hari Tersisa', 
          value: '7', 
          icon: <Clock className="w-6 h-6" />, 
          color: 'bg-orange-500' 
        }
      ]);
    } catch (error) {
      console.error('Error fetching user data:', error);
      // Fallback data
      const fallbackUserId = UserIdManager.getUserId();
      setUserData({
        id: fallbackUserId,
        name: 'Guest User',
        email: 'guest@example.com',
        avatar: 'G'
      });
    }
  };

  // Fetch Recent Activity dari API
  const fetchRecentActivity = async () => {
    try {
      const userId = userData?.id || UserIdManager.getUserId();
      const response = await fetch(`${API_BASE_URL}/user/activity?userId=${userId}`);
      
      if (!response.ok) throw new Error('Gagal mengambil data aktivitas');
      
      const activities = await response.json();
      
      const formattedActivities = activities.map(activity => ({
        id: activity.id,
        action: activity.action,
        book: activity.book,
        time: activity.time,
        type: activity.action.toLowerCase()
      }));
      
      setRecentActivity(formattedActivities);
    } catch (error) {
      console.error('Error fetching activity:', error);
      // Fallback data
      setRecentActivity([
        { id: 1, action: 'Meminjam', book: 'Clean Code', time: '2 jam yang lalu', type: 'borrow' },
        { id: 2, action: 'Menyelesaikan', book: 'JavaScript: The Good Parts', time: '1 hari yang lalu', type: 'complete' }
      ]);
    }
  };

  // Fetch All Books dari API
  const fetchAllBooks = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/books`);
      
      if (!response.ok) throw new Error('Gagal mengambil data buku');
      
      const data = await response.json();
      const books = Array.isArray(data) ? data : (data.books || []);
      
      // Map database fields to expected format
      const mappedBooks = books.map(book => ({
        id: book.id,
        title: book.judul || book.title,
        author: book.penulis || book.author,
        category: book.kategori_nama || book.category || 'Umum',
        cover: book.cover || book.cover_image || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400',
        rating: 4.5, // Default rating
        stock: book.stok || book.stock,
        available: book.tersedia || book.available_stock,
        publisher: book.penerbit || book.publisher,
        year: book.tahun || book.publication_year,
        description: book.deskripsi || book.description,
        pages: book.jumlah_halaman || book.pages || 200
      }));

      // Validate and filter books with required properties
      const validBooks = mappedBooks.filter(book => 
        book && 
        book.id && 
        book.title && 
        book.author && 
        typeof book.title === 'string' && 
        typeof book.author === 'string'
      );
      
      setAllBooks(validBooks);
      
      // Set recommended books (ambil 6 buku pertama sebagai contoh)  
      setRecommended(validBooks.slice(0, 6));
    } catch (error) {
      console.error('Error fetching books:', error);
      // Fallback data
      const fallbackBooks = [
        { 
          id: 1, 
          title: 'Clean Code', 
          author: 'Robert Martin', 
          cover: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400', 
          rating: 4.8, 
          category: 'Programming' 
        },
        { 
          id: 2, 
          title: 'The Pragmatic Programmer', 
          author: 'Hunt & Thomas', 
          cover: 'https://images.unsplash.com/photo-1589998059171-988d887df646?w=400', 
          rating: 4.7, 
          category: 'Programming' 
        },
        { 
          id: 3, 
          title: 'JavaScript: The Good Parts', 
          author: 'Douglas Crockford', 
          cover: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400', 
          rating: 4.6, 
          category: 'Programming' 
        }
      ];
      setAllBooks(fallbackBooks);
      setRecommended(fallbackBooks);
    }
  };

  // Borrow Book
  const borrowBook = async (bookId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/borrow`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          userId: userData?.id || UserIdManager.getUserId(), 
          bookId: bookId 
        })
      });

      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Gagal meminjam buku');
      }

      console.log('Buku berhasil dipinjam!');
      alert(result.message || 'Buku berhasil dipinjam!');
      
      // Refresh data
      fetchAllBooks();
      fetchUserData();
    } catch (error) {
      console.error('Error borrowing book:', error);
      alert(error.message || 'Gagal meminjam buku');
    }
  };

  // Logout
  const handleLogout = async () => {
    try {
      // Clear semua data user dan reset ID
      localStorage.removeItem('auth_token');
      localStorage.removeItem('logged_in_user_id');
      localStorage.removeItem('logged_in_user_data');
      UserIdManager.resetUserId();
      
      alert('Logout berhasil!');
      window.location.href = '/login';
    } catch (error) {
      console.error('Error logging out:', error);
      // Reset ID meski ada error
      localStorage.removeItem('auth_token');
      localStorage.removeItem('logged_in_user_id');
      localStorage.removeItem('logged_in_user_data');
      UserIdManager.resetUserId();
      alert('Logout berhasil!');
    }
  };

  // Filter books berdasarkan kategori dan search
  const filteredBooks = allBooks.filter(book => {
    if (!book || !book.title || !book.author) return false;
    
    const matchesCategory = selectedCategory === 'All' || book.category === selectedCategory;
    const searchTerm = searchQuery ? searchQuery.toLowerCase() : '';
    const matchesSearch = !searchTerm || 
                         book.title.toLowerCase().includes(searchTerm) ||
                         book.author.toLowerCase().includes(searchTerm);
    return matchesCategory && matchesSearch;
  });

  // Get unique categories
  const categories = ['All', ...new Set(allBooks.filter(book => book && book.category).map(book => book.category))];

  // Load initial data
  useEffect(() => {
    const loadData = async () => {
      await fetchUserData();
      await Promise.all([
        fetchAllBooks(),
        fetchRecentActivity()
      ]);
      setLoading(false);
    };
    
    loadData();
  }, []);

  // Filter books when category or search changes
  useEffect(() => {
    // Logic sudah ada di filteredBooks
  }, [selectedCategory, searchQuery, activeMenu]);

  // Refresh data ketika user data berubah
  useEffect(() => {
    if (userData) {
      fetchRecentActivity();
    }
  }, [userData]);

  const menuItems = [
    { icon: <Home className="w-5 h-5" />, label: 'Dashboard', key: 'dashboard' },
    { icon: <Book className="w-5 h-5" />, label: 'Koleksi Saya', key: 'collection' },
    { icon: <Library className="w-5 h-5" />, label: 'Jelajah Buku', key: 'explore' },
    { icon: <Heart className="w-5 h-5" />, label: 'Wishlist', key: 'wishlist' },
    { icon: <Calendar className="w-5 h-5" />, label: 'Riwayat', key: 'history' },
    { icon: <TrendingUp className="w-5 h-5" />, label: 'Statistik', key: 'stats' },
    { icon: <User className="w-5 h-5" />, label: 'Profile', key: 'profile' }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-12 h-12 text-indigo-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600 font-medium">Memuat dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className={`bg-white shadow-lg transition-all duration-300 ${sidebarOpen ? 'w-64' : 'w-20'} flex flex-col`}>
        {/* Logo */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            {sidebarOpen && (
              <div>
                <h1 className="font-bold text-gray-900">Perpustakaan</h1>
                <p className="text-sm text-gray-600">Digital Library</p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {menuItems.map((item) => (
              <li key={item.key}>
                <button
                  onClick={() => setActiveMenu(item.key)}
                  className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg transition ${
                    activeMenu === item.key
                      ? 'bg-indigo-50 text-indigo-600 border-r-2 border-indigo-600'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  {item.icon}
                  {sidebarOpen && <span className="font-medium">{item.label}</span>}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* User Profile */}
        <div className="p-4 border-t border-gray-200">
          <button 
            onClick={() => setActiveMenu('profile')}
            className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition"
          >
            <div className="w-10 h-10 bg-indigo-600 text-white rounded-full flex items-center justify-center font-semibold">
              {userData?.avatar || 'AF'}
            </div>
            {sidebarOpen && (
              <div className="flex-1 text-left">
                <p className="font-semibold text-gray-900">{userData?.name}</p>
                <p className="text-sm text-gray-600">{userData?.memberType}</p>
              </div>
            )}
          </button>
          
          {sidebarOpen && (
            <div className="mt-3 flex gap-2">
              <button 
                onClick={() => setActiveMenu('profile')}
                className="flex-1 px-3 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
              >
                <Settings className="w-4 h-4 inline mr-1" />
                Profile
              </button>
              <button 
                onClick={handleLogout}
                className="px-3 py-2 text-sm bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 rounded-lg hover:bg-gray-100 transition"
              >
                <Menu className="w-5 h-5" />
              </button>
              
              <h2 className="text-xl font-semibold text-gray-900 capitalize">
                {activeMenu === 'dashboard' && 'Dashboard'}
                {activeMenu === 'collection' && 'Koleksi Saya'}
                {activeMenu === 'explore' && 'Jelajah Buku'}
                {activeMenu === 'wishlist' && 'Wishlist'}
                {activeMenu === 'history' && 'Riwayat Peminjaman'}
                {activeMenu === 'stats' && 'Statistik'}
                {activeMenu === 'profile' && 'Profile Saya'}
              </h2>
            </div>

            <div className="flex items-center gap-4">
              {/* Search Bar */}
              {(activeMenu === 'explore' || activeMenu === 'collection') && (
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Cari buku..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
              )}

              {/* Notifications */}
              <button className="p-2 rounded-lg hover:bg-gray-100 transition relative">
                <Bell className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
              </button>

              {/* User Menu */}
              <button 
                onClick={() => setActiveMenu('profile')}
                className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 transition"
              >
                <div className="w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                  {userData?.avatar || 'AF'}
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-6 overflow-y-auto">
          {activeMenu === 'dashboard' && (
            <div className="space-y-8">
              {/* Welcome Banner */}
              <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-8 text-white">
                <h2 className="text-3xl font-bold mb-2">Selamat Datang Kembali, {userData?.name?.split(' ')[0]}! 👋</h2>
                <p className="text-indigo-100">
                  Jelajahi koleksi buku terbaru kami dan temukan buku favorit Anda!
                </p>
              </div>

              {/* Stats Cards */}
              <div className="grid md:grid-cols-3 gap-6">
                {stats.map((stat, index) => (
                  <div key={index} className="bg-white p-6 rounded-xl border border-gray-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
                        <p className="text-gray-600 text-sm">{stat.label}</p>
                      </div>
                      <div className={`p-3 rounded-lg ${stat.color}`}>
                        <div className="text-white">{stat.icon}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Recent Activity */}
              <div className="bg-white rounded-xl border border-gray-200">
                <div className="p-6 border-b border-gray-200">
                  <h3 className="text-xl font-bold text-gray-900">Aktivitas Terbaru</h3>
                </div>
                <div className="p-6">
                  {recentActivity.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">Belum ada aktivitas</p>
                  ) : (
                    <div className="space-y-4">
                      {recentActivity.map((activity) => (
                        <div key={activity.id} className="flex items-start gap-3">
                          <div className={`p-2 rounded-full ${
                            activity.type === 'borrow' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'
                          }`}>
                            {activity.type === 'borrow' ? <BookOpen className="w-4 h-4" /> : <Award className="w-4 h-4" />}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{activity.action} "{activity.book}"</p>
                            <p className="text-sm text-gray-600">{activity.time}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {(activeMenu === 'explore' || activeMenu === 'collection') && (
            <div className="space-y-6">
              {/* Category Filter */}
              {activeMenu === 'explore' && (
                <div className="flex gap-2 overflow-x-auto">
                  {categories.map((category) => (
                    <button
                      key={category}
                      onClick={() => setSelectedCategory(category)}
                      className={`px-4 py-2 rounded-lg whitespace-nowrap transition ${
                        selectedCategory === category
                          ? 'bg-indigo-600 text-white'
                          : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              )}

              {/* Books Grid */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredBooks.map((book) => (
                  <div key={book.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition group">
                    <div className="aspect-[3/4] overflow-hidden relative">
                      <img 
                        src={book.cover}
                        alt={book.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition flex items-center justify-center opacity-0 group-hover:opacity-100">
                        <button 
                          onClick={() => borrowBook(book.id)}
                          className="bg-white text-indigo-600 px-4 py-2 rounded-lg font-semibold text-sm hover:bg-indigo-50 transition"
                        >
                          <BookOpen className="w-4 h-4 inline mr-1" /> Pinjam
                        </button>
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="font-bold text-gray-900 mb-1 line-clamp-2">{book.title}</h3>
                      <p className="text-sm text-gray-600 mb-2">{book.author}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                          <span className="text-sm font-medium text-gray-900">{book.rating}</span>
                        </div>
                        <span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-1 rounded">
                          {book.category}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Wishlist Menu */}
          {activeMenu === 'wishlist' && (
            <div className="space-y-8">
              {/* Wishlist Content */}
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Heart className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Wishlist</h3>
                <p className="text-gray-600 mb-6">Lihat dan kelola buku favorit Anda.</p>
                <button 
                  onClick={() => setActiveMenu('explore')}
                  className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition flex items-center gap-2 mx-auto"
                >
                  <ArrowRight className="w-4 h-4" />
                  Jelajah Buku
                </button>
              </div>

              {/* Riwayat Peminjaman */}
              <RiwayatPeminjaman />
            </div>
          )}

          {/* History Menu */}
          {activeMenu === 'history' && (
            <div className="space-y-8">
              <RiwayatPeminjaman />
            </div>
          )}

          {/* Profile Menu */}
          {activeMenu === 'profile' && (
            <ProfilePage 
              userData={userData} 
              onLogout={handleLogout}
            />
          )}

          {/* Other menu content placeholders */}
          {(activeMenu !== 'dashboard' && activeMenu !== 'explore' && activeMenu !== 'collection' && activeMenu !== 'wishlist' && activeMenu !== 'history' && activeMenu !== 'profile') && (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <BookOpen className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {activeMenu === 'stats' && 'Statistik'}
              </h3>
              <p className="text-gray-600 mb-6">
                {activeMenu === 'collection' && 'Kelola buku-buku yang sedang Anda pinjam.'}
                {activeMenu === 'stats' && 'Lihat statistik peminjaman dan aktivitas Anda.'}
              </p>
              <button 
                onClick={() => setActiveMenu('explore')}
                className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition flex items-center gap-2 mx-auto"
              >
                <ArrowRight className="w-4 h-4" />
                Jelajah Buku
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}