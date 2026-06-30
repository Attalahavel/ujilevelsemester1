'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import StatusPeminjaman from '../components/StatusPeminjaman';
import ProfileEditor from '../components/ProfileEditor';

export default function DashboardSiswa() {
  const [currentUser, setCurrentUser] = useState(null);
  const [books, setBooks] = useState([]);
  const [myBorrowings, setMyBorrowings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const router = useRouter();

  useEffect(() => {
    // Check authentication
    const token = localStorage.getItem('auth-token');
    const user = localStorage.getItem('user-data');
    
    if (!token || !user) {
      router.push('/login');
      return;
    }

    const userData = JSON.parse(user);
    
    // Ensure user has proper session with unique ID
    if (!userData.id || !userData.email) {
      // Redirect to login to get proper session
      localStorage.removeItem('auth-token');
      localStorage.removeItem('user-data');
      router.push('/login');
      return;
    }

    setCurrentUser(userData);
    loadDashboardData(userData.id);
  }, [router]);

  const loadDashboardData = async (userId) => {
    try {
      setLoading(true);
      
      // Load available books
      const booksResponse = await fetch('/api/books');
      if (booksResponse.ok) {
        const booksData = await booksResponse.json();
        setBooks(booksData);
      }

      // Load my borrowings
      const borrowingsResponse = await fetch(`/api/borrowing?userId=${userId}`);
      if (borrowingsResponse.ok) {
        const borrowingsData = await borrowingsResponse.json();
        setMyBorrowings(borrowingsData);
      }

    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBorrowRequest = async (bookId, bookTitle) => {
    try {
      const response = await fetch('/api/borrow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          bookId: bookId
        })
      });

      const result = await response.json();

      if (response.ok) {
        alert(`✅ ${result.message}\n\n📋 Status: ${result.status}\n📝 Langkah selanjutnya: ${result.nextStep}`);
        loadDashboardData(currentUser.id);
      } else {
        alert('❌ Error: ' + result.error);
      }
    } catch (error) {
      alert('❌ Error: ' + error.message);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'pending': { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Menunggu Persetujuan' },
      'approved': { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Disetujui - Siap Diambil' },
      'ready_pickup': { bg: 'bg-purple-100', text: 'text-purple-800', label: 'Siap Diambil di Perpus' },
      'borrowed': { bg: 'bg-green-100', text: 'text-green-800', label: 'Sedang Dipinjam' },
      'returned': { bg: 'bg-gray-100', text: 'text-gray-800', label: 'Dikembalikan' },
      'rejected': { bg: 'bg-red-100', text: 'text-red-800', label: 'Ditolak' }
    };

    const config = statusConfig[status] || statusConfig['pending'];
    return (
      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
  };

  const logout = () => {
    localStorage.removeItem('auth-token');
    localStorage.removeItem('user-data');
    document.cookie = 'auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    router.push('/login');
  };

  const filteredBooks = books.filter(book => {
    const matchesSearch = book.judul?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         book.penulis?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'Semua' || book.kategori_nama === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">📚 Dashboard Siswa</h1>
              <p className="text-gray-600">
                Selamat datang kembali, <span className="font-semibold text-gray-900">{currentUser?.name || currentUser?.email?.split('@')[0] || 'User'}</span>!
              </p>
              <p className="text-sm text-gray-500">{currentUser?.email}</p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => router.push('/riwayat')}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition duration-200"
              >
                📋 Riwayat Peminjaman
              </button>
              <button
                onClick={logout}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition duration-200"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-md">
                <div className="w-6 h-6 text-blue-600">📚</div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Buku</p>
                <p className="text-2xl font-semibold text-gray-900">{books.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-md">
                <div className="w-6 h-6 text-yellow-600">⏳</div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Menunggu Persetujuan</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {myBorrowings.filter(b => b.status === 'pending').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-md">
                <div className="w-6 h-6 text-green-600">📖</div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Sedang Dipinjam</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {myBorrowings.filter(b => b.status === 'borrowed').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <div className="p-2 bg-gray-100 rounded-md">
                <div className="w-6 h-6 text-gray-600">✅</div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Dikembalikan</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {myBorrowings.filter(b => b.status === 'returned').length}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* My Borrowings */}
          <div className="lg:col-span-1 space-y-6">
            <ProfileEditor 
              currentUser={currentUser} 
              onUpdate={setCurrentUser}
            />
            <StatusPeminjaman userId={currentUser?.id} />
          </div>

          {/* Available Books */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">📚 Koleksi Buku Tersedia</h3>
                
                {/* Search */}
                <div className="mt-4">
                  <input
                    type="text"
                    placeholder="Cari buku atau penulis..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
              
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredBooks.map((book) => (
                    <div key={book.id} className="border border-gray-200 rounded-lg p-4">
                      <div>
                        <h4 className="text-sm font-medium text-gray-900">{book.judul}</h4>
                        <p className="text-sm text-gray-500">by {book.penulis}</p>
                        <p className="text-sm text-gray-500">{book.penerbit} • {book.tahun}</p>
                        <div className="mt-2 flex items-center justify-between">
                          <span className="text-sm text-gray-600">
                            Tersedia: <span className="font-medium text-green-600">{book.tersedia}</span>
                          </span>
                          
                          {book.tersedia > 0 ? (
                            <button
                              onClick={() => handleBorrowRequest(book.id, book.judul)}
                              className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-3 py-1 rounded transition duration-200"
                            >
                              Ajukan Pinjam
                            </button>
                          ) : (
                            <span className="text-sm text-red-600">Tidak Tersedia</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                {filteredBooks.length === 0 && (
                  <p className="text-center text-gray-500">Tidak ada buku yang ditemukan</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
