'use client'
import { useState } from 'react'

export default function ProfileEditor({ currentUser, onUpdate }) {
  const [isEditing, setIsEditing] = useState(false)
  const [newName, setNewName] = useState(currentUser?.name || '')
  const [loading, setLoading] = useState(false)

  const handleUpdateName = async () => {
    if (!newName.trim()) {
      alert('Nama tidak boleh kosong')
      return
    }

    try {
      setLoading(true)
      const response = await fetch('/api/update-user-name', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          newName: newName.trim()
        })
      })

      const result = await response.json()

      if (result.success) {
        // Update localStorage
        const updatedUser = { ...currentUser, name: result.user.name }
        localStorage.setItem('user-data', JSON.stringify(updatedUser))
        
        // Notify parent component
        onUpdate && onUpdate(updatedUser)
        
        alert(result.message)
        setIsEditing(false)
      } else {
        alert('Error: ' + result.message)
      }
    } catch (error) {
      alert('Error: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  if (isEditing) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">✏️ Edit Profile</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nama Lengkap
            </label>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Masukkan nama lengkap"
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email (tidak dapat diubah)
            </label>
            <input
              type="email"
              value={currentUser?.email || ''}
              disabled
              className="w-full border border-gray-300 rounded-md px-3 py-2 bg-gray-100 text-gray-500"
            />
          </div>

          <div className="flex space-x-3">
            <button
              onClick={handleUpdateName}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-4 py-2 rounded transition duration-200"
            >
              {loading ? 'Menyimpan...' : '💾 Simpan'}
            </button>
            <button
              onClick={() => {
                setIsEditing(false)
                setNewName(currentUser?.name || '')
              }}
              className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded transition duration-200"
            >
              ❌ Batal
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h3 className="text-lg font-medium text-gray-900 mb-4">👤 Profile</h3>
      <div className="space-y-3">
        <div>
          <span className="text-sm font-medium text-gray-700">Nama:</span>
          <p className="text-lg font-semibold text-gray-900">
            {currentUser?.name || currentUser?.email?.split('@')[0] || 'User'}
          </p>
        </div>
        
        <div>
          <span className="text-sm font-medium text-gray-700">Email:</span>
          <p className="text-gray-600">{currentUser?.email}</p>
        </div>
        
        <div>
          <span className="text-sm font-medium text-gray-700">User ID:</span>
          <p className="text-xs text-gray-500">{currentUser?.id}</p>
        </div>

        <button
          onClick={() => setIsEditing(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded transition duration-200"
        >
          ✏️ Edit Nama
        </button>
      </div>
    </div>
  )
}