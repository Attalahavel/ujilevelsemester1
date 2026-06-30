"use client"

import React, { useState, useEffect } from 'react';
import { BookOpen, Users, TrendingUp, Calendar, Clock, ArrowUp, ArrowDown, Search, Download } from 'lucide-react';

// Komponen untuk Card Statistik
const StatCard = ({ title, value, change, icon: Icon, color }) => (
  <div className="bg-white rounded-lg shadow-md p-6 border-l-4" style={{ borderLeftColor: color }}>
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-600 mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-gray-800">{value}</h3>
        {change && (
          <div className="flex items-center mt-2">
            {change > 0 ? (
              <ArrowUp className="w-4 h-4 text-green-500 mr-1" />
            ) : (
              <ArrowDown className="w-4 h-4 text-red-500 mr-1" />
            )}
            <span className={`text-sm ${change > 0 ? 'text-green-500' : 'text-red-500'}`}>
              {Math.abs(change)}% dari bulan lalu
            </span>
          </div>
        )}
      </div>
      <div className="p-3 rounded-full" style={{ backgroundColor: color + '20' }}>
        <Icon className="w-8 h-8" style={{ color }} />
      </div>
    </div>
  </div>
);

// Komponen untuk Tabel Riwayat
const HistoryTable = ({ data, searchTerm }) => {
  const filtered = data.filter(item =>
    item.bookTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.studentName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="bg-gray-50 border-b">
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nama Siswa</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Judul Buku</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tanggal Pinjam</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tanggal Kembali</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {filtered.map((item) => (
            <tr key={item.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 text-sm text-gray-900">{item.id}</td>
              <td className="px-6 py-4 text-sm text-gray-900">{item.studentName}</td>
              <td className="px-6 py-4 text-sm text-gray-900">{item.bookTitle}</td>
              <td className="px-6 py-4 text-sm text-gray-600">{item.borrowDate}</td>
              <td className="px-6 py-4 text-sm text-gray-600">{item.returnDate || '-'}</td>
              <td className="px-6 py-4">
                <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                  item.status === 'Dikembalikan' 
                    ? 'bg-green-100 text-green-800' 
                    : item.status === 'Terlambat'
                    ? 'bg-red-100 text-red-800'
                    : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {item.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// Komponen Utama
export default function LibraryStatistics() {
  const [activeTab, setActiveTab] = useState('statistik');
  const [searchTerm, setSearchTerm] = useState('');
  const [timeRange, setTimeRange] = useState('bulan');

  // Data Statistik (simulasi dari database)
  const stats = {
    totalBooks: 1250,
    totalBorrows: 856,
    activeMembers: 342,
    overdueBooks: 23,
    changes: {
      books: 5,
      borrows: 12,
      members: 8,
      overdue: -15
    }
  };

  // Data Riwayat Peminjaman (simulasi dari database)
  const historyData = [
    { id: 'B001', studentName: 'Ahmad Fauzi', bookTitle: 'Laskar Pelangi', borrowDate: '2024-11-01', returnDate: '2024-11-08', status: 'Dikembalikan' },
    { id: 'B002', studentName: 'Siti Nurhaliza', bookTitle: 'Bumi Manusia', borrowDate: '2024-11-05', returnDate: '2024-11-12', status: 'Dikembalikan' },
    { id: 'B003', studentName: 'Budi Santoso', bookTitle: 'Ronggeng Dukuh Paruk', borrowDate: '2024-11-10', returnDate: null, status: 'Dipinjam' },
    { id: 'B004', studentName: 'Dewi Lestari', bookTitle: 'Perahu Kertas', borrowDate: '2024-11-08', returnDate: null, status: 'Terlambat' },
    { id: 'B005', studentName: 'Eko Prasetyo', bookTitle: 'Cantik Itu Luka', borrowDate: '2024-11-12', returnDate: '2024-11-19', status: 'Dikembalikan' },
    { id: 'B006', studentName: 'Fitri Handayani', bookTitle: 'Hujan', borrowDate: '2024-11-15', returnDate: null, status: 'Dipinjam' },
    { id: 'B007', studentName: 'Gilang Ramadhan', bookTitle: 'Negeri 5 Menara', borrowDate: '2024-11-14', returnDate: '2024-11-20', status: 'Dikembalikan' },
    { id: 'B008', studentName: 'Hana Safitri', bookTitle: 'Ayat-Ayat Cinta', borrowDate: '2024-11-16', returnDate: null, status: 'Dipinjam' },
  ];

  // Data Buku Terpopuler
  const popularBooks = [
    { title: 'Laskar Pelangi', borrows: 45, category: 'Fiksi' },
    { title: 'Bumi Manusia', borrows: 38, category: 'Sejarah' },
    { title: 'Negeri 5 Menara', borrows: 35, category: 'Inspirasi' },
    { title: 'Perahu Kertas', borrows: 32, category: 'Roman' },
    { title: 'Ayat-Ayat Cinta', borrows: 28, category: 'Religius' },
  ];

  const exportData = () => {
    alert('Fitur ekspor data akan mengunduh laporan dalam format CSV/PDF');
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Dashboard Perpustakaan</h1>
          <p className="text-gray-600">Statistik dan Riwayat Peminjaman Buku</p>
        </div>

        {/* Navigation Buttons */}
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setActiveTab('statistik')}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
              activeTab === 'statistik'
                ? 'bg-blue-600 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            <TrendingUp className="w-5 h-5" />
            Halaman Statistik
          </button>
          <button
            onClick={() => setActiveTab('riwayat')}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
              activeTab === 'riwayat'
                ? 'bg-green-600 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Calendar className="w-5 h-5" />
            Halaman Riwayat Peminjaman
          </button>
        </div>

        {/* HALAMAN STATISTIK */}
        {activeTab === 'statistik' && (
          <div className="space-y-6">
            {/* Header Halaman Statistik */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-lg shadow-lg p-8 text-white">
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp className="w-8 h-8" />
                <h2 className="text-3xl font-bold">Statistik Perpustakaan</h2>
              </div>
              <p className="text-blue-100">Pantau performa dan aktivitas perpustakaan sekolah</p>
            </div>
            {/* Filter Waktu */}
            <div className="mb-6 flex justify-between items-center">
              <div className="flex gap-2">
                <button
                  onClick={() => setTimeRange('minggu')}
                  className={`px-4 py-2 rounded-md ${
                    timeRange === 'minggu' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'
                  }`}
                >
                  Minggu Ini
                </button>
                <button
                  onClick={() => setTimeRange('bulan')}
                  className={`px-4 py-2 rounded-md ${
                    timeRange === 'bulan' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'
                  }`}
                >
                  Bulan Ini
                </button>
                <button
                  onClick={() => setTimeRange('tahun')}
                  className={`px-4 py-2 rounded-md ${
                    timeRange === 'tahun' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'
                  }`}
                >
                  Tahun Ini
                </button>
              </div>
              <button
                onClick={exportData}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
              >
                <Download className="w-4 h-4" />
                Ekspor Data
              </button>
            </div>

            {/* Card Statistik */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">📊 Ringkasan Data</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                  title="Total Buku"
                  value={stats.totalBooks}
                  change={stats.changes.books}
                  icon={BookOpen}
                  color="#3B82F6"
                />
                <StatCard
                  title="Total Peminjaman"
                  value={stats.totalBorrows}
                  change={stats.changes.borrows}
                  icon={TrendingUp}
                  color="#10B981"
                />
                <StatCard
                  title="Anggota Aktif"
                  value={stats.activeMembers}
                  change={stats.changes.members}
                  icon={Users}
                  color="#F59E0B"
                />
                <StatCard
                  title="Buku Terlambat"
                  value={stats.overdueBooks}
                  change={stats.changes.overdue}
                  icon={Clock}
                  color="#EF4444"
                />
              </div>
            </div>

            {/* Buku Terpopuler */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">🏆 Buku Terpopuler</h3>
              <div className="space-y-4">
                {popularBooks.map((book, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center gap-4 flex-1">
                      <span className="text-2xl font-bold text-gray-300">#{index + 1}</span>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-800">{book.title}</p>
                        <p className="text-sm text-gray-500">{book.category}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: `${(book.borrows / 50) * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-medium text-gray-600 w-16 text-right">
                        {book.borrows} kali
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* HALAMAN RIWAYAT PEMINJAMAN */}
        {activeTab === 'riwayat' && (
          <div className="space-y-6">
            {/* Header Halaman Riwayat */}
            <div className="bg-gradient-to-r from-green-600 to-green-800 rounded-lg shadow-lg p-8 text-white">
              <div className="flex items-center gap-3 mb-2">
                <Calendar className="w-8 h-8" />
                <h2 className="text-3xl font-bold">Riwayat Peminjaman</h2>
              </div>
              <p className="text-green-100">Daftar lengkap peminjaman dan pengembalian buku</p>
            </div>
            {/* Search Bar */}
            <div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Cari berdasarkan nama siswa atau judul buku..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
            </div>

            {/* Info Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
                <p className="text-sm text-blue-700 font-medium">Total Transaksi</p>
                <p className="text-2xl font-bold text-blue-900">{historyData.length}</p>
              </div>
              <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded">
                <p className="text-sm text-yellow-700 font-medium">Sedang Dipinjam</p>
                <p className="text-2xl font-bold text-yellow-900">
                  {historyData.filter(h => h.status === 'Dipinjam').length}
                </p>
              </div>
              <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
                <p className="text-sm text-red-700 font-medium">Terlambat</p>
                <p className="text-2xl font-bold text-red-900">
                  {historyData.filter(h => h.status === 'Terlambat').length}
                </p>
              </div>
            </div>

            {/* Tabel Riwayat */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <HistoryTable data={historyData} searchTerm={searchTerm} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}