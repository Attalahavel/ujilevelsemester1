"use client";

import React, { useState, useEffect } from 'react';
import { 
  BookOpen, Users, TrendingUp, Settings, Search, 
  Bell, Menu, Plus, Edit, Trash2, Eye, Download,
  Calendar, Clock, Award, Library, BarChart3,
  UserCheck, UserX, CheckCircle, AlertTriangle
} from 'lucide-react';
import BooksManagement from '../components/admin/BooksManagement';
import UsersManagement from '../components/admin/UsersManagement';
import BorrowingsManagement from '../components/admin/BorrowingsManagement';
import ReportsManagement from '../components/admin/ReportsManagement';
import SettingsManagement from '../components/admin/SettingsManagement';

export default function AdminDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [adminData, setAdminData] = useState(null);
  const [stats, setStats] = useState({
    totalBooks: 0,
    totalUsers: 0,
    activeBorrowings: 0,
    pendingRequests: 0
  });

  // Ambil data admin dari localStorage
  useEffect(() => {
    const adminDataRaw = localStorage.getItem('logged_in_user_data');
    if (adminDataRaw) {
      const admin = JSON.parse(adminDataRaw);
      setAdminData(admin);
      
      // Jika bukan admin, redirect ke login
      if (admin.role !== 'admin' && admin.role !== 'librarian') {
        alert('Akses ditolak! Anda bukan admin.');
        window.location.href = '/login';
      }
    } else {
      window.location.href = '/login';
    }
    
    // Fetch stats admin
    fetchAdminStats();
  }, []);

  const fetchAdminStats = async () => {
    try {
      // Fetch stats dari API
      const [booksRes, usersRes, borrowingsRes] = await Promise.all([
        fetch('/api/books'),
        fetch('/api/users'),
        fetch('/api/borrowing')
      ]);

      const books = await booksRes.json();
      const users = await usersRes.json();
      const borrowings = await borrowingsRes.json();

      setStats({
        totalBooks: Array.isArray(books) ? books.length : 0,
        totalUsers: Array.isArray(users) ? users.length : 0,
        activeBorrowings: Array.isArray(borrowings) ? borrowings.filter(b => b.status === 'borrowed').length : 0,
        pendingRequests: Array.isArray(borrowings) ? borrowings.filter(b => b.status === 'pending').length : 0
      });
    } catch (error) {
      console.error('Error fetching admin stats:', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('logged_in_user_id');
    localStorage.removeItem('logged_in_user_data');
    alert('Logout berhasil!');
    window.location.href = '/login';
  };

  const menuItems = [
    { icon: <BarChart3 className="w-5 h-5" />, label: 'Dashboard', key: 'dashboard' },
    { icon: <BookOpen className="w-5 h-5" />, label: 'Kelola Buku', key: 'books' },
    { icon: <Users className="w-5 h-5" />, label: 'Kelola User', key: 'users' },
    { icon: <Calendar className="w-5 h-5" />, label: 'Peminjaman', key: 'borrowings' },
    { icon: <TrendingUp className="w-5 h-5" />, label: 'Laporan', key: 'reports' },
    { icon: <Settings className="w-5 h-5" />, label: 'Pengaturan', key: 'settings' }
  ];

  if (!adminData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p>Loading admin dashboard...</p>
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
            <div className="bg-red-600 p-2 rounded-lg">
              <Library className="w-6 h-6 text-white" />
            </div>
            {sidebarOpen && (
              <div>
                <h1 className="font-bold text-gray-900">Admin Panel</h1>
                <p className="text-sm text-gray-600">Perpustakaan Digital</p>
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
                      ? 'bg-red-50 text-red-600 border-r-2 border-red-600'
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

        {/* Admin Profile */}
        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-600 text-white rounded-full flex items-center justify-center font-semibold">
              {adminData.name?.charAt(0)?.toUpperCase() || 'A'}
            </div>
            {sidebarOpen && (
              <div className="flex-1">
                <p className="font-semibold text-gray-900">{adminData.name}</p>
                <p className="text-sm text-gray-600 capitalize">{adminData.role}</p>
              </div>
            )}
          </div>
          
          {sidebarOpen && (
            <div className="mt-3">
              <button 
                onClick={handleLogout}
                className="w-full px-3 py-2 text-sm bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition"
              >
                Logout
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
              
              <h2 className="text-xl font-semibold text-gray-900">
                {activeMenu === 'dashboard' && 'Dashboard Admin'}
                {activeMenu === 'books' && 'Kelola Buku'}
                {activeMenu === 'users' && 'Kelola User'}
                {activeMenu === 'borrowings' && 'Kelola Peminjaman'}
                {activeMenu === 'reports' && 'Laporan'}
                {activeMenu === 'settings' && 'Pengaturan'}
              </h2>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Cari..."
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
                />
              </div>

              <button className="p-2 rounded-lg hover:bg-gray-100 transition relative">
                <Bell className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Dashboard Content */}
        <main className="flex-1 p-6 overflow-y-auto">
          {activeMenu === 'dashboard' && (
            <div className="space-y-8">
              {/* Welcome Banner */}
              <div className="bg-gradient-to-r from-red-600 to-red-700 rounded-2xl p-8 text-white">
                <h2 className="text-3xl font-bold mb-2">
                  Selamat Datang, {adminData.name}! 👋
                </h2>
                <p className="text-red-100">
                  Kelola perpustakaan digital dengan mudah dan efisien.
                </p>
              </div>

              {/* Stats Cards */}
              <div className="grid md:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-xl border border-gray-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900">{stats.totalBooks}</h3>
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
                      <h3 className="text-2xl font-bold text-gray-900">{stats.totalUsers}</h3>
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
                      <h3 className="text-2xl font-bold text-gray-900">{stats.activeBorrowings}</h3>
                      <p className="text-gray-600 text-sm">Sedang Dipinjam</p>
                    </div>
                    <div className="p-3 rounded-lg bg-yellow-500">
                      <Calendar className="w-6 h-6 text-white" />
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-xl border border-gray-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900">{stats.pendingRequests}</h3>
                      <p className="text-gray-600 text-sm">Pending Approval</p>
                    </div>
                    <div className="p-3 rounded-lg bg-red-500">
                      <AlertTriangle className="w-6 h-6 text-white" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h3>
                <div className="grid md:grid-cols-3 gap-4">
                  <button 
                    onClick={() => setActiveMenu('books')}
                    className="flex items-center gap-3 p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition"
                  >
                    <Plus className="w-6 h-6 text-blue-600" />
                    <span className="font-medium text-gray-700">Tambah Buku Baru</span>
                  </button>
                  
                  <button 
                    onClick={() => setActiveMenu('users')}
                    className="flex items-center gap-3 p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-green-500 hover:bg-green-50 transition"
                  >
                    <UserCheck className="w-6 h-6 text-green-600" />
                    <span className="font-medium text-gray-700">Kelola User</span>
                  </button>
                  
                  <button 
                    onClick={() => setActiveMenu('borrowings')}
                    className="flex items-center gap-3 p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-yellow-500 hover:bg-yellow-50 transition"
                  >
                    <CheckCircle className="w-6 h-6 text-yellow-600" />
                    <span className="font-medium text-gray-700">Approve Peminjaman</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Books Management */}
          {activeMenu === 'books' && <BooksManagement />}

          {/* Users Management */}
          {activeMenu === 'users' && <UsersManagement />}

          {/* Borrowings Management */}
          {activeMenu === 'borrowings' && <BorrowingsManagement />}

          {/* Reports */}
          {activeMenu === 'reports' && <ReportsManagement />}

          {/* Settings */}
          {activeMenu === 'settings' && <SettingsManagement />}
        </main>
      </div>
    </div>
  );
}