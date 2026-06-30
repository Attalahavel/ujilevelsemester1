'use client'
import { useState } from 'react'

export default function TestIsolation() {
  const [logs, setLogs] = useState([])
  const [currentUser, setCurrentUser] = useState(null)

  const addLog = (message, type = 'info') => {
    const timestamp = new Date().toLocaleTimeString()
    setLogs(prev => [...prev, { message, type, timestamp }])
    console.log(`[${timestamp}] ${message}`)
  }

  const loginUser = async (email) => {
    try {
      addLog(`🔑 Attempting login for ${email}...`)
      
      const response = await fetch('/api/quick-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      })
      
      const result = await response.json()
      
      if (result.success) {
        localStorage.setItem('auth-token', result.token)
        localStorage.setItem('user-data', JSON.stringify(result.user))
        setCurrentUser(result.user)
        
        addLog(`✅ Login berhasil untuk ${email} (ID: ${result.user.id})`, 'success')
      } else {
        addLog(`❌ Login gagal untuk ${email}: ${result.message}`, 'error')
      }
    } catch (error) {
      addLog(`❌ Login error: ${error.message}`, 'error')
    }
  }

  const borrowBook = async (bookId, bookTitle) => {
    try {
      if (!currentUser) {
        addLog('❌ Please login first!', 'error')
        return
      }

      addLog(`📚 ${currentUser.email} mencoba pinjam "${bookTitle}"...`)

      const response = await fetch('/api/borrow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          bookId: bookId
        })
      })

      const result = await response.json()

      if (response.ok) {
        addLog(`✅ Berhasil ajukan pinjam "${bookTitle}" untuk ${currentUser.email}`, 'success')
        addLog(`📋 Status: ${result.status}`)
      } else {
        addLog(`❌ Gagal pinjam "${bookTitle}": ${result.error}`, 'error')
      }
    } catch (error) {
      addLog(`❌ Borrow error: ${error.message}`, 'error')
    }
  }

  const checkDashboard = async () => {
    try {
      if (!currentUser) {
        addLog('❌ No user logged in', 'error')
        return
      }

      addLog(`📊 Checking dashboard untuk ${currentUser.email} (ID: ${currentUser.id})...`)

      const response = await fetch(`/api/borrowing?userId=${currentUser.id}`)
      const borrowings = await response.json()

      addLog(`📋 ${currentUser.email} memiliki ${borrowings.length} peminjaman:`, 'success')
      
      if (borrowings.length === 0) {
        addLog('   → Tidak ada peminjaman')
      } else {
        borrowings.forEach((borrowing, index) => {
          addLog(`   ${index + 1}. ${borrowing.book_title || 'Unknown'} (${borrowing.status})`)
        })
      }

    } catch (error) {
      addLog(`❌ Dashboard check error: ${error.message}`, 'error')
    }
  }

  const logout = () => {
    localStorage.removeItem('auth-token')
    localStorage.removeItem('user-data')
    setCurrentUser(null)
    addLog('🚪 Logged out successfully', 'success')
  }

  const clearLogs = () => {
    setLogs([])
  }

  const getLogColor = (type) => {
    switch(type) {
      case 'success': return 'text-green-700 bg-green-50 border-green-200'
      case 'error': return 'text-red-700 bg-red-50 border-red-200'
      default: return 'text-blue-700 bg-blue-50 border-blue-200'
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">🧪 Test User Isolation</h1>
          <p className="text-gray-600">Test apakah setiap user memiliki data peminjaman yang terpisah</p>
          {currentUser && (
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded">
              <p className="text-blue-800">
                Current User: <strong>{currentUser.email}</strong> (ID: {currentUser.id})
              </p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Controls */}
          <div className="space-y-4">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold mb-4">👤 User Management</h2>
              <div className="space-y-3">
                <button
                  onClick={() => loginUser('atala@gmail.com')}
                  className="w-full bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded transition duration-200"
                >
                  Login atala@gmail.com
                </button>
                <button
                  onClick={() => loginUser('botol@gmail.com')}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded transition duration-200"
                >
                  Login botol@gmail.com
                </button>
                <button
                  onClick={logout}
                  className="w-full bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded transition duration-200"
                >
                  Logout
                </button>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold mb-4">📚 Actions</h2>
              <div className="space-y-3">
                <button
                  onClick={() => borrowBook(1, 'Harry Potter')}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded transition duration-200"
                >
                  Ajukan Pinjam Harry Potter
                </button>
                <button
                  onClick={() => borrowBook(2, 'Clean Code')}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded transition duration-200"
                >
                  Ajukan Pinjam Clean Code
                </button>
                <button
                  onClick={checkDashboard}
                  className="w-full bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded transition duration-200"
                >
                  📊 Check Dashboard
                </button>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold mb-4">🔗 Quick Links</h2>
              <div className="space-y-3">
                <a
                  href="/dashboard"
                  target="_blank"
                  className="block w-full bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded transition duration-200 text-center"
                >
                  Open Dashboard
                </a>
                <a
                  href="/riwayat"
                  target="_blank"
                  className="block w-full bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded transition duration-200 text-center"
                >
                  Open Riwayat
                </a>
              </div>
            </div>
          </div>

          {/* Logs */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">📋 Test Results</h2>
              <button
                onClick={clearLogs}
                className="text-sm bg-gray-500 hover:bg-gray-600 text-white px-3 py-1 rounded transition duration-200"
              >
                Clear Logs
              </button>
            </div>
            
            <div className="max-h-96 overflow-y-auto space-y-2">
              {logs.length === 0 ? (
                <p className="text-gray-500 italic">Click buttons above to start testing...</p>
              ) : (
                logs.map((log, index) => (
                  <div key={index} className={`p-3 border rounded ${getLogColor(log.type)}`}>
                    <div className="text-sm">
                      <strong>[{log.timestamp}]</strong> {log.message}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 mt-6">
          <h2 className="text-lg font-semibold mb-4">✅ Expected Results</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-green-50 border border-green-200 rounded">
              <h3 className="font-medium text-green-800">User Isolation</h3>
              <p className="text-sm text-green-700">atala@gmail.com hanya lihat peminjaman sendiri</p>
            </div>
            <div className="p-4 bg-green-50 border border-green-200 rounded">
              <h3 className="font-medium text-green-800">Data Separation</h3>
              <p className="text-sm text-green-700">botol@gmail.com tidak melihat data atala@gmail.com</p>
            </div>
            <div className="p-4 bg-green-50 border border-green-200 rounded">
              <h3 className="font-medium text-green-800">Unique ID</h3>
              <p className="text-sm text-green-700">Setiap user punya ID database yang berbeda</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}