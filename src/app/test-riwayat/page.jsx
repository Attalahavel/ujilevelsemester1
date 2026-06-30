"use client";

import React, { useState, useEffect } from 'react';
import { BookOpen, User, RefreshCw, Play, CheckCircle } from 'lucide-react';

export default function TestRiwayat() {
  const [testResults, setTestResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    // Check current user
    const userData = localStorage.getItem('logged_in_user_data');
    if (userData) {
      setCurrentUser(JSON.parse(userData));
    }
  }, []);

  const addResult = (message, type = 'info') => {
    setTestResults(prev => [...prev, { 
      message, 
      type, 
      timestamp: new Date().toLocaleTimeString() 
    }]);
  };

  const testBorrowingFlow = async () => {
    setLoading(true);
    setTestResults([]);
    
    try {
      addResult('🚀 Memulai test borrowing flow...', 'info');

      // Step 1: Get current user
      let user = currentUser;
      if (!user) {
        addResult('❌ User tidak login. Login dulu!', 'error');
        setLoading(false);
        return;
      }

      addResult(`✅ User login: ${user.name} (ID: ${user.id})`, 'success');

      // Step 2: Get available books
      addResult('📚 Mengambil daftar buku...', 'info');
      const booksResponse = await fetch('/api/books');
      const books = await booksResponse.json();
      const availableBooks = Array.isArray(books) ? books.slice(0, 3) : [];
      
      addResult(`📊 Ditemukan ${availableBooks.length} buku`, 'success');

      if (availableBooks.length === 0) {
        addResult('❌ Tidak ada buku tersedia', 'error');
        setLoading(false);
        return;
      }

      // Step 3: Borrow a book
      const bookToBorrow = availableBooks[0];
      addResult(`📖 Mencoba meminjam: ${bookToBorrow.judul || bookToBorrow.title}`, 'info');

      const borrowResponse = await fetch('/api/borrow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          bookId: bookToBorrow.id
        })
      });

      const borrowResult = await borrowResponse.json();
      
      if (borrowResponse.ok) {
        addResult(`✅ Peminjaman berhasil: ${borrowResult.message}`, 'success');
      } else {
        addResult(`⚠️ Peminjaman: ${borrowResult.error || borrowResult.message}`, 'warning');
      }

      // Step 4: Check borrowing history with userId parameter
      addResult('📋 Mengecek riwayat peminjaman (dengan userId)...', 'info');
      const historyResponse = await fetch(`/api/borrowing?userId=${user.id}`);
      
      if (historyResponse.ok) {
        const historyResult = await historyResponse.json();
        addResult(`✅ API borrowing response: ${historyResult.length} records`, 'success');
        
        if (historyResult.length > 0) {
          historyResult.slice(0, 3).forEach((item, index) => {
            addResult(`   ${index + 1}. Book: ${item.book_title || 'ID: ' + item.book_id}, Status: ${item.status}`, 'info');
          });
        }
      } else {
        addResult('❌ Gagal mengambil riwayat dengan userId', 'error');
      }

      // Step 5: Check alternative API (all borrowings)
      addResult('🔄 Mengecek API alternatif (semua borrowing)...', 'info');
      const altResponse = await fetch('/api/borrowing');
      
      if (altResponse.ok) {
        const allBorrowings = await altResponse.json();
        const userBorrowings = Array.isArray(allBorrowings) 
          ? allBorrowings.filter(b => b.user_id == user.id)
          : [];
        
        addResult(`✅ API alternatif: ${userBorrowings.length} records untuk user ini`, 'success');
        
        if (userBorrowings.length > 0) {
          userBorrowings.slice(0, 3).forEach((item, index) => {
            addResult(`   ${index + 1}. Book: ${item.book_title || 'ID: ' + item.book_id}, Status: ${item.status}`, 'info');
          });
        }
      } else {
        addResult('❌ API alternatif juga gagal', 'error');
      }

      addResult('🎯 Test selesai! Cek komponen riwayat di dashboard-siswa', 'success');

    } catch (error) {
      addResult(`💥 Error: ${error.message}`, 'error');
    }
    
    setLoading(false);
  };

  const clearResults = () => {
    setTestResults([]);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Test Riwayat Peminjaman</h1>
          
          {/* User Info */}
          {currentUser ? (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
              <div className="flex items-center">
                <User className="w-5 h-5 text-green-600 mr-2" />
                <span className="font-medium text-green-900">
                  Login sebagai: {currentUser.name} (ID: {currentUser.id})
                </span>
              </div>
            </div>
          ) : (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-red-800">❌ Tidak ada user yang login. Silakan login dulu!</p>
            </div>
          )}

          {/* Controls */}
          <div className="flex gap-4 mb-6">
            <button
              onClick={testBorrowingFlow}
              disabled={loading || !currentUser}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center gap-2 disabled:opacity-50"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
              {loading ? 'Testing...' : 'Start Test'}
            </button>
            
            <button
              onClick={clearResults}
              className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition"
            >
              Clear Results
            </button>

            <a 
              href="/dashboard-siswa"
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition flex items-center gap-2"
            >
              <BookOpen className="w-4 h-4" />
              Dashboard Siswa
            </a>
          </div>

          {/* Test Results */}
          <div className="bg-gray-900 rounded-lg p-4 h-96 overflow-y-auto">
            <div className="font-mono text-sm">
              {testResults.length === 0 ? (
                <div className="text-gray-500">Belum ada hasil test. Klik "Start Test" untuk memulai.</div>
              ) : (
                testResults.map((result, index) => (
                  <div 
                    key={index} 
                    className={`mb-1 ${
                      result.type === 'success' ? 'text-green-400' :
                      result.type === 'error' ? 'text-red-400' :
                      result.type === 'warning' ? 'text-yellow-400' :
                      'text-white'
                    }`}
                  >
                    <span className="text-gray-500">[{result.timestamp}]</span> {result.message}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Instructions */}
          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-bold text-blue-900 mb-2">Cara Testing:</h3>
            <ol className="text-blue-800 space-y-1 text-sm">
              <li>1. Pastikan Anda sudah login sebagai siswa</li>
              <li>2. Klik "Start Test" untuk menjalankan flow peminjaman</li>
              <li>3. Lihat hasil di console untuk debugging</li>
              <li>4. Buka Dashboard Siswa → Wishlist untuk melihat riwayat</li>
              <li>5. Atau buka Dashboard Siswa → Riwayat untuk full page</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}