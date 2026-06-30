"use client";

import React, { useState } from 'react';
import { 
  Settings, Save, RefreshCw, Database, 
  Shield, Mail, Globe, Bell, Key,
  AlertTriangle, CheckCircle, Info
} from 'lucide-react';

export default function SettingsManagement() {
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState({
    siteName: 'Perpustakaan Digital STARPUS',
    siteDescription: 'Knowledge for Everyone',
    maxBorrowLimit: 5,
    borrowDuration: 14,
    overdueFine: 1000,
    autoApproval: false,
    emailNotifications: true,
    maintenanceMode: false
  });

  const [loading, setLoading] = useState(false);

  const handleSaveSettings = async () => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      alert('Pengaturan berhasil disimpan!');
    } catch (error) {
      alert('Gagal menyimpan pengaturan');
    } finally {
      setLoading(false);
    }
  };

  const handleBackupDatabase = async () => {
    setLoading(true);
    try {
      // Simulate backup
      await new Promise(resolve => setTimeout(resolve, 2000));
      alert('Backup database berhasil!');
    } catch (error) {
      alert('Gagal backup database');
    } finally {
      setLoading(false);
    }
  };

  const handleResetSystem = async () => {
    if (confirm('Yakin ingin reset sistem? Tindakan ini tidak dapat dibatalkan!')) {
      setLoading(true);
      try {
        await new Promise(resolve => setTimeout(resolve, 1500));
        alert('Sistem berhasil direset!');
      } catch (error) {
        alert('Gagal reset sistem');
      } finally {
        setLoading(false);
      }
    }
  };

  const tabs = [
    { key: 'general', label: 'Umum', icon: <Settings className="w-4 h-4" /> },
    { key: 'borrowing', label: 'Peminjaman', icon: <Database className="w-4 h-4" /> },
    { key: 'notifications', label: 'Notifikasi', icon: <Bell className="w-4 h-4" /> },
    { key: 'security', label: 'Keamanan', icon: <Shield className="w-4 h-4" /> },
    { key: 'system', label: 'Sistem', icon: <RefreshCw className="w-4 h-4" /> }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Pengaturan Sistem</h2>
        <button
          onClick={handleSaveSettings}
          disabled={loading}
          className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition flex items-center gap-2 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {loading ? 'Menyimpan...' : 'Simpan Pengaturan'}
        </button>
      </div>

      <div className="grid md:grid-cols-4 gap-6">
        {/* Sidebar Tabs */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <nav className="space-y-2">
            {tabs.map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition ${
                  activeTab === tab.key
                    ? 'bg-red-50 text-red-600 border border-red-200'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Settings Content */}
        <div className="md:col-span-3 bg-white rounded-lg border border-gray-200 p-6">
          {/* General Settings */}
          {activeTab === 'general' && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-gray-900">Pengaturan Umum</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nama Situs</label>
                  <input
                    type="text"
                    value={settings.siteName}
                    onChange={(e) => setSettings({...settings, siteName: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi Situs</label>
                  <textarea
                    value={settings.siteDescription}
                    onChange={(e) => setSettings({...settings, siteDescription: e.target.value})}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
                  />
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="maintenanceMode"
                    checked={settings.maintenanceMode}
                    onChange={(e) => setSettings({...settings, maintenanceMode: e.target.checked})}
                    className="mr-2"
                  />
                  <label htmlFor="maintenanceMode" className="text-sm font-medium text-gray-700">
                    Mode Maintenance
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Borrowing Settings */}
          {activeTab === 'borrowing' && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-gray-900">Pengaturan Peminjaman</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Batas Maksimal Peminjaman</label>
                  <input
                    type="number"
                    value={settings.maxBorrowLimit}
                    onChange={(e) => setSettings({...settings, maxBorrowLimit: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
                  />
                  <p className="text-sm text-gray-500 mt-1">Jumlah buku maksimal yang dapat dipinjam per user</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Durasi Peminjaman (hari)</label>
                  <input
                    type="number"
                    value={settings.borrowDuration}
                    onChange={(e) => setSettings({...settings, borrowDuration: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Denda Keterlambatan (Rp)</label>
                  <input
                    type="number"
                    value={settings.overdueFine}
                    onChange={(e) => setSettings({...settings, overdueFine: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
                  />
                  <p className="text-sm text-gray-500 mt-1">Denda per hari keterlambatan</p>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="autoApproval"
                    checked={settings.autoApproval}
                    onChange={(e) => setSettings({...settings, autoApproval: e.target.checked})}
                    className="mr-2"
                  />
                  <label htmlFor="autoApproval" className="text-sm font-medium text-gray-700">
                    Approval Otomatis
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Notifications Settings */}
          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-gray-900">Pengaturan Notifikasi</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div>
                    <h4 className="font-medium text-gray-900">Email Notifications</h4>
                    <p className="text-sm text-gray-500">Kirim notifikasi via email</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.emailNotifications}
                    onChange={(e) => setSettings({...settings, emailNotifications: e.target.checked})}
                    className="toggle"
                  />
                </div>
                
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start">
                    <Info className="w-5 h-5 text-blue-600 mt-0.5 mr-3" />
                    <div>
                      <h4 className="font-medium text-blue-900">Jenis Notifikasi</h4>
                      <ul className="text-sm text-blue-700 mt-2 space-y-1">
                        <li>• Pengajuan peminjaman baru</li>
                        <li>• Pengingat jatuh tempo</li>
                        <li>• Konfirmasi pengembalian</li>
                        <li>• Notifikasi denda</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Security Settings */}
          {activeTab === 'security' && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-gray-900">Pengaturan Keamanan</h3>
              
              <div className="space-y-4">
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-start">
                    <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5 mr-3" />
                    <div>
                      <h4 className="font-medium text-yellow-900">Keamanan Sistem</h4>
                      <p className="text-sm text-yellow-700 mt-1">
                        Pastikan untuk menggunakan password yang kuat dan update sistem secara berkala.
                      </p>
                    </div>
                  </div>
                </div>
                
                <button className="w-full flex items-center gap-3 p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-red-500 hover:bg-red-50 transition">
                  <Key className="w-6 h-6 text-red-600" />
                  <span className="font-medium text-gray-700">Ubah Password Admin</span>
                </button>
              </div>
            </div>
          )}

          {/* System Settings */}
          {activeTab === 'system' && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-gray-900">Pengaturan Sistem</h3>
              
              <div className="space-y-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-start">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 mr-3" />
                    <div>
                      <h4 className="font-medium text-green-900">Status Sistem</h4>
                      <p className="text-sm text-green-700 mt-1">
                        Sistem berjalan normal. Terakhir update: {new Date().toLocaleDateString('id-ID')}
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <button
                    onClick={handleBackupDatabase}
                    disabled={loading}
                    className="flex items-center gap-3 p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition disabled:opacity-50"
                  >
                    <Database className="w-6 h-6 text-blue-600" />
                    <span className="font-medium text-gray-700">Backup Database</span>
                  </button>
                  
                  <button
                    onClick={handleResetSystem}
                    disabled={loading}
                    className="flex items-center gap-3 p-4 border-2 border-dashed border-red-300 rounded-lg hover:border-red-500 hover:bg-red-50 transition disabled:opacity-50"
                  >
                    <RefreshCw className="w-6 h-6 text-red-600" />
                    <span className="font-medium text-red-700">Reset Sistem</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}