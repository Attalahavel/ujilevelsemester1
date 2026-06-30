'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function GuardDashboard() {
  const [currentUser, setCurrentUser] = useState(null);
  const [todayActivity, setTodayActivity] = useState([]);
  const [visitors, setVisitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Check if user is guard
    const token = localStorage.getItem('auth-token');
    const user = localStorage.getItem('user-data');
    
    if (!token || !user) {
      router.push('/login');
      return;
    }

    const userData = JSON.parse(user);
    if (userData.role !== 'guard') {
      router.push('/dashboard?error=access-denied');
      return;
    }

    setCurrentUser(userData);
    loadGuardData();
  }, [router]);

  const loadGuardData = async () => {
    try {
      setLoading(true);
      
      // Simulate loading guard data
      // In real app, fetch from API
      setTimeout(() => {
        setTodayActivity([
          { time: '08:30', user: 'Ahmad Setiawan', action: 'Masuk Perpustakaan', type: 'entry' },
          { time: '09:15', user: 'Siti Nurhaliza', action: 'Keluar Perpustakaan', type: 'exit' },
          { time: '10:00', user: 'Budi Santoso', action: 'Masuk Perpustakaan', type: 'entry' },
          { time: '11:30', user: 'Diana Putri', action: 'Keluar Perpustakaan', type: 'exit' },
        ]);

        setVisitors([
          { id: 1, name: 'Ahmad Setiawan', time: '08:30', status: 'Di Dalam' },
          { id: 2, name: 'Budi Santoso', time: '10:00', status: 'Di Dalam' },
          { id: 3, name: 'Citra Dewi', time: '13:00', status: 'Di Dalam' },
        ]);

        setLoading(false);
      }, 1000);

    } catch (error) {
      console.error('Error loading guard data:', error);
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('auth-token');
    localStorage.removeItem('user-data');
    
    // Hapus cookies juga
    document.cookie = 'auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    
    router.push('/login');
  };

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
              <h1 className="text-2xl font-bold text-gray-900">🛡️ Guard Dashboard</h1>
              <p className="text-gray-600">Welcome, {currentUser?.name}</p>
            </div>
            <button
              onClick={logout}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition duration-200"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-md">
                <div className="w-6 h-6 text-green-600">👥</div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Pengunjung Hari Ini</p>
                <p className="text-2xl font-semibold text-gray-900">24</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-md">
                <div className="w-6 h-6 text-blue-600">🏠</div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Saat Ini Di Dalam</p>
                <p className="text-2xl font-semibold text-gray-900">{visitors.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-md">
                <div className="w-6 h-6 text-yellow-600">⏰</div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Aktivitas Hari Ini</p>
                <p className="text-2xl font-semibold text-gray-900">{todayActivity.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-md">
                <div className="w-6 h-6 text-purple-600">🔒</div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Status Keamanan</p>
                <p className="text-lg font-semibold text-green-600">AMAN</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Today Activity */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">📋 Aktivitas Hari Ini</h3>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {todayActivity.map((activity, index) => (
                  <div key={index} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                    <div className="flex items-center">
                      <div className={`w-3 h-3 rounded-full mr-3 ${
                        activity.type === 'entry' ? 'bg-green-500' : 'bg-red-500'
                      }`}></div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{activity.user}</p>
                        <p className="text-sm text-gray-500">{activity.action}</p>
                      </div>
                    </div>
                    <span className="text-sm text-gray-500">{activity.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Current Visitors */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">👥 Pengunjung Saat Ini</h3>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {visitors.map((visitor) => (
                  <div key={visitor.id} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{visitor.name}</p>
                      <p className="text-sm text-gray-500">Masuk: {visitor.time}</p>
                    </div>
                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                      {visitor.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">🚀 Quick Actions</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button className="flex items-center justify-center gap-2 p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
                <span className="text-2xl">🔍</span>
                <span className="font-medium">Cek ID Pengunjung</span>
              </button>
              <button className="flex items-center justify-center gap-2 p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
                <span className="text-2xl">📝</span>
                <span className="font-medium">Buat Laporan</span>
              </button>
              <button className="flex items-center justify-center gap-2 p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
                <span className="text-2xl">📞</span>
                <span className="font-medium">Kontak Darurat</span>
              </button>
            </div>
          </div>
        </div>

        {/* Info Panel */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div className="flex items-start">
            <div className="text-2xl mr-3">ℹ️</div>
            <div>
              <h4 className="text-lg font-medium text-blue-900 mb-2">Informasi Penting</h4>
              <ul className="text-blue-800 text-sm space-y-1">
                <li>• Jam operasional: 08:00 - 17:00 WIB</li>
                <li>• Kapasitas maksimal: 50 pengunjung</li>
                <li>• Protokol keamanan: Cek ID, scan QR code</li>
                <li>• Emergency contact: ext. 911</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}