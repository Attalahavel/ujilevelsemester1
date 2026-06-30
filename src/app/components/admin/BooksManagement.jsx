"use client";

import React, { useState, useEffect } from 'react';
import { 
  Plus, Edit, Trash2, Search, Filter, Eye, BookOpen,
  Upload, Download, Star, Calendar, User
} from 'lucide-react';

export default function BooksManagement() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [newBook, setNewBook] = useState({
    judul: '',
    penulis: '',
    kategori: '',
    category_id: '',
    isbn: '',
    penerbit: '',
    tahun: '',
    stok: '',
    deskripsi: '',
    lokasi: ''
  });

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      const response = await fetch('/api/books');
      const data = await response.json();
      setBooks(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching books:', error);
      setBooks([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddBook = async (e) => {
    e.preventDefault();
    try {
      // Validate required fields first
      if (!newBook.judul || !newBook.penulis || !newBook.stok) {
        alert('Judul, penulis, dan stok harus diisi!');
        return;
      }

      // Validate stock is a valid number
      const stockValue = parseInt(newBook.stok);
      if (isNaN(stockValue) || stockValue < 0) {
        alert('Stok harus berupa angka yang valid dan tidak boleh negatif!');
        return;
      }

      // Map Indonesian field names to English API field names
      const bookData = {
        title: newBook.judul.trim(),
        author: newBook.penulis.trim(),
        category_id: newBook.category_id || null,
        isbn: newBook.isbn ? newBook.isbn.trim() : null,
        publisher: newBook.penerbit ? newBook.penerbit.trim() : null,
        publication_year: newBook.tahun ? parseInt(newBook.tahun) : new Date().getFullYear(),
        description: newBook.deskripsi ? newBook.deskripsi.trim() : null,
        stock: stockValue,
        available_stock: stockValue,
        location: newBook.lokasi ? newBook.lokasi.trim() : null
      };

      console.log('Sending data:', bookData);

      const response = await fetch('/api/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookData)
      });

      if (response.ok) {
        const result = await response.json();
        alert('Buku berhasil ditambahkan!');
        setShowAddModal(false);
        setNewBook({
          judul: '',
          penulis: '',
          kategori: '',
          category_id: '',
          isbn: '',
          penerbit: '',
          tahun: '',
          stok: '',
          deskripsi: '',
          lokasi: ''
        });
        fetchBooks();
      } else {
        const error = await response.json();
        console.error('Server error:', error);
        alert(`Gagal menambahkan buku: ${error.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error adding book:', error);
      alert('Terjadi kesalahan');
    }
  };

  const handleDeleteBook = async (bookId) => {
    if (confirm('Yakin ingin menghapus buku ini?')) {
      try {
        const response = await fetch(`/api/books/${bookId}`, {
          method: 'DELETE'
        });

        if (response.ok) {
          alert('Buku berhasil dihapus!');
          fetchBooks();
        } else {
          alert('Gagal menghapus buku');
        }
      } catch (error) {
        console.error('Error deleting book:', error);
        alert('Terjadi kesalahan');
      }
    }
  };

  const handleEditBook = (book) => {
    setEditingBook(book);
    setNewBook({
      judul: book.judul || book.title,
      penulis: book.penulis || book.author,
      kategori: book.kategori || book.category_name,
      category_id: book.category_id || '',
      isbn: book.isbn || '',
      penerbit: book.penerbit || book.publisher,
      tahun: book.tahun || book.publication_year,
      stok: book.stok || book.stock,
      deskripsi: book.deskripsi || book.description,
      lokasi: book.lokasi || book.location || ''
    });
    setShowAddModal(true);
  };

  const handleUpdateBook = async (e) => {
    e.preventDefault();
    try {
      // Validate required fields first
      if (!newBook.judul || !newBook.penulis || !newBook.stok) {
        alert('Judul, penulis, dan stok harus diisi!');
        return;
      }

      // Validate stock is a valid number
      const stockValue = parseInt(newBook.stok);
      if (isNaN(stockValue) || stockValue < 0) {
        alert('Stok harus berupa angka yang valid dan tidak boleh negatif!');
        return;
      }

      // Map Indonesian field names to English API field names
      const bookData = {
        title: newBook.judul.trim(),
        author: newBook.penulis.trim(),
        category_id: newBook.category_id || null,
        isbn: newBook.isbn ? newBook.isbn.trim() : null,
        publisher: newBook.penerbit ? newBook.penerbit.trim() : null,
        publication_year: newBook.tahun ? parseInt(newBook.tahun) : new Date().getFullYear(),
        description: newBook.deskripsi ? newBook.deskripsi.trim() : null,
        stock: stockValue,
        available_stock: stockValue,
        location: newBook.lokasi ? newBook.lokasi.trim() : null
      };

      console.log('Updating with data:', bookData);

      const response = await fetch(`/api/books/${editingBook.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookData)
      });

      if (response.ok) {
        const result = await response.json();
        alert('Buku berhasil diupdate!');
        setShowAddModal(false);
        setEditingBook(null);
        setNewBook({
          judul: '',
          penulis: '',
          kategori: '',
          category_id: '',
          isbn: '',
          penerbit: '',
          tahun: '',
          stok: '',
          deskripsi: '',
          lokasi: ''
        });
        fetchBooks();
      } else {
        const error = await response.json();
        console.error('Server error:', error);
        alert(`Gagal mengupdate buku: ${error.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error updating book:', error);
      alert('Terjadi kesalahan');
    }
  };

  const filteredBooks = books.filter(book => {
    const matchesSearch = (book.judul || book.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (book.penulis || book.author || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'All' || (book.kategori || book.category) === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = ['All', ...new Set(books.map(book => book.kategori || book.category).filter(Boolean))];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
        <span className="ml-2">Loading books...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Kelola Buku</h2>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Tambah Buku
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg border border-gray-200">
        <div className="flex gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Cari judul atau penulis..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
              />
            </div>
          </div>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
          >
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Books Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Buku</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Kategori</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stok</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredBooks.map((book) => (
                <tr key={book.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{book.id}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <div className="w-10 h-12 bg-gray-200 rounded flex items-center justify-center mr-3">
                        <BookOpen className="w-4 h-4 text-gray-500" />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">{book.judul || book.title}</div>
                        <div className="text-sm text-gray-500">{book.penulis || book.author}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                      {book.kategori || book.category || 'Umum'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{book.stok || book.stock || 0}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      (book.stok || book.stock || 0) > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {(book.stok || book.stock || 0) > 0 ? 'Tersedia' : 'Habis'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    <button
                      onClick={() => handleEditBook(book)}
                      className="text-blue-600 hover:text-blue-900 inline-flex items-center"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteBook(book.id)}
                      className="text-red-600 hover:text-red-900 inline-flex items-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {filteredBooks.length === 0 && (
          <div className="text-center py-12">
            <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Tidak ada buku</h3>
            <p className="text-gray-500">Belum ada buku atau tidak sesuai filter pencarian.</p>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold mb-4">
              {editingBook ? 'Edit Buku' : 'Tambah Buku Baru'}
            </h3>
            
            <form onSubmit={editingBook ? handleUpdateBook : handleAddBook} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Judul</label>
                  <input
                    type="text"
                    value={newBook.judul}
                    onChange={(e) => setNewBook({...newBook, judul: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Penulis</label>
                  <input
                    type="text"
                    value={newBook.penulis}
                    onChange={(e) => setNewBook({...newBook, penulis: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Kategori</label>
                  <input
                    type="text"
                    value={newBook.kategori}
                    onChange={(e) => setNewBook({...newBook, kategori: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">ISBN</label>
                  <input
                    type="text"
                    value={newBook.isbn}
                    onChange={(e) => setNewBook({...newBook, isbn: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Penerbit</label>
                  <input
                    type="text"
                    value={newBook.penerbit}
                    onChange={(e) => setNewBook({...newBook, penerbit: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tahun</label>
                  <input
                    type="number"
                    value={newBook.tahun}
                    onChange={(e) => setNewBook({...newBook, tahun: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Stok</label>
                <input
                  type="number"
                  value={newBook.stok}
                  onChange={(e) => setNewBook({...newBook, stok: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Lokasi</label>
                <input
                  type="text"
                  value={newBook.lokasi}
                  onChange={(e) => setNewBook({...newBook, lokasi: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
                  placeholder="Contoh: Rak A-1"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
                <textarea
                  value={newBook.deskripsi}
                  onChange={(e) => setNewBook({...newBook, deskripsi: e.target.value})}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    setEditingBook(null);
                    setNewBook({
                      judul: '', penulis: '', kategori: '', category_id: '', isbn: '',
                      penerbit: '', tahun: '', stok: '', deskripsi: '', lokasi: ''
                    });
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  {editingBook ? 'Update' : 'Tambah'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}