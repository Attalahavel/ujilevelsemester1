"use client"

import React, { useState } from 'react';
import { User, Mail, Phone, MapPin, Calendar, BookOpen, Clock, Award, Edit2, Save, X, Camera, Key, Bell, Shield } from 'lucide-react';

export default function UserProfile() {
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('profil');
  const [showChangePassword, setShowChangePassword] = useState(false);
  
  // Data user (simulasi dari database)
  const [userData, setUserData] = useState({
    name: 'Attalah fachri',
    email: 'attalahfachri@gmail.com',
    phone: '089523731918',
    address: 'Jl. Pendidikan No. 123, Depok',
    studentId: '102001',
    class: 'XI RPL 5',
    joinDate: '2021-07-15',
    avatar: null
  });

  const [tempData, setTempData] = useState({ ...userData });

  // Data aktivitas peminjaman
  const borrowHistory = [
    { id: 1, bookTitle: 'Laskar Pelangi', borrowDate: '2024-11-01', returnDate: '2024-11-08', status: 'Dikembalikan' },
    { id: 2, bookTitle: 'Bumi Manusia', borrowDate: '2024-11-05', returnDate: '2024-11-12', status: 'Dikembalikan' },
    { id: 3, bookTitle: 'Ronggeng Dukuh Paruk', borrowDate: '2024-11-10', returnDate: null, status: 'Dipinjam' },
    { id: 4, bookTitle: 'Negeri 5 Menara', borrowDate: '2024-10-20', returnDate: '2024-10-27', status: 'Dikembalikan' },
  ];

  const stats = {
    totalBorrowed: 24,
    currentlyBorrowing: 1,
    onTimeReturn: 22,
    lateReturn: 1
  };

  const handleEdit = () => {
    setIsEditing(true);
    setTempData({ ...userData });
  };

  const handleSave = () => {
    setUserData({ ...tempData });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setTempData({ ...userData });
    setIsEditing(false);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setTempData({ ...tempData, avatar: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Profil Pengguna</h1>
          <p className="text-gray-600">Kelola informasi dan aktivitas perpustakaan Anda</p>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-lg shadow-md mb-6 overflow-hidden">
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab('profil')}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition-all ${
                activeTab === 'profil'
                  ? 'text-purple-600 border-b-2 border-purple-600 bg-purple-50'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <User className="w-5 h-5" />
              Profil Saya
            </button>
            <button
              onClick={() => setActiveTab('aktivitas')}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition-all ${
                activeTab === 'aktivitas'
                  ? 'text-purple-600 border-b-2 border-purple-600 bg-purple-50'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <BookOpen className="w-5 h-5" />
              Aktivitas Peminjaman
            </button>
            <button
              onClick={() => setActiveTab('pengaturan')}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition-all ${
                activeTab === 'pengaturan'
                  ? 'text-purple-600 border-b-2 border-purple-600 bg-purple-50'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Shield className="w-5 h-5" />
              Pengaturan
            </button>
          </div>
        </div>

        {/* TAB PROFIL SAYA */}
        {activeTab === 'profil' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Card Foto Profil */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="text-center">
                  <div className="relative inline-block">
                    <div className="w-32 h-32 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white text-4xl font-bold mx-auto overflow-hidden">
                      {tempData.avatar ? (
                        <img src={tempData.avatar} alt="Avatar" className="w-full h-full object-cover" />
                      ) : (
                        userData.name.charAt(0)
                      )}
                    </div>
                    {isEditing && (
                      <label className="absolute bottom-0 right-0 bg-purple-600 rounded-full p-2 cursor-pointer hover:bg-purple-700 transition-colors">
                        <Camera className="w-5 h-5 text-white" />
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>
                  <h2 className="text-xl font-bold text-gray-800 mt-4">{userData.name}</h2>
                  <p className="text-gray-600">{userData.studentId}</p>
                  <p className="text-sm text-gray-500 mt-1">{userData.class}</p>
                  
                  <div className="mt-6 pt-6 border-t">
                    <div className="flex items-center justify-center gap-2 text-gray-600 mb-2">
                      <Calendar className="w-4 h-4" />
                      <span className="text-sm">Bergabung sejak</span>
                    </div>
                    <p className="font-semibold text-gray-800">
                      {new Date(userData.joinDate).toLocaleDateString('id-ID', { 
                        day: 'numeric', 
                        month: 'long', 
                        year: 'numeric' 
                      })}
                    </p>
                  </div>

                  {!isEditing && (
                    <button
                      onClick={handleEdit}
                      className="mt-6 w-full bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 transition-colors flex items-center justify-center gap-2"
                    >
                      <Edit2 className="w-4 h-4" />
                      Edit Profil
                    </button>
                  )}
                </div>
              </div>

              {/* Card Statistik Singkat */}
              <div className="bg-white rounded-lg shadow-md p-6 mt-6">
                <h3 className="font-semibold text-gray-800 mb-4">Statistik Peminjaman</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 text-sm">Total Peminjaman</span>
                    <span className="font-bold text-purple-600">{stats.totalBorrowed}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 text-sm">Sedang Dipinjam</span>
                    <span className="font-bold text-blue-600">{stats.currentlyBorrowing}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 text-sm">Tepat Waktu</span>
                    <span className="font-bold text-green-600">{stats.onTimeReturn}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 text-sm">Terlambat</span>
                    <span className="font-bold text-red-600">{stats.lateReturn}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Card Informasi Detail */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-gray-800">Informasi Detail</h3>
                  {isEditing && (
                    <div className="flex gap-2">
                      <button
                        onClick={handleSave}
                        className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                      >
                        <Save className="w-4 h-4" />
                        Simpan
                      </button>
                      <button
                        onClick={handleCancel}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                      >
                        <X className="w-4 h-4" />
                        Batal
                      </button>
                    </div>
                  )}
                </div>

                <div className="space-y-6">
                  {/* Nama Lengkap */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                      <User className="w-4 h-4" />
                      Nama Lengkap
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={tempData.name}
                        onChange={(e) => setTempData({ ...tempData, name: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    ) : (
                      <p className="text-gray-800 bg-gray-50 px-4 py-2 rounded-lg">{userData.name}</p>
                    )}
                  </div>

                  {/* Email */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                      <Mail className="w-4 h-4" />
                      Email
                    </label>
                    {isEditing ? (
                      <input
                        type="email"
                        value={tempData.email}
                        onChange={(e) => setTempData({ ...tempData, email: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    ) : (
                      <p className="text-gray-800 bg-gray-50 px-4 py-2 rounded-lg">{userData.email}</p>
                    )}
                  </div>

                  {/* No. Telepon */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                      <Phone className="w-4 h-4" />
                      No. Telepon
                    </label>
                    {isEditing ? (
                      <input
                        type="tel"
                        value={tempData.phone}
                        onChange={(e) => setTempData({ ...tempData, phone: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    ) : (
                      <p className="text-gray-800 bg-gray-50 px-4 py-2 rounded-lg">{userData.phone}</p>
                    )}
                  </div>

                  {/* Alamat */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                      <MapPin className="w-4 h-4" />
                      Alamat
                    </label>
                    {isEditing ? (
                      <textarea
                        value={tempData.address}
                        onChange={(e) => setTempData({ ...tempData, address: e.target.value })}
                        rows="3"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    ) : (
                      <p className="text-gray-800 bg-gray-50 px-4 py-2 rounded-lg">{userData.address}</p>
                    )}
                  </div>

                  {/* Info Tambahan */}
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">NIS</label>
                      <p className="text-gray-800 bg-gray-50 px-4 py-2 rounded-lg">{userData.studentId}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">Kelas</label>
                      <p className="text-gray-800 bg-gray-50 px-4 py-2 rounded-lg">{userData.class}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB AKTIVITAS PEMINJAMAN */}
        {activeTab === 'aktivitas' && (
          <div className="space-y-6">
            {/* Statistik Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-purple-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Total Peminjaman</p>
                    <h3 className="text-3xl font-bold text-gray-800">{stats.totalBorrowed}</h3>
                  </div>
                  <BookOpen className="w-10 h-10 text-purple-500" />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Sedang Dipinjam</p>
                    <h3 className="text-3xl font-bold text-gray-800">{stats.currentlyBorrowing}</h3>
                  </div>
                  <Clock className="w-10 h-10 text-blue-500" />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Tepat Waktu</p>
                    <h3 className="text-3xl font-bold text-gray-800">{stats.onTimeReturn}</h3>
                  </div>
                  <Award className="w-10 h-10 text-green-500" />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-red-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Terlambat</p>
                    <h3 className="text-3xl font-bold text-gray-800">{stats.lateReturn}</h3>
                  </div>
                  <Clock className="w-10 h-10 text-red-500" />
                </div>
              </div>
            </div>

            {/* Tabel Riwayat */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="p-6 border-b">
                <h3 className="text-xl font-bold text-gray-800">Riwayat Peminjaman</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b">
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">No</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Judul Buku</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tanggal Pinjam</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tanggal Kembali</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {borrowHistory.map((item, index) => (
                      <tr key={item.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm text-gray-900">{index + 1}</td>
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{item.bookTitle}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{item.borrowDate}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{item.returnDate || '-'}</td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                            item.status === 'Dikembalikan' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-blue-100 text-blue-800'
                          }`}>
                            {item.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB PENGATURAN */}
        {activeTab === 'pengaturan' && (
          <div className="space-y-6">
            {/* Keamanan Akun */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <Key className="w-5 h-5" />
                Keamanan Akun
              </h3>
              
              <div className="space-y-4">
                <button
                  onClick={() => setShowChangePassword(!showChangePassword)}
                  className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Key className="w-5 h-5 text-gray-600" />
                    <div className="text-left">
                      <p className="font-medium text-gray-800">Ubah Password</p>
                      <p className="text-sm text-gray-600">Perbarui password akun Anda</p>
                    </div>
                  </div>
                  <span className="text-purple-600">→</span>
                </button>

                {showChangePassword && (
                  <div className="border-l-4 border-purple-500 bg-purple-50 p-4 rounded space-y-3">
                    <input
                      type="password"
                      placeholder="Password Lama"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                    <input
                      type="password"
                      placeholder="Password Baru"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                    <input
                      type="password"
                      placeholder="Konfirmasi Password Baru"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                    <button className="w-full bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 transition-colors">
                      Simpan Password Baru
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Notifikasi */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <Bell className="w-5 h-5" />
                Pengaturan Notifikasi
              </h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-800">Email Notifikasi</p>
                    <p className="text-sm text-gray-600">Terima notifikasi melalui email</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" defaultChecked />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-800">Pengingat Pengembalian</p>
                    <p className="text-sm text-gray-600">Ingatkan 2 hari sebelum jatuh tempo</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" defaultChecked />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-800">Buku Baru</p>
                    <p className="text-sm text-gray-600">Notifikasi saat ada buku baru</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}