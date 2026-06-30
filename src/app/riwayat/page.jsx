'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function RiwayatPeminjaman() {
  const [currentUser, setCurrentUser] = useState(null)
  const [riwayat, setRiwayat] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('all')
  const router = useRouter()

  useEffect(() => {
    // Check authentication
    const token = localStorage.getItem('auth-token')
    const user = localStorage.getItem('user-data')
    
    if (!token || !user) {
      router.push('/login')
      return
    }

    const userData = JSON.parse(user)
    
    // Ensure user has proper session
    if (!userData.id || !userData.email) {
      localStorage.removeItem('auth-token')
      localStorage.removeItem('user-data')
      router.push('/login')
      return
    }
    
    setCurrentUser(userData)
    loadRiwayat(userData.id)
  }, [router])

  const loadRiwayat = async (userId) => {
    try {
      setLoading(true)
      const response = await fetch(`/api/borrowing?userId=${userId}`)
      if (response.ok) {
        const data = await response.json()
        setRiwayat(data)
      }
    } catch (error) {
      console.error('Error loading riwayat:', error)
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
        description: 'Pengajuan sedang ditinjau admin',
        category: 'pending'
      },
      'approved': {
        text: 'Disetujui - Siap Pickup',
        color: 'bg-green-100 text-green-800 border-green-200',
        icon: '✅',
        description: 'Buku sudah disetujui dan siap diambil di perpustakaan',
        category: 'approved'
      },
      'rejected': {
        text: 'Ditolak',
        color: 'bg-red-100 text-red-800 border-red-200',
        icon: '❌',
        description: 'Pengajuan ditolak oleh admin',
        category: 'rejected'
      },
      'borrowed': {
        text: 'Sedang Dipinjam',
        color: 'bg-blue-100 text-blue-800 border-blue-200',
        icon: '📖',
        description: 'Buku sedang dalam peminjaman',
        category: 'active'
      },
      'returned': {
        text: 'Dikembalikan',
        color: 'bg-gray-100 text-gray-800 border-gray-200',
        icon: '✔️',
        description: 'Buku sudah dikembalikan',
        category: 'completed'
      },
      'overdue': {
        text: 'Terlambat',
        color: 'bg-red-100 text-red-800 border-red-200',
        icon: '⚠️',
        description: 'Buku terlambat dikembalikan',
        category: 'overdue'
      }
    }
    return statusMap[status] || statusMap['pending']
  }

  const filterRiwayat = (status) => {
    switch(status) {
      case 'pending': return riwayat.filter(r => r.status === 'pending')
      case 'approved': return riwayat.filter(r => r.status === 'approved')
      case 'active': return riwayat.filter(r => ['borrowed', 'overdue'].includes(r.status))
      case 'completed': return riwayat.filter(r => r.status === 'returned')
      case 'rejected': return riwayat.filter(r => r.status === 'rejected')
      default: return riwayat
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const calculateDaysRemaining = (dueDate) => {
    const today = new Date()
    const due = new Date(dueDate)
    const diffTime = due - today
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  const filteredRiwayat = filterRiwayat(activeTab)

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">📋 Riwayat Peminjaman</h1>
              <p className="text-gray-600">
                Halo <span className="font-semibold text-gray-900">{currentUser?.name || currentUser?.email?.split('@')[0] || 'User'}</span>, 
                lihat seluruh aktivitas peminjaman buku Anda
              </p>
              <p className="text-sm text-gray-500">{currentUser?.email}</p>
            </div>
            <button
              onClick={() => router.push('/dashboard')}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition duration-200"
            >
              ← Kembali ke Dashboard
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
            <div className="text-2xl mb-1">⏳</div>
            <div className="text-sm font-medium text-yellow-800">Menunggu</div>
            <div className="text-xl font-bold text-yellow-900">
              {riwayat.filter(r => r.status === 'pending').length}
            </div>
          </div>
          
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
            <div className="text-2xl mb-1">✅</div>
            <div className="text-sm font-medium text-green-800">Disetujui</div>
            <div className="text-xl font-bold text-green-900">
              {riwayat.filter(r => r.status === 'approved').length}
            </div>
          </div>
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
            <div className="text-2xl mb-1">📖</div>
            <div className="text-sm font-medium text-blue-800">Dipinjam</div>
            <div className="text-xl font-bold text-blue-900">
              {riwayat.filter(r => ['borrowed', 'overdue'].includes(r.status)).length}
            </div>
          </div>
          
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-center">
            <div className="text-2xl mb-1">✔️</div>
            <div className="text-sm font-medium text-gray-800">Dikembalikan</div>
            <div className="text-xl font-bold text-gray-900">
              {riwayat.filter(r => r.status === 'returned').length}
            </div>
          </div>
          
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
            <div className="text-2xl mb-1">❌</div>
            <div className="text-sm font-medium text-red-800">Ditolak</div>
            <div className="text-xl font-bold text-red-900">
              {riwayat.filter(r => r.status === 'rejected').length}
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex flex-wrap gap-2">
            {[
              { key: 'all', label: 'Semua Riwayat', icon: '📚' },
              { key: 'pending', label: 'Menunggu Persetujuan', icon: '⏳' },
              { key: 'approved', label: 'Siap Pickup', icon: '✅' },
              { key: 'active', label: 'Sedang Dipinjam', icon: '📖' },
              { key: 'completed', label: 'Sudah Dikembalikan', icon: '✔️' },
              { key: 'rejected', label: 'Ditolak', icon: '❌' }
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                  activeTab === tab.key
                    ? 'bg-blue-100 text-blue-700 border-2 border-blue-200'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border-2 border-transparent'
                }`}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Riwayat List */}
        <div className="bg-white rounded-lg shadow-sm">
          {filteredRiwayat.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              <div className="text-6xl mb-4">📚</div>
              <h3 className="text-lg font-medium mb-2">Belum Ada Riwayat</h3>
              <p>Mulai pinjam buku untuk melihat riwayat di sini</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {filteredRiwayat.map((item) => {
                const statusInfo = getStatusInfo(item.status)
                const daysRemaining = item.due_date ? calculateDaysRemaining(item.due_date) : null
                
                return (
                  <div key={item.id} className="p-6 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-start space-x-4">
                          <div className="flex-shrink-0">
                            <div className="w-12 h-16 bg-gray-200 rounded flex items-center justify-center">
                              <span className="text-2xl">📚</span>
                            </div>
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <h4 className="text-lg font-medium text-gray-900 mb-1">
                              {item.book_title || 'Judul Buku'}
                            </h4>
                            <p className="text-sm text-gray-600 mb-2">
                              by {item.book_author || 'Penulis'}
                            </p>
                            
                            {/* Status Badge */}
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusInfo.color} mb-3`}>
                              {statusInfo.icon} {statusInfo.text}
                            </span>
                            
                            <p className="text-sm text-gray-600 mb-3">{statusInfo.description}</p>
                            
                            {/* Dates */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-gray-500">
                              <div>
                                <span className="font-medium">Pengajuan:</span><br/>
                                {formatDate(item.borrow_date || item.created_at)}
                              </div>
                              
                              {item.approved_at && (
                                <div>
                                  <span className="font-medium">Disetujui:</span><br/>
                                  {formatDate(item.approved_at)}
                                </div>
                              )}
                              
                              {item.pickup_date && (
                                <div>
                                  <span className="font-medium">Diambil:</span><br/>
                                  {formatDate(item.pickup_date)}
                                </div>
                              )}
                              
                              {item.due_date && item.status === 'borrowed' && (
                                <div>
                                  <span className="font-medium">Batas Kembali:</span><br/>
                                  <span className={daysRemaining < 0 ? 'text-red-600 font-bold' : daysRemaining <= 3 ? 'text-yellow-600 font-medium' : 'text-green-600'}>
                                    {formatDate(item.due_date)}
                                    {daysRemaining !== null && (
                                      <span className="block">
                                        ({daysRemaining < 0 ? `${Math.abs(daysRemaining)} hari terlambat` : 
                                          daysRemaining === 0 ? 'Jatuh tempo hari ini' :
                                          `${daysRemaining} hari lagi`})
                                      </span>
                                    )}
                                  </span>
                                </div>
                              )}
                            </div>
                            
                            {/* Special Messages */}
                            {item.status === 'approved' && (
                              <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded">
                                <p className="text-sm font-medium text-green-800">
                                  🏢 Buku siap diambil di perpustakaan!
                                </p>
                                <p className="text-sm text-green-700">
                                  Silahkan datang ke perpustakaan untuk mengambil buku Anda.
                                </p>
                              </div>
                            )}
                            
                            {item.status === 'borrowed' && daysRemaining <= 3 && (
                              <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
                                <p className="text-sm font-medium text-yellow-800">
                                  ⏰ Segera kembalikan buku!
                                </p>
                                <p className="text-sm text-yellow-700">
                                  Batas pengembalian {daysRemaining === 0 ? 'hari ini' : `${daysRemaining} hari lagi`}.
                                </p>
                              </div>
                            )}
                            
                            {item.status === 'overdue' && (
                              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded">
                                <p className="text-sm font-medium text-red-800">
                                  ⚠️ Buku terlambat dikembalikan!
                                </p>
                                <p className="text-sm text-red-700">
                                  Segera kembalikan untuk menghindari denda.
                                </p>
                              </div>
                            )}
                            
                            {item.rejection_reason && (
                              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded">
                                <p className="text-sm font-medium text-red-800">
                                  💬 Alasan Penolakan:
                                </p>
                                <p className="text-sm text-red-700">{item.rejection_reason}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}