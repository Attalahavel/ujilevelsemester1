"use client";

import React, { useState, useEffect } from 'react';
import { 
  Calendar, Clock, CheckCircle, XCircle, AlertCircle, 
  Book, User, ArrowRight, Filter, Search
} from 'lucide-react';
import { UserIdManager } from '../utils/userIdManager';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

export default function RiwayatPeminjaman() {
  const [riwayat, setRiwayat] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Status mapping dengan warna dan ikon
  const statusConfig = {
    'pending': { 
      bg: 'bg-yellow-100', 
      text: 'text-yellow-800', 
      icon: <Clock className="w-4 h-4" />, 
      label: 'Menunggu Approval' 
    },
    'approved': { 
      bg: 'bg-blue-100', 
      text: 'text-blue-800', 
      icon: <CheckCircle className="w-4 h-4" />, 
      label: 'Disetujui' 
    },
    'ready_pickup': { 
      bg: 'bg-purple-100', 
      text: 'text-purple-800', 
      icon: <AlertCircle className="w-4 h-4" />, 
      label: 'Siap Diambil' 
    },
    'borrowed': { 
      bg: 'bg-green-100', 
      text: 'text-green-800', 
      icon: <Book className="w-4 h-4" />, 
      label: 'Sedang Dipinjam' 
    },
    'returned': { 
      bg: 'bg-gray-100', 
      text: 'text-gray-800', 
      icon: <CheckCircle className="w-4 h-4" />, 
      label: 'Dikembalikan' 
    },
    'rejected': { 
      bg: 'bg-red-100', 
      text: 'text-red-800', 
      icon: <XCircle className="w-4 h-4" />, 
      label: 'Ditolak' 
    },
    'overdue': { 
      bg: 'bg-red-100', 
      text: 'text-red-800', 
      icon: <AlertCircle className="w-4 h-4" />, 
      label: 'Terlambat' 
    }
  };

  const fetchRiwayat = async () => {
    try {
      // Ambil user ID yang unik dari login data
      const loggedInUserData = localStorage.getItem('logged_in_user_data');
      let userId = UserIdManager.getUserId();
      
      if (loggedInUserData) {
        try {
          const userData = JSON.parse(loggedInUserData);
          userId = userData.id;
        } catch (e) {
          console.log('Error parsing user data:', e);
        }
      }

      console.log('Fetching borrowing history for user:', userId);
      
      const response = await fetch(`${API_BASE_URL}/borrowing?userId=${userId}`);
      
      if (!response.ok) throw new Error('Gagal mengambil data riwayat');
      
      const data = await response.json();
      console.log('API Response:', data);
      
      const borrowings = Array.isArray(data) ? data : (data.borrowings || []);
      
      // Format data untuk tampilan dan ambil detail buku
      const formattedRiwayat = await Promise.all(borrowings.map(async (item) => {
        let bookDetails = {
          title: 'Judul tidak tersedia',
          author: 'Penulis tidak tersedia',
          cover: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400'
        };

        // Fetch book details jika ada book_id
        if (item.book_id) {
          try {
            const bookResponse = await fetch(`${API_BASE_URL}/books/${item.book_id}`);
            if (bookResponse.ok) {
              const bookData = await bookResponse.json();
              bookDetails = {
                title: bookData.judul || bookData.title || bookDetails.title,
                author: bookData.penulis || bookData.author || bookDetails.author,
                cover: bookData.cover || bookDetails.cover
              };
            }
          } catch (bookError) {
            console.log('Error fetching book details:', bookError);
          }
        }

        return {
          id: item.id,
          bookId: item.book_id,
          bookTitle: item.book_title || bookDetails.title,
          bookAuthor: item.book_author || bookDetails.author,
          status: item.status || 'pending',
          borrowDate: item.borrow_date || item.created_at,
          dueDate: item.due_date,
          returnDate: item.return_date,
          approvedBy: item.approved_by,
          rejectionReason: item.rejection_reason,
          cover: item.book_cover || item.cover_image || bookDetails.cover,
          createdAt: item.created_at
        };
      }));

      // Sort by newest first
      formattedRiwayat.sort((a, b) => new Date(b.createdAt || b.borrowDate) - new Date(a.createdAt || a.borrowDate));
      
      console.log('Formatted riwayat:', formattedRiwayat);
      setRiwayat(formattedRiwayat);
    } catch (error) {
      console.error('Error fetching riwayat:', error);
      
      // Coba dengan format API yang berbeda
      try {
        console.log('Trying alternative API format...');
        const userId = localStorage.getItem('logged_in_user_id') || UserIdManager.getUserId();
        const alternativeResponse = await fetch(`${API_BASE_URL}/borrowing`);
        
        if (alternativeResponse.ok) {
          const allBorrowings = await alternativeResponse.json();
          const userBorrowings = Array.isArray(allBorrowings) 
            ? allBorrowings.filter(b => b.user_id == userId)
            : [];
          
          console.log('Alternative API result:', userBorrowings);
          
          if (userBorrowings.length > 0) {
            const formattedRiwayat = userBorrowings.map(item => ({
              id: item.id,
              bookId: item.book_id,
              bookTitle: item.book_title || 'Buku ID: ' + item.book_id,
              bookAuthor: item.book_author || 'Unknown',
              status: item.status || 'pending',
              borrowDate: item.borrow_date || item.created_at,
              dueDate: item.due_date,
              returnDate: item.return_date,
              cover: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400'
            }));
            
            setRiwayat(formattedRiwayat);
            return;
          }
        }
      } catch (altError) {
        console.log('Alternative API also failed:', altError);
      }
      
      // Final fallback - empty state dengan pesan
      setRiwayat([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRiwayat();
    
    // Set interval untuk refresh otomatis setiap 30 detik
    const interval = setInterval(() => {
      console.log('🔄 Auto-refreshing borrowing history...');
      fetchRiwayat();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  // Filter riwayat berdasarkan status dan search
  const filteredRiwayat = riwayat.filter(item => {
    const matchesFilter = filter === 'All' || item.status === filter;
    const matchesSearch = !searchQuery || 
                         item.bookTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.bookAuthor.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  // Hitung statistik
  const stats = {
    total: riwayat.length,
    pending: riwayat.filter(item => item.status === 'pending').length,
    borrowed: riwayat.filter(item => item.status === 'borrowed').length,
    returned: riwayat.filter(item => item.status === 'returned').length
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/3"></div>
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-gray-900">Riwayat Peminjaman</h3>
          <span className="text-sm text-gray-600">{filteredRiwayat.length} dari {riwayat.length} peminjaman</span>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <div className="bg-blue-50 p-3 rounded-lg">
            <div className="text-lg font-bold text-blue-600">{stats.total}</div>
            <div className="text-xs text-blue-600">Total</div>
          </div>
          <div className="bg-yellow-50 p-3 rounded-lg">
            <div className="text-lg font-bold text-yellow-600">{stats.pending}</div>
            <div className="text-xs text-yellow-600">Pending</div>
          </div>
          <div className="bg-green-50 p-3 rounded-lg">
            <div className="text-lg font-bold text-green-600">{stats.borrowed}</div>
            <div className="text-xs text-green-600">Dipinjam</div>
          </div>
          <div className="bg-gray-50 p-3 rounded-lg">
            <div className="text-lg font-bold text-gray-600">{stats.returned}</div>
            <div className="text-xs text-gray-600">Dikembalikan</div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Cari buku..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
          >
            <option value="All">Semua Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Disetujui</option>
            <option value="borrowed">Dipinjam</option>
            <option value="returned">Dikembalikan</option>
            <option value="rejected">Ditolak</option>
          </select>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {filteredRiwayat.length === 0 ? (
          <div className="text-center py-8">
            <Book className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-2">
              {searchQuery ? 'Tidak ada peminjaman yang sesuai dengan pencarian.' : 'Belum ada riwayat peminjaman.'}
            </p>
            <p className="text-sm text-gray-400">
              Riwayat akan muncul setelah Anda melakukan peminjaman buku
            </p>
            <button 
              onClick={() => window.location.href = '/dashboard-siswa'}
              className="mt-4 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
            >
              Jelajah Buku untuk Meminjam
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredRiwayat.map((item) => {
              const status = statusConfig[item.status] || statusConfig['pending'];
              
              return (
                <div key={item.id} className="flex items-start gap-4 p-4 border border-gray-200 rounded-lg hover:shadow-sm transition">
                  {/* Book Cover */}
                  <div className="w-16 h-20 rounded-lg overflow-hidden flex-shrink-0">
                    <img 
                      src={item.cover}
                      alt={item.bookTitle}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Book Info */}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-gray-900 mb-1">{item.bookTitle}</h4>
                    <p className="text-sm text-gray-600 mb-2">by {item.bookAuthor}</p>
                    
                    <div className="flex items-center gap-4 text-xs text-gray-500 mb-2">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(item.borrowDate).toLocaleDateString('id-ID')}
                      </span>
                      {item.dueDate && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          Jatuh tempo: {new Date(item.dueDate).toLocaleDateString('id-ID')}
                        </span>
                      )}
                    </div>

                    {item.rejectionReason && (
                      <div className="text-xs text-red-600 bg-red-50 p-2 rounded mb-2">
                        Alasan ditolak: {item.rejectionReason}
                      </div>
                    )}
                  </div>

                  {/* Status */}
                  <div className="flex-shrink-0">
                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${status.bg} ${status.text}`}>
                      {status.icon}
                      {status.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}