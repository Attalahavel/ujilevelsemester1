"use client";

import { useState, useEffect } from "react";

export default function BooksPage() {
  const [books, setBooks] = useState([]);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [editingIndex, setEditingIndex] = useState(null);

  // Ambil data dari localStorage saat pertama kali load
  useEffect(() => {
    const storedBooks = JSON.parse(localStorage.getItem("books")) || [];
    setBooks(storedBooks);
  }, []);

  // Simpan ke localStorage setiap ada perubahan
  useEffect(() => {
    localStorage.setItem("books", JSON.stringify(books));
  }, [books]);

  // Tambah atau update buku
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !author.trim()) return alert("Lengkapi semua kolom!");

    if (editingIndex !== null) {
      const updatedBooks = [...books];
      updatedBooks[editingIndex] = { title, author };
      setBooks(updatedBooks);
      setEditingIndex(null);
    } else {
      setBooks([...books, { title, author }]);
    }

    setTitle("");
    setAuthor("");
  };

  // Edit buku
  const handleEdit = (index) => {
    setTitle(books[index].title);
    setAuthor(books[index].author);
    setEditingIndex(index);
  };

  // Hapus buku
  const handleDelete = (index) => {
    if (confirm("Yakin mau hapus buku ini?")) {
      setBooks(books.filter((_, i) => i !== index));
    }
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold text-blue-700 mb-6">📚 Data Buku</h1>

      {/* Form Tambah/Edit Buku */}
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-lg shadow-md mb-8"
      >
        <h2 className="text-xl font-semibold mb-4">
          {editingIndex !== null ? "Edit Buku" : "Tambah Buku Baru"}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <input
            type="text"
            placeholder="Judul Buku"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="border p-3 rounded-lg w-full focus:ring-2 focus:ring-blue-500 outline-none"
          />
          <input
            type="text"
            placeholder="Nama Penulis"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            className="border p-3 rounded-lg w-full focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>

        <button
          type="submit"
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          {editingIndex !== null ? "Simpan Perubahan" : "Tambah Buku"}
        </button>
      </form>

      {/* Daftar Buku */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">Daftar Buku</h2>
        {books.length === 0 ? (
          <p className="text-gray-500 text-center">Belum ada data buku.</p>
        ) : (
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-blue-100 text-left">
                <th className="p-3 border">No</th>
                <th className="p-3 border">Judul</th>
                <th className="p-3 border">Penulis</th>
                <th className="p-3 border text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {books.map((book, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="p-3 border">{index + 1}</td>
                  <td className="p-3 border">{book.title}</td>
                  <td className="p-3 border">{book.author}</td>
                  <td className="p-3 border text-center space-x-2">
                    <button
                      onClick={() => handleEdit(index)}
                      className="text-blue-600 hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(index)}
                      className="text-red-600 hover:underline"
                    >
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
