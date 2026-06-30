"use client";

import React, { useState, useEffect } from 'react';
import { 
  CheckCircle, XCircle, Clock, AlertTriangle, 
  Search, Filter, Calendar, User, BookOpen,
  Eye, Check, X, RotateCcw
} from 'lucide-react';

export default function BorrowingsManagement() {
  const [borrowings, setBorrowings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');

  useEffect(() => {
    fetchBorrowings();
  }, []);

  const fetchBorrowings = async () => {
    try {
      const response = await fetch('/api/borrowing');
      const data = await response.json();
      setBorrowings(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching borrowings:', error);
      setBorrowings([]);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (borrowingId) => {
    try {
      console.log('🔄 Approving borrowing ID:', borrowingId);
      
      const response = await fetch('/api/borrowing/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ borrowingId })
      });

      const result = await response.json();
      console.log('📊 Approve response:', result);

      if (response.ok) {
        alert('Peminjaman berhasil disetujui!');
        console.log('✅ Approval success, refreshing data...');
        await fetchBorrowings();
      } else {
        console.error('❌ Approve failed:', result);
        alert(`Gagal menyetujui peminjaman: ${result.error || result.message}`);
      }
    } catch (error) {
      console.error('💥 Error approving borrowing:', error);
      alert('Terjadi kesalahan saat menyetujui peminjaman');
    }
  };

  const handleReject = async (borrowingId, reason = 'Ditolak oleh admin') => {
    try {
      const response = await fetch(`/api/borrowing/${borrowingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          status: 'rejected',
          rejection_reason: reason 
        })
      });

      if (response.ok) {
        alert('Peminjaman ditolak!');
        fetchBorrowings();
      } else {
        alert('Gagal menolak peminjaman');
      }
    } catch (error) {
      console.error('Error rejecting borrowing:', error);
      alert('Terjadi kesalahan');
    }
  };

  const handleMarkPickedUp = async (borrowingId) => {
    try {
      const response = await fetch('/api/borrowing/pickup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ borrowingId })
      });

      if (response.ok) {
        alert('Status berubah menjadi dipinjam!');
        fetchBorrowings();
      } else {
        alert('Gagal mengubah status');
      }
    } catch (error) {
      console.error('Error marking picked up:', error);
      alert('Terjadi kesalahan');
    }
  };

  const handleMarkReturned = async (borrowingId) => {
    try {
      const response = await fetch('/api/borrowing/return', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ borrowingId })
      });

      if (response.ok) {
        alert('Buku berhasil dikembalikan!');
        fetchBorrowings();
      } else {
        alert('Gagal memproses pengembalian');
      }
    } catch (error) {
      console.error('Error marking returned:', error);
      alert('Terjadi kesalahan');
    }
  };

  const filteredBorrowings = borrowings.filter(borrowing => {
    const matchesSearch = (borrowing.book_title || borrowing.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (borrowing.user_name || borrowing.name || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'All' || borrowing.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusConfig = (status) => {
    const configs = {
      'pending': { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: <Clock className="w-4 h-4" />, label: 'Pending' },
      'approved': { bg: 'bg-blue-100', text: 'text-blue-800', icon: <CheckCircle className="w-4 h-4" />, label: 'Disetujui' },
      'ready_pickup': { bg: 'bg-purple-100', text: 'text-purple-800', icon: <AlertTriangle className="w-4 h-4" />, label: 'Siap Diambil' },
      'borrowed': { bg: 'bg-green-100', text: 'text-green-800', icon: <BookOpen className="w-4 h-4" />, label: 'Dipinjam' },
      'returned': { bg: 'bg-gray-100', text: 'text-gray-800', icon: <CheckCircle className="w-4 h-4" />, label: 'Dikembalikan' },
      'rejected': { bg: 'bg-red-100', text: 'text-red-800', icon: <XCircle className="w-4 h-4" />, label: 'Ditolak' },
      'overdue': { bg: 'bg-red-100', text: 'text-red-800', icon: <AlertTriangle className="w-4 h-4" />, label: 'Terlambat' }
    };
    return configs[status] || configs['pending'];
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
        <span className="ml-2">Loading borrowings...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Kelola Peminjaman</h2>
        <div className="text-sm text-gray-600">
          Total: {borrowings.length} peminjaman
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-5 gap-4">
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="text-2xl font-bold text-yellow-600">{borrowings.filter(b => b.status === 'pending').length}</div>
          <div className="text-sm text-gray-600">Pending</div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="text-2xl font-bold text-blue-600">{borrowings.filter(b => b.status === 'approved').length}</div>
          <div className="text-sm text-gray-600">Disetujui</div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="text-2xl font-bold text-green-600">{borrowings.filter(b => b.status === 'borrowed').length}</div>
          <div className="text-sm text-gray-600">Dipinjam</div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="text-2xl font-bold text-gray-600">{borrowings.filter(b => b.status === 'returned').length}</div>
          <div className="text-sm text-gray-600">Dikembalikan</div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="text-2xl font-bold text-red-600">{borrowings.filter(b => b.status === 'rejected' || b.status === 'overdue').length}</div>
          <div className="text-sm text-gray-600">Bermasalah</div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg border border-gray-200">
        <div className="flex gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Cari buku atau user..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
              />
            </div>
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
          >
            <option value="All">Semua Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Disetujui</option>
            <option value="ready_pickup">Siap Diambil</option>
            <option value="borrowed">Dipinjam</option>
            <option value="returned">Dikembalikan</option>
            <option value="rejected">Ditolak</option>
            <option value="overdue">Terlambat</option>
          </select>
        </div>
      </div>

      {/* Borrowings Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Peminjam</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Buku</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredBorrowings.map((borrowing) => {
                const statusConfig = getStatusConfig(borrowing.status);
                
                return (
                  <tr key={borrowing.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center mr-3">
                          <User className="w-4 h-4 text-gray-600" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">{borrowing.user_name || 'User'}</div>
                          <div className="text-sm text-gray-500">ID: {borrowing.user_id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">{borrowing.book_title || borrowing.title}</div>
                      <div className="text-sm text-gray-500">ID: {borrowing.book_id}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      <div>Pinjam: {borrowing.borrow_date ? new Date(borrowing.borrow_date).toLocaleDateString('id-ID') : '-'}</div>
                      <div>Jatuh tempo: {borrowing.due_date ? new Date(borrowing.due_date).toLocaleDateString('id-ID') : '-'}</div>
                      {borrowing.return_date && (
                        <div>Kembali: {new Date(borrowing.return_date).toLocaleDateString('id-ID')}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusConfig.bg} ${statusConfig.text}`}>
                        {statusConfig.icon}
                        <span className="ml-1">{statusConfig.label}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        {borrowing.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleApprove(borrowing.id)}
                              className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs hover:bg-green-200"
                            >
                              <Check className="w-3 h-3 inline mr-1" />
                              Setujui
                            </button>
                            <button
                              onClick={() => handleReject(borrowing.id)}
                              className="bg-red-100 text-red-800 px-2 py-1 rounded text-xs hover:bg-red-200"
                            >
                              <X className="w-3 h-3 inline mr-1" />
                              Tolak
                            </button>
                          </>
                        )}
                        
                        {borrowing.status === 'approved' && (
                          <button
                            onClick={() => handleMarkPickedUp(borrowing.id)}
                            className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-xs hover:bg-purple-200"
                          >
                            <BookOpen className="w-3 h-3 inline mr-1" />
                            Diambil
                          </button>
                        )}
                        
                        {borrowing.status === 'borrowed' && (
                          <button
                            onClick={() => handleMarkReturned(borrowing.id)}
                            className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs hover:bg-blue-200"
                          >
                            <RotateCcw className="w-3 h-3 inline mr-1" />
                            Kembalikan
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        
        {filteredBorrowings.length === 0 && (
          <div className="text-center py-12">
            <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Tidak ada peminjaman</h3>
            <p className="text-gray-500">Belum ada data peminjaman atau tidak sesuai filter pencarian.</p>
          </div>
        )}
      </div>
    </div>
  );
}