'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('books');
  const [books, setBooks] = useState([]);
  const [users, setUsers] = useState([]);
  const [borrowings, setBorrowings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const router = useRouter();

  // Form states
  const [bookForm, setBookForm] = useState({
    title: '',
    author: '',
    category_id: 1,
    isbn: '',
    publisher: '',
    publication_year: new Date().getFullYear(),
    description: '',
    stock: 1,
    location: ''
  });

  useEffect(() => {
    // Check if user is admin
    const token = localStorage.getItem('auth-token');
    const user = localStorage.getItem('user-data');
    
    if (!token || !user) {
      router.push('/login');
      return;
    }

    const userData = JSON.parse(user);
    if (userData.role !== 'admin') {
      router.push('/dashboard?error=access-denied');
      return;
    }

    setCurrentUser(userData);
    loadData();
  }, [router]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load books
      const booksResponse = await fetch('/api/books');
      if (booksResponse.ok) {
        const booksData = await booksResponse.json();
        setBooks(booksData);
      }

      // Load users
      const usersResponse = await fetch('/api/users');
      if (usersResponse.ok) {
        const usersData = await usersResponse.json();
        setUsers(usersData);
      }

      // Load borrowings
      const borrowingsResponse = await fetch('/api/borrowing?role=admin');
      if (borrowingsResponse.ok) {
        const borrowingsData = await borrowingsResponse.json();
        setBorrowings(borrowingsData);
      }

    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddBook = async (e) => {
    e.preventDefault();
    
    try {
      const response = await fetch('/api/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...bookForm,
          available_stock: bookForm.stock
        })
      });

      if (response.ok) {
        alert('Buku berhasil ditambahkan!');
        setBookForm({
          title: '',
          author: '',
          category_id: 1,
          isbn: '',
          publisher: '',
          publication_year: new Date().getFullYear(),
          description: '',
          stock: 1,
          location: ''
        });
        loadData();
      } else {
        const error = await response.json();
        alert('Error: ' + error.error);
      }

    } catch (error) {
      alert('Error adding book: ' + error.message);
    }
  };

  const handleDeleteBook = async (bookId) => {
    if (!confirm('Yakin ingin menghapus buku ini?')) return;

    try {
      const response = await fetch(`/api/books/${bookId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        alert('Buku berhasil dihapus!');
        loadData();
      } else {
        alert('Error menghapus buku');
      }
    } catch (error) {
      alert('Error: ' + error.message);
    }
  };

  const handleUpdateUserRole = async (userId, newRole) => {
    try {
      const response = await fetch(`/api/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole })
      });

      if (response.ok) {
        alert('Role user berhasil diubah!');
        loadData();
      } else {
        alert('Error mengubah role user');
      }
    } catch (error) {
      alert('Error: ' + error.message);
    }
  };

  const handleBorrowingAction = async (borrowingId, action, notes = '') => {
    try {
      const response = await fetch(`/api/borrowing/${borrowingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, adminNotes: notes })
      });

      if (response.ok) {
        const result = await response.json();
        alert(result.message);
        loadData(); // Refresh data
      } else {
        const error = await response.json();
        alert('Error: ' + error.error);
      }
    } catch (error) {
      alert('Error: ' + error.message);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'pending': { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Menunggu Persetujuan' },
      'approved': { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Disetujui' },
      'ready_pickup': { bg: 'bg-purple-100', text: 'text-purple-800', label: 'Siap Diambil' },
      'borrowed': { bg: 'bg-green-100', text: 'text-green-800', label: 'Dipinjam' },
      'returned': { bg: 'bg-gray-100', text: 'text-gray-800', label: 'Dikembalikan' },
      'rejected': { bg: 'bg-red-100', text: 'text-red-800', label: 'Ditolak' }
    };

    const config = statusConfig[status] || statusConfig['pending'];
    return (
      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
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
              <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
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

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('books')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'books'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              📚 Kelola Buku
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'users'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              👥 Kelola User
            </button>
            <button
              onClick={() => setActiveTab('borrowings')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'borrowings'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              📖 Kelola Peminjaman
            </button>
          </nav>
        </div>

        {/* Content */}
        <div className="mt-6">
          {activeTab === 'books' && (
            <div className="space-y-6">
              {/* Add Book Form */}
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Tambah Buku Baru</h3>
                <form onSubmit={handleAddBook} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Judul Buku</label>
                    <input
                      type="text"
                      required
                      value={bookForm.title}
                      onChange={(e) => setBookForm({...bookForm, title: e.target.value})}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Penulis</label>
                    <input
                      type="text"
                      required
                      value={bookForm.author}
                      onChange={(e) => setBookForm({...bookForm, author: e.target.value})}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">ISBN</label>
                    <input
                      type="text"
                      value={bookForm.isbn}
                      onChange={(e) => setBookForm({...bookForm, isbn: e.target.value})}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Penerbit</label>
                    <input
                      type="text"
                      value={bookForm.publisher}
                      onChange={(e) => setBookForm({...bookForm, publisher: e.target.value})}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Tahun Terbit</label>
                    <input
                      type="number"
                      value={bookForm.publication_year}
                      onChange={(e) => setBookForm({...bookForm, publication_year: parseInt(e.target.value)})}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Stok</label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={bookForm.stock}
                      onChange={(e) => setBookForm({...bookForm, stock: parseInt(e.target.value)})}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Lokasi Rak</label>
                    <input
                      type="text"
                      value={bookForm.location}
                      onChange={(e) => setBookForm({...bookForm, location: e.target.value})}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="e.g. Rak A1"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700">Deskripsi</label>
                    <textarea
                      value={bookForm.description}
                      onChange={(e) => setBookForm({...bookForm, description: e.target.value})}
                      rows={3}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <button
                      type="submit"
                      className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition duration-200"
                    >
                      Tambah Buku
                    </button>
                  </div>
                </form>
              </div>

              {/* Books List */}
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-medium text-gray-900">Daftar Buku ({books.length})</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Buku</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Penulis</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stok</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Lokasi</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {books.map((book) => (
                        <tr key={book.id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="text-sm font-medium text-gray-900">{book.judul}</div>
                              <div className="text-sm text-gray-500">{book.penerbit} • {book.tahun}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{book.penulis}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            <span className="text-green-600">{book.tersedia}</span>/{book.stok}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{book.lokasi || '-'}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button
                              onClick={() => handleDeleteBook(book.id)}
                              className="text-red-600 hover:text-red-900"
                            >
                              Hapus
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Kelola User ({users.length})</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {users.map((user) => (
                      <tr key={user.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">{user.name}</div>
                            <div className="text-sm text-gray-500">ID: {user.id}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.email}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <select
                            value={user.role}
                            onChange={(e) => handleUpdateUserRole(user.id, e.target.value)}
                            className="text-sm border border-gray-300 rounded px-2 py-1"
                            disabled={user.id === currentUser?.id}
                          >
                            <option value="siswa">Siswa</option>
                            <option value="admin">Admin</option>
                            <option value="guard">Guard</option>
                          </select>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            user.status === 'Aktif' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {user.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {user.id === currentUser?.id ? (
                            <span className="text-gray-400">Current user</span>
                          ) : (
                            <span className="text-green-600">Role updated via dropdown</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'borrowings' && (
            <div className="space-y-6">
              {/* Borrowing Stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-lg shadow">
                  <div className="flex items-center">
                    <div className="p-2 bg-yellow-100 rounded-md">
                      <div className="w-6 h-6 text-yellow-600">⏳</div>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Menunggu Persetujuan</p>
                      <p className="text-2xl font-semibold text-gray-900">
                        {borrowings.filter(b => b.status === 'pending').length}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow">
                  <div className="flex items-center">
                    <div className="p-2 bg-blue-100 rounded-md">
                      <div className="w-6 h-6 text-blue-600">✅</div>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Disetujui</p>
                      <p className="text-2xl font-semibold text-gray-900">
                        {borrowings.filter(b => b.status === 'approved' || b.status === 'ready_pickup').length}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow">
                  <div className="flex items-center">
                    <div className="p-2 bg-green-100 rounded-md">
                      <div className="w-6 h-6 text-green-600">📖</div>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Sedang Dipinjam</p>
                      <p className="text-2xl font-semibold text-gray-900">
                        {borrowings.filter(b => b.status === 'borrowed').length}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow">
                  <div className="flex items-center">
                    <div className="p-2 bg-gray-100 rounded-md">
                      <div className="w-6 h-6 text-gray-600">✅</div>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Dikembalikan</p>
                      <p className="text-2xl font-semibold text-gray-900">
                        {borrowings.filter(b => b.status === 'returned').length}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Borrowings List */}
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-medium text-gray-900">
                    Daftar Peminjaman ({borrowings.length})
                  </h3>
                </div>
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
                          Tanggal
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
                      {borrowings.map((borrowing) => (
                        <tr key={borrowing.id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="text-sm font-medium text-gray-900">{borrowing.user_name}</div>
                              <div className="text-sm text-gray-500">{borrowing.user_email}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="text-sm font-medium text-gray-900">{borrowing.book_title}</div>
                              <div className="text-sm text-gray-500">by {borrowing.book_author}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            <div>
                              <div>Ajuan: {new Date(borrowing.created_at).toLocaleDateString('id-ID')}</div>
                              {borrowing.picked_up_at && (
                                <div>Diambil: {new Date(borrowing.picked_up_at).toLocaleDateString('id-ID')}</div>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {getStatusBadge(borrowing.status)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                            {borrowing.status === 'pending' && (
                              <>
                                <button
                                  onClick={() => handleBorrowingAction(borrowing.id, 'approve')}
                                  className="text-green-600 hover:text-green-900 mr-2"
                                >
                                  Setujui
                                </button>
                                <button
                                  onClick={() => handleBorrowingAction(borrowing.id, 'reject')}
                                  className="text-red-600 hover:text-red-900"
                                >
                                  Tolak
                                </button>
                              </>
                            )}
                            
                            {borrowing.status === 'approved' && (
                              <button
                                onClick={() => handleBorrowingAction(borrowing.id, 'mark_ready')}
                                className="text-blue-600 hover:text-blue-900"
                              >
                                Siap Diambil
                              </button>
                            )}

                            {borrowing.status === 'ready_pickup' && (
                              <button
                                onClick={() => handleBorrowingAction(borrowing.id, 'mark_picked_up')}
                                className="text-purple-600 hover:text-purple-900"
                              >
                                Buku Telah Diambil
                              </button>
                            )}

                            {borrowing.status === 'borrowed' && (
                              <button
                                onClick={() => handleBorrowingAction(borrowing.id, 'mark_returned')}
                                className="text-gray-600 hover:text-gray-900"
                              >
                                Buku Dikembalikan
                              </button>
                            )}

                            {borrowing.status === 'returned' && (
                              <span className="text-gray-400">Selesai</span>
                            )}

                            {borrowing.status === 'rejected' && (
                              <span className="text-red-400">Ditolak</span>
                            )}
                          </td>
                        </tr>
                      ))}
                      
                      {borrowings.length === 0 && (
                        <tr>
                          <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                            Belum ada permintaan peminjaman
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}