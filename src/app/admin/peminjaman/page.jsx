'use client'
import { useState, useEffect } from 'react'

export default function AdminPeminjaman() {
  const [peminjaman, setPeminjaman] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('pending')

  useEffect(() => {
    fetchPeminjaman()
  }, [filter])

  const fetchPeminjaman = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/borrowing?role=admin&status=${filter}`)
      const data = await response.json()
      setPeminjaman(data)
    } catch (error) {
      console.error('Error fetching peminjaman:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (borrowingId) => {
    try {
      const response = await fetch('/api/borrowing/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          borrowingId,
          adminId: 1, // TODO: Get from session
          action: 'approve'
        })
      })
      
      const result = await response.json()
      
      if (response.ok) {
        alert(result.message)
        fetchPeminjaman()
      } else {
        alert('Error: ' + result.error)
      }
    } catch (error) {
      console.error('Error approving:', error)
      alert('Error approving peminjaman')
    }
  }

  const handleReject = async (borrowingId) => {
    const reason = prompt('Alasan penolakan:')
    if (!reason) return

    try {
      const response = await fetch('/api/borrowing/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          borrowingId,
          adminId: 1, // TODO: Get from session
          action: 'reject',
          rejectionReason: reason
        })
      })
      
      const result = await response.json()
      
      if (response.ok) {
        alert(result.message)
        fetchPeminjaman()
      } else {
        alert('Error: ' + result.error)
      }
    } catch (error) {
      console.error('Error rejecting:', error)
      alert('Error rejecting peminjaman')
    }
  }

  const handlePickup = async (borrowingId) => {
    try {
      const response = await fetch('/api/borrowing/pickup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          borrowingId,
          librarianId: 1 // TODO: Get from session
        })
      })
      
      const result = await response.json()
      
      if (response.ok) {
        alert(result.message)
        fetchPeminjaman()
      } else {
        alert('Error: ' + result.error)
      }
    } catch (error) {
      console.error('Error processing pickup:', error)
      alert('Error processing pickup')
    }
  }

  const handleReturn = async (borrowingId) => {
    const condition = prompt('Kondisi buku saat dikembalikan:', 'good') || 'good'
    const notes = prompt('Catatan tambahan (opsional):') || ''
    
    try {
      const response = await fetch('/api/borrowing/return', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          borrowingId,
          librarianId: 1, // TODO: Get from session
          condition,
          notes
        })
      })
      
      const result = await response.json()
      
      if (response.ok) {
        alert(`✅ ${result.message}${result.isOverdue ? `\n⚠️ Terlambat ${result.daysLate} hari` : ''}`)
        fetchPeminjaman()
      } else {
        alert('Error: ' + result.error)
      }
    } catch (error) {
      console.error('Error processing return:', error)
      alert('Error processing return')
    }
  }

  const getStatusColor = (status) => {
    const colors = {
      'pending': 'bg-yellow-100 text-yellow-800',
      'approved': 'bg-green-100 text-green-800',
      'rejected': 'bg-red-100 text-red-800',
      'borrowed': 'bg-blue-100 text-blue-800',
      'returned': 'bg-gray-100 text-gray-800'
    }
    return colors[status] || 'bg-gray-100 text-gray-800'
  }

  const getStatusText = (status) => {
    const texts = {
      'pending': 'Menunggu Persetujuan',
      'approved': 'Disetujui - Siap Pickup',
      'rejected': 'Ditolak',
      'borrowed': 'Sedang Dipinjam',
      'returned': 'Dikembalikan'
    }
    return texts[status] || status
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            📚 Manajemen Peminjaman Buku
          </h1>
          
          {/* Filter Tabs */}
          <div className="flex space-x-4 border-b">
            {[
              { key: 'pending', label: 'Menunggu Persetujuan', icon: '⏳' },
              { key: 'approved', label: 'Disetujui', icon: '✅' },
              { key: 'borrowed', label: 'Sedang Dipinjam', icon: '📖' },
              { key: 'returned', label: 'Dikembalikan', icon: '✔️' },
              { key: 'rejected', label: 'Ditolak', icon: '❌' }
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key)}
                className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                  filter === tab.key
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="bg-white rounded-lg shadow-sm">
          {loading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
              <p className="mt-2 text-gray-600">Loading...</p>
            </div>
          ) : peminjaman.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              📭 Tidak ada peminjaman dengan status {getStatusText(filter)}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Peminjam
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Buku
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tanggal Pengajuan
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {peminjaman.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                              <span className="text-sm font-medium text-gray-700">
                                {item.user_name?.charAt(0) || 'U'}
                              </span>
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {item.user_name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {item.user_email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">
                          {item.book_title}
                        </div>
                        <div className="text-sm text-gray-500">
                          {item.book_author}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(item.created_at).toLocaleDateString('id-ID')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(item.status)}`}>
                          {getStatusText(item.status)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                        {item.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleApprove(item.id)}
                              className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-xs"
                            >
                              ✅ Setujui
                            </button>
                            <button
                              onClick={() => handleReject(item.id)}
                              className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-xs"
                            >
                              ❌ Tolak
                            </button>
                          </>
                        )}
                        {item.status === 'approved' && (
                          <button
                            onClick={() => handlePickup(item.id)}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-xs"
                          >
                            📚 Serahkan Buku
                          </button>
                        )}
                        {(item.status === 'borrowed' || item.status === 'overdue') && (
                          <button
                            onClick={() => handleReturn(item.id)}
                            className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-1 rounded text-xs"
                          >
                            📥 Terima Kembali
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}