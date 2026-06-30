"use client";

import React, { useState, useEffect } from 'react';
import { 
  BarChart3, Download, Calendar, TrendingUp, 
  Users, BookOpen, Clock, FileText
} from 'lucide-react';

export default function ReportsManagement() {
  const [reportData, setReportData] = useState({
    totalBooks: 0,
    totalUsers: 0,
    totalBorrowings: 0,
    activeBorrowings: 0,
    monthlyBorrowings: [],
    popularBooks: [],
    activeUsers: []
  });
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('thisMonth');

  useEffect(() => {
    fetchReportData();
  }, [dateRange]);

  const fetchReportData = async () => {
    try {
      const [booksRes, usersRes, borrowingsRes] = await Promise.all([
        fetch('/api/books'),
        fetch('/api/users'),
        fetch('/api/borrowing')
      ]);

      const books = await booksRes.json();
      const users = await usersRes.json();
      const borrowings = await borrowingsRes.json();

      const booksArray = Array.isArray(books) ? books : [];
      const usersArray = Array.isArray(users) ? users : [];
      const borrowingsArray = Array.isArray(borrowings) ? borrowings : [];

      // Process data for reports
      const activeBorrowings = borrowingsArray.filter(b => b.status === 'borrowed').length;
      
      // Get popular books (most borrowed)
      const bookBorrowCounts = {};
      borrowingsArray.forEach(borrowing => {
        const bookId = borrowing.book_id;
        bookBorrowCounts[bookId] = (bookBorrowCounts[bookId] || 0) + 1;
      });

      const popularBooks = Object.entries(bookBorrowCounts)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 5)
        .map(([bookId, count]) => {
          const book = booksArray.find(b => b.id == bookId);
          return {
            id: bookId,
            title: book?.judul || book?.title || 'Unknown',
            author: book?.penulis || book?.author || 'Unknown',
            borrowCount: count
          };
        });

      // Get monthly borrowings data
      const monthlyData = {};
      borrowingsArray.forEach(borrowing => {
        if (borrowing.borrow_date) {
          const month = new Date(borrowing.borrow_date).toISOString().substr(0, 7);
          monthlyData[month] = (monthlyData[month] || 0) + 1;
        }
      });

      const monthlyBorrowings = Object.entries(monthlyData)
        .sort()
        .slice(-6)
        .map(([month, count]) => ({ month, count }));

      setReportData({
        totalBooks: booksArray.length,
        totalUsers: usersArray.length,
        totalBorrowings: borrowingsArray.length,
        activeBorrowings,
        monthlyBorrowings,
        popularBooks,
        activeUsers: usersArray.filter(u => u.status === 'Aktif').slice(0, 5)
      });

    } catch (error) {
      console.error('Error fetching report data:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportReport = (format) => {
    const data = {
      reportDate: new Date().toISOString(),
      summary: {
        totalBooks: reportData.totalBooks,
        totalUsers: reportData.totalUsers,
        totalBorrowings: reportData.totalBorrowings,
        activeBorrowings: reportData.activeBorrowings
      },
      popularBooks: reportData.popularBooks,
      monthlyTrends: reportData.monthlyBorrowings
    };

    if (format === 'json') {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `library-report-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
    } else if (format === 'csv') {
      let csv = 'Category,Metric,Value\n';
      csv += `Summary,Total Books,${reportData.totalBooks}\n`;
      csv += `Summary,Total Users,${reportData.totalUsers}\n`;
      csv += `Summary,Total Borrowings,${reportData.totalBorrowings}\n`;
      csv += `Summary,Active Borrowings,${reportData.activeBorrowings}\n`;
      
      reportData.popularBooks.forEach((book, index) => {
        csv += `Popular Books,${book.title},${book.borrowCount}\n`;
      });

      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `library-report-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
        <span className="ml-2">Loading reports...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Laporan & Analitik</h2>
        <div className="flex gap-2">
          <button
            onClick={() => exportReport('csv')}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
          <button
            onClick={() => exportReport('json')}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Export JSON
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold text-gray-900">{reportData.totalBooks}</h3>
              <p className="text-gray-600 text-sm">Total Buku</p>
            </div>
            <div className="p-3 rounded-lg bg-blue-500">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold text-gray-900">{reportData.totalUsers}</h3>
              <p className="text-gray-600 text-sm">Total User</p>
            </div>
            <div className="p-3 rounded-lg bg-green-500">
              <Users className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold text-gray-900">{reportData.totalBorrowings}</h3>
              <p className="text-gray-600 text-sm">Total Peminjaman</p>
            </div>
            <div className="p-3 rounded-lg bg-purple-500">
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold text-gray-900">{reportData.activeBorrowings}</h3>
              <p className="text-gray-600 text-sm">Sedang Dipinjam</p>
            </div>
            <div className="p-3 rounded-lg bg-orange-500">
              <Clock className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Popular Books */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Buku Terpopuler</h3>
          <div className="space-y-3">
            {reportData.popularBooks.map((book, index) => (
              <div key={book.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-red-600 text-white rounded-full flex items-center justify-center text-sm font-bold mr-3">
                    {index + 1}
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">{book.title}</div>
                    <div className="text-sm text-gray-500">{book.author}</div>
                  </div>
                </div>
                <div className="bg-red-100 text-red-800 px-2 py-1 rounded text-sm font-medium">
                  {book.borrowCount} kali
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Monthly Trends */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Tren Peminjaman Bulanan</h3>
          <div className="space-y-3">
            {reportData.monthlyBorrowings.map((data) => (
              <div key={data.month} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="font-medium text-gray-900">
                  {new Date(data.month + '-01').toLocaleDateString('id-ID', { year: 'numeric', month: 'long' })}
                </div>
                <div className="flex items-center">
                  <div className="w-32 h-2 bg-gray-200 rounded-full mr-3">
                    <div 
                      className="h-2 bg-red-600 rounded-full" 
                      style={{ width: `${(data.count / Math.max(...reportData.monthlyBorrowings.map(d => d.count))) * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium text-gray-900">{data.count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Reports</h3>
        <div className="grid md:grid-cols-3 gap-4">
          <button className="flex items-center gap-3 p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-red-500 hover:bg-red-50 transition">
            <FileText className="w-6 h-6 text-red-600" />
            <span className="font-medium text-gray-700">Laporan Bulanan</span>
          </button>
          
          <button className="flex items-center gap-3 p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition">
            <TrendingUp className="w-6 h-6 text-blue-600" />
            <span className="font-medium text-gray-700">Analisis Tren</span>
          </button>
          
          <button className="flex items-center gap-3 p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-green-500 hover:bg-green-50 transition">
            <Users className="w-6 h-6 text-green-600" />
            <span className="font-medium text-gray-700">Laporan User</span>
          </button>
        </div>
      </div>
    </div>
  );
}