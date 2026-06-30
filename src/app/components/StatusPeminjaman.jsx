'use client'
import { useState, useEffect } from 'react'

export default function StatusPeminjaman({ userId }) {
  const [peminjaman, setPeminjaman] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (userId) {
      fetchPeminjaman()
    }
  }, [userId])

  // Auto-refresh setiap 10 detik untuk data terbaru
  useEffect(() => {
    if (userId) {
      const interval = setInterval(() => {
        fetchPeminjaman()
      }, 10000) // 10 seconds

      return () => clearInterval(interval)
    }
  }, [userId])

  const fetchPeminjaman = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/borrowing?userId=${userId}`)
      const data = await response.json()
      setPeminjaman(data)
    } catch (error) {
      console.error('Error fetching peminjaman:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusInfo = (status) => {
    const statusMap = {
      'pending': {
        text: 'Menunggu Persetujuan',
        color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
        icon: '⏳',
        description: 'Pengajuan Anda sedang ditinjau oleh admin'
      },
      'approved': {
        text: 'Disetujui - Siap Pickup',
        color: 'bg-green-100 text-green-800 border-green-200',
        icon: '✅',
        description: 'Buku sudah disetujui! Silahkan ambil di perpustakaan'
      },
      'rejected': {
        text: 'Ditolak',
        color: 'bg-red-100 text-red-800 border-red-200',
        icon: '❌',
        description: 'Pengajuan ditolak oleh admin'
      },
      'borrowed': {
        text: 'Sedang Dipinjam',
        color: 'bg-blue-100 text-blue-800 border-blue-200',
        icon: '📖',
        description: 'Buku sedang Anda pinjam'
      },
      'returned': {
        text: 'Dikembalikan',
        color: 'bg-gray-100 text-gray-800 border-gray-200',
        icon: '✔️',
        description: 'Buku sudah dikembalikan'
      },
      'overdue': {
        text: 'Terlambat',
        color: 'bg-red-100 text-red-800 border-red-200',
        icon: '⚠️',
        description: 'Buku terlambat dikembalikan'
      }
    }
    return statusMap[status] || statusMap['pending']
  }

  const getProgressStep = (status) => {
    const steps = ['pending', 'approved', 'borrowed', 'returned']
    const currentIndex = steps.indexOf(status)
    return currentIndex >= 0 ? currentIndex + 1 : 1
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            <div className="h-16 bg-gray-200 rounded"></div>
            <div className="h-16 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
        📋 Status Peminjaman Anda
      </h3>

      {peminjaman.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <div className="text-4xl mb-2">📚</div>
          <p>Belum ada peminjaman</p>
          <p className="text-sm">Mulai pinjam buku sekarang!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {peminjaman.slice(0, 3).map((item) => {
            const statusInfo = getStatusInfo(item.status)
            const progressStep = getProgressStep(item.status)
            
            return (
              <div key={item.id} className={`border rounded-lg p-4 ${statusInfo.color.replace('bg-', 'border-').replace('text-', 'border-')}`}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <span className="text-lg mr-2">{statusInfo.icon}</span>
                      <h4 className="font-medium text-gray-900">{item.book_title}</h4>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{item.book_author}</p>
                    
                    {/* Status Badge */}
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusInfo.color}`}>
                      {statusInfo.text}
                    </span>
                    
                    <p className="text-sm text-gray-500 mt-2">{statusInfo.description}</p>
                    
                    {/* Progress Bar */}
                    {item.status !== 'rejected' && (
                      <div className="mt-3">
                        <div className="flex items-center text-xs text-gray-500 mb-1">
                          <span>Pengajuan</span>
                          <div className="flex-1 mx-2">
                            <div className="w-full bg-gray-200 rounded-full h-1">
                              <div 
                                className="bg-blue-600 h-1 rounded-full transition-all duration-300" 
                                style={{ width: `${(progressStep / 4) * 100}%` }}
                              ></div>
                            </div>
                          </div>
                          <span>Selesai</span>
                        </div>
                      </div>
                    )}
                    
                    {/* Action Items */}
                    {item.status === 'approved' && (
                      <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded">
                        <p className="text-sm font-medium text-green-800">
                          🏢 Langkah Selanjutnya:
                        </p>
                        <p className="text-sm text-green-700">
                          Datang ke perpustakaan untuk mengambil buku Anda
                        </p>
                      </div>
                    )}
                    
                    {item.status === 'borrowed' && (
                      <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded">
                        <p className="text-sm font-medium text-blue-800">
                          📅 Batas Pengembalian:
                        </p>
                        <p className="text-sm text-blue-700">
                          {new Date(item.due_date).toLocaleDateString('id-ID', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </p>
                      </div>
                    )}
                    
                    {item.rejection_reason && (
                      <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded">
                        <p className="text-sm font-medium text-red-800">
                          💬 Alasan Penolakan:
                        </p>
                        <p className="text-sm text-red-700">{item.rejection_reason}</p>
                      </div>
                    )}
                  </div>
                  
                  <div className="text-xs text-gray-500">
                    {new Date(item.created_at).toLocaleDateString('id-ID')}
                  </div>
                </div>
              </div>
            )
          })}
          
          {peminjaman.length > 3 && (
            <div className="text-center pt-4">
              <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                Lihat Semua Peminjaman ({peminjaman.length})
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}