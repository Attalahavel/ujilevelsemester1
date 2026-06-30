"use client";

import React, { useState, useEffect } from 'react';
import { 
  User, Mail, Calendar, Award, BookOpen, Settings, 
  LogOut, Camera, Edit3, Save, X, Shield, Clock,
  Star, Trophy, Target
} from 'lucide-react';
import { UserIdManager } from '../utils/userIdManager';

export default function ProfilePage({ userData, onLogout }) {
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    name: userData?.name || 'Guest User',
    email: userData?.email || 'guest@example.com', 
    memberType: userData?.memberType || 'Basic',
    joinDate: userData?.joinDate || '2024-01-15',
    avatar: userData?.avatar || userData?.name?.charAt(0)?.toUpperCase() || 'G',
    bio: 'Suka membaca buku tentang teknologi dan pengembangan diri.',
    phone: '+62 812 3456 7890',
    address: 'Jakarta, Indonesia',
    favoriteGenre: 'Programming, Self-Help'
  });

  const [tempData, setTempData] = useState(profileData);
  const [stats, setStats] = useState({
    totalBorrowed: 0,
    currentBorrowed: 0,
    completed: 0,
    overdue: 0
  });

  // Fetch user statistics
  useEffect(() => {
    fetchUserStats();
  }, []);

  const fetchUserStats = async () => {
    try {
      const userId = UserIdManager.getUserId();
      const response = await fetch(`/api/borrowing?userId=${userId}`);
      
      if (response.ok) {
        const borrowings = await response.json();
        const borrowingArray = Array.isArray(borrowings) ? borrowings : [];
        
        setStats({
          totalBorrowed: borrowingArray.length,
          currentBorrowed: borrowingArray.filter(b => b.status === 'borrowed').length,
          completed: borrowingArray.filter(b => b.status === 'returned').length,
          overdue: borrowingArray.filter(b => b.status === 'overdue').length
        });
      }
    } catch (error) {
      console.error('Error fetching user stats:', error);
    }
  };

  const handleEdit = () => {
    setTempData(profileData);
    setIsEditing(true);
  };

  const handleSave = () => {
    setProfileData(tempData);
    setIsEditing(false);
    // TODO: Save to API
    console.log('Saving profile data:', tempData);
  };

  const handleCancel = () => {
    setTempData(profileData);
    setIsEditing(false);
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setTempData({ ...tempData, avatar: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const achievements = [
    { icon: <BookOpen className="w-5 h-5" />, title: 'Bookworm', description: 'Meminjam 10+ buku', earned: stats.totalBorrowed >= 10 },
    { icon: <Star className="w-5 h-5" />, title: 'Consistent Reader', description: 'Aktif 30 hari', earned: true },
    { icon: <Trophy className="w-5 h-5" />, title: 'Punctual', description: 'Tidak pernah terlambat', earned: stats.overdue === 0 },
    { icon: <Target className="w-5 h-5" />, title: 'Goal Achiever', description: 'Selesai 5+ buku', earned: stats.completed >= 5 }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Profile Header */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {/* Cover Image */}
        <div className="h-32 bg-gradient-to-r from-indigo-600 to-purple-600"></div>
        
        {/* Profile Info */}
        <div className="relative px-6 pb-6">
          {/* Avatar */}
          <div className="relative -mt-16 mb-4">
            <div className="relative inline-block">
              {typeof tempData.avatar === 'string' && tempData.avatar.startsWith('data:') ? (
                <img 
                  src={tempData.avatar} 
                  alt="Avatar"
                  className="w-32 h-32 rounded-full border-4 border-white object-cover"
                />
              ) : (
                <div className="w-32 h-32 bg-indigo-600 text-white rounded-full border-4 border-white flex items-center justify-center text-4xl font-bold">
                  {tempData.avatar}
                </div>
              )}
              
              {isEditing && (
                <label className="absolute bottom-0 right-0 bg-indigo-600 text-white p-2 rounded-full cursor-pointer hover:bg-indigo-700 transition">
                  <Camera className="w-4 h-4" />
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          {/* Edit Actions */}
          <div className="absolute top-4 right-4 space-x-2">
            {isEditing ? (
              <>
                <button 
                  onClick={handleSave}
                  className="bg-green-600 text-white p-2 rounded-lg hover:bg-green-700 transition"
                >
                  <Save className="w-4 h-4" />
                </button>
                <button 
                  onClick={handleCancel}
                  className="bg-gray-600 text-white p-2 rounded-lg hover:bg-gray-700 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </>
            ) : (
              <button 
                onClick={handleEdit}
                className="bg-indigo-600 text-white p-2 rounded-lg hover:bg-indigo-700 transition"
              >
                <Edit3 className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Basic Info */}
          <div className="space-y-4">
            {isEditing ? (
              <div className="space-y-3">
                <input
                  type="text"
                  value={tempData.name}
                  onChange={(e) => setTempData({...tempData, name: e.target.value})}
                  className="text-2xl font-bold bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 w-full focus:ring-2 focus:ring-indigo-500 outline-none"
                />
                <input
                  type="email"
                  value={tempData.email}
                  onChange={(e) => setTempData({...tempData, email: e.target.value})}
                  className="text-gray-600 bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 w-full focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
            ) : (
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{profileData.name}</h1>
                <p className="text-gray-600 flex items-center gap-1">
                  <Mail className="w-4 h-4" />
                  {profileData.email}
                </p>
              </div>
            )}

            <div className="flex items-center gap-4 text-sm text-gray-600">
              <span className="flex items-center gap-1">
                <Shield className="w-4 h-4" />
                {profileData.memberType} Member
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                Bergabung {new Date(profileData.joinDate).toLocaleDateString('id-ID')}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                ID: {UserIdManager.getUserId().substring(0, 20)}...
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200">
          <div className="text-2xl font-bold text-blue-600">{stats.totalBorrowed}</div>
          <div className="text-sm text-gray-600">Total Peminjaman</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200">
          <div className="text-2xl font-bold text-green-600">{stats.currentBorrowed}</div>
          <div className="text-sm text-gray-600">Sedang Dipinjam</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200">
          <div className="text-2xl font-bold text-purple-600">{stats.completed}</div>
          <div className="text-sm text-gray-600">Selesai Dibaca</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200">
          <div className="text-2xl font-bold text-orange-600">{stats.overdue}</div>
          <div className="text-sm text-gray-600">Terlambat</div>
        </div>
      </div>

      {/* Personal Info */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Informasi Personal</h2>
        
        {isEditing ? (
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
              <textarea
                value={tempData.bio}
                onChange={(e) => setTempData({...tempData, bio: e.target.value})}
                rows={3}
                className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Telepon</label>
              <input
                type="text"
                value={tempData.phone}
                onChange={(e) => setTempData({...tempData, phone: e.target.value})}
                className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Alamat</label>
              <input
                type="text"
                value={tempData.address}
                onChange={(e) => setTempData({...tempData, address: e.target.value})}
                className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Genre Favorit</label>
              <input
                type="text"
                value={tempData.favoriteGenre}
                onChange={(e) => setTempData({...tempData, favoriteGenre: e.target.value})}
                className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div>
                <h3 className="font-medium text-gray-900">Bio</h3>
                <p className="text-gray-600">{profileData.bio}</p>
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Telepon</h3>
                <p className="text-gray-600">{profileData.phone}</p>
              </div>
            </div>
            <div className="space-y-3">
              <div>
                <h3 className="font-medium text-gray-900">Alamat</h3>
                <p className="text-gray-600">{profileData.address}</p>
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Genre Favorit</h3>
                <p className="text-gray-600">{profileData.favoriteGenre}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Achievements */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Pencapaian</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {achievements.map((achievement, index) => (
            <div key={index} className={`p-4 rounded-lg border-2 ${
              achievement.earned 
                ? 'border-green-200 bg-green-50' 
                : 'border-gray-200 bg-gray-50'
            }`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 ${
                achievement.earned ? 'bg-green-600 text-white' : 'bg-gray-400 text-white'
              }`}>
                {achievement.icon}
              </div>
              <h3 className="font-medium text-gray-900">{achievement.title}</h3>
              <p className="text-sm text-gray-600">{achievement.description}</p>
              {achievement.earned && (
                <span className="inline-block mt-1 px-2 py-1 bg-green-100 text-green-800 text-xs rounded">
                  Tercapai
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Pengaturan Akun</h2>
        <div className="space-y-3">
          <button className="w-full flex items-center gap-3 p-3 text-left hover:bg-gray-50 rounded-lg transition">
            <Settings className="w-5 h-5 text-gray-400" />
            <div>
              <div className="font-medium text-gray-900">Pengaturan Akun</div>
              <div className="text-sm text-gray-600">Kelola password dan keamanan</div>
            </div>
          </button>
          
          <button 
            onClick={onLogout}
            className="w-full flex items-center gap-3 p-3 text-left hover:bg-red-50 rounded-lg transition text-red-600"
          >
            <LogOut className="w-5 h-5" />
            <div>
              <div className="font-medium">Logout</div>
              <div className="text-sm">Keluar dari akun Anda</div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}