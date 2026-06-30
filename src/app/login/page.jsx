"use client"

import React, { useState } from 'react';
import { BookOpen, Mail, Lock, Eye, EyeOff, ArrowLeft, User, Phone, Shield } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function AuthWithGuardAccess() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    phone: '',
    confirmPassword: ''
  });
  
  const router = useRouter();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
  
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(formData),
    });

    const result = await response.json();

    if (response.ok) {
      // Login/Register berhasil
      if (isLogin) {
        // Simpan token dan data user ke localStorage DAN cookies
        localStorage.setItem('auth_token', result.token);
        localStorage.setItem('logged_in_user_id', result.user.id);
        localStorage.setItem('logged_in_user_data', JSON.stringify(result.user));
        
        // Simpan token ke cookies juga untuk middleware
        document.cookie = `auth_token=${result.token}; path=/; max-age=86400; SameSite=Lax`;
        
        console.log('✅ User logged in:', result.user.name);
        
        // Redirect berdasarkan role
        const userRole = result.user.role;
        alert(`Login berhasil! Mengarahkan ke dashboard ${userRole}...`);
        
        if (userRole === 'admin' || userRole === 'librarian') {
          window.location.href = '/dashboard-admin';
        } else if (userRole === 'guard') {
          window.location.href = '/guard';
        } else {
          window.location.href = '/dashboard-siswa'; // user/siswa
        }
      } else {
        alert('Registrasi berhasil! Silakan login.');
        setIsLogin(true);
        setFormData({ email: '', password: '', name: '', phone: '', confirmPassword: '' });
      }
    } else {
      alert(result.message || 'Terjadi kesalahan');
    }
  } catch (error) {
    alert('Terjadi kesalahan pada jaringan');
  }
};
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-950 flex items-center justify-center p-4">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }}></div>
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo & Back Button */}
        <div className="text-center mb-8">
          <button 
            onClick={() => window.history.back()}
            className="inline-flex items-center gap-2 text-white hover:text-blue-200 transition mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            Kembali ke Beranda
          </button>
          
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="w-14 h-14 bg-white rounded-xl flex items-center justify-center shadow-xl">
              <BookOpen className="w-8 h-8 text-blue-900" />
            </div>
            <div className="text-left">
              <h1 className="text-2xl font-bold text-white">STARPUS</h1>
              <p className="text-blue-200 text-sm">Knowledge for Everyone</p>
            </div>
          </div>
        </div>

        {/* Auth Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          {/* Tab Switcher */}
          <div className="flex gap-2 mb-8 bg-gray-100 p-1 rounded-lg">
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-3 rounded-lg font-semibold transition ${isLogin ? 'bg-white text-blue-900 shadow-md' : 'text-gray-600 hover:text-gray-900'}`}
            >
              Login
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-3 rounded-lg font-semibold transition ${!isLogin ? 'bg-white text-blue-900 shadow-md' : 'text-gray-600 hover:text-gray-900'}`}
            >
              Register
            </button>
          </div>

          {/* Form Title */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {isLogin ? 'Selamat Datang Kembali!' : 'Buat Akun Baru'}
            </h2>
            <p className="text-gray-600">
              {isLogin ? 'Masuk untuk mengakses perpustakaan digital' : 'Daftar dan mulai perjalanan literasi Anda'}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Nama (Register) */}
            {!isLogin && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Nama Lengkap</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Masukkan nama lengkap" className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-900 focus:border-transparent outline-none transition" />
                </div>
              </div>
            )}

            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="nama@email.com" className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-900 focus:border-transparent outline-none transition" />
              </div>
            </div>

            {/* Phone (Register) */}
            {!isLogin && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Nomor Telepon</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input type="tel" name="phone" value={formData.phone} onChange={handleChange} placeholder="08xx xxxx xxxx" className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-900 focus:border-transparent outline-none transition" />
                </div>
              </div>
            )}

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input type={showPassword ? 'text' : 'password'} name="password" value={formData.password} onChange={handleChange} placeholder="Masukkan password" className="w-full pl-11 pr-11 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-900 focus:border-transparent outline-none transition" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Confirm Password (Register) */}
            {!isLogin && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Konfirmasi Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input type={showPassword ? 'text' : 'password'} name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} placeholder="Konfirmasi password" className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-900 focus:border-transparent outline-none transition" />
                </div>
              </div>
            )}

            {/* Remember & Forgot (Login) */}
            {isLogin && (
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 text-blue-900 border-gray-300 rounded focus:ring-blue-900" />
                  <span className="text-sm text-gray-700">Ingat saya</span>
                </label>
                <button type="button" className="text-sm text-blue-900 hover:text-blue-800 font-semibold">Lupa Password?</button>
              </div>
            )}

            {/* Submit */}
            <button type="submit" className="w-full bg-blue-900 text-white py-3 rounded-lg font-semibold hover:bg-blue-800 transition shadow-lg hover:shadow-xl">
              {isLogin ? 'Masuk' : 'Daftar Sekarang'}
            </button>
          </form>

          {/* Social Login & Switch Mode */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-300"></div></div>
            <div className="relative flex justify-center text-sm"><span className="px-4 bg-white text-gray-500">Atau lanjutkan dengan</span></div>
          </div>
          <div className="grid grid-cols-2 gap-3 mb-6">
            <button type="button" className="flex items-center justify-center gap-2 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
              <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" /><span className="font-medium text-gray-700">Google</span>
            </button>
            <button type="button" className="flex items-center justify-center gap-2 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
              <img src="https://www.facebook.com/favicon.ico" alt="Facebook" className="w-5 h-5" /><span className="font-medium text-gray-700">Facebook</span>
            </button>
          </div>

          <div className="text-center">
            <p className="text-gray-600">
              {isLogin ? 'Belum punya akun?' : 'Sudah punya akun?'}{' '}
              <button onClick={() => setIsLogin(!isLogin)} className="text-blue-900 hover:text-blue-800 font-semibold">
                {isLogin ? 'Daftar sekarang' : 'Masuk di sini'}
              </button>
            </p>
          </div>
        </div>

        {/* Benefits */}
        <div className="mt-8 bg-white/10 backdrop-blur-sm rounded-xl p-6 text-white">
          <h3 className="font-bold text-lg mb-4">Keuntungan Menjadi Anggota:</h3>
          <ul className="space-y-2 text-sm">
            <li className="flex items-start gap-2"><span className="text-green-400 mt-0.5">✓</span><span>Akses ke 50,000+ koleksi buku digital</span></li>
            <li className="flex items-start gap-2"><span className="text-green-400 mt-0.5">✓</span><span>Pinjam hingga 5 buku secara bersamaan</span></li>
            <li className="flex items-start gap-2"><span className="text-green-400 mt-0.5">✓</span><span>Akses gratis ke seminar dan workshop</span></li>
            <li className="flex items-start gap-2"><span className="text-green-400 mt-0.5">✓</span><span>Notifikasi buku baru dan rekomendasi personal</span></li>
          </ul>
        </div>
      </div>
    </div>
  );
}