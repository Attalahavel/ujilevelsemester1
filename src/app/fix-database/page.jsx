'use client';

import { useState } from 'react';

export default function FixDatabasePage() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleFixDatabase = async () => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/fix-approval-columns', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (data.success) {
        setResult(data);
      } else {
        setError(data.error || 'Unknown error occurred');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">
            🔧 Database Fix untuk Approval System
          </h1>
          
          <div className="mb-6">
            <p className="text-gray-600 mb-4">
              Tool ini akan memperbaiki masalah "Unknown column 'approved_by' in 'field list'" 
              dengan menambahkan kolom yang diperlukan untuk sistem approval.
            </p>
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
              <h3 className="font-semibold text-blue-800 mb-2">Yang akan dilakukan:</h3>
              <ul className="list-disc list-inside text-blue-700 space-y-1">
                <li>Menambah kolom <code>approved_by</code> (INT NULL)</li>
                <li>Menambah kolom <code>approved_at</code> (TIMESTAMP NULL)</li>
                <li>Update enum status untuk mendukung workflow approval</li>
                <li>Menambah foreign key constraint</li>
              </ul>
            </div>
          </div>

          <button
            onClick={handleFixDatabase}
            disabled={isLoading}
            className={`px-6 py-3 rounded-lg font-medium text-white ${
              isLoading
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800'
            }`}
          >
            {isLoading ? '🔄 Sedang memperbaiki...' : '🚀 Jalankan Database Fix'}
          </button>

          {error && (
            <div className="mt-6 bg-red-50 border border-red-200 rounded-lg p-4">
              <h3 className="font-semibold text-red-800 mb-2">❌ Error:</h3>
              <pre className="text-red-700 text-sm overflow-auto">{error}</pre>
            </div>
          )}

          {result && (
            <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-4">
              <h3 className="font-semibold text-green-800 mb-4">✅ Database berhasil diperbaiki!</h3>
              
              <div className="mb-4">
                <h4 className="font-medium text-green-700 mb-2">Hasil:</h4>
                <ul className="list-disc list-inside text-green-600 space-y-1">
                  {result.results.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-medium text-green-700 mb-2">Struktur Tabel Borrowing:</h4>
                <div className="bg-white border rounded overflow-auto">
                  <table className="min-w-full text-xs">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-3 py-2 text-left">Field</th>
                        <th className="px-3 py-2 text-left">Type</th>
                        <th className="px-3 py-2 text-left">Null</th>
                        <th className="px-3 py-2 text-left">Key</th>
                        <th className="px-3 py-2 text-left">Default</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.tableStructure.map((column, index) => (
                        <tr key={index} className="border-t">
                          <td className="px-3 py-2 font-mono">{column.Field}</td>
                          <td className="px-3 py-2 font-mono">{column.Type}</td>
                          <td className="px-3 py-2">{column.Null}</td>
                          <td className="px-3 py-2">{column.Key}</td>
                          <td className="px-3 py-2">{column.Default || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-4 p-3 bg-green-100 rounded">
                <p className="text-green-800 font-medium">
                  🎉 Sekarang approval peminjaman seharusnya berfungsi normal!
                </p>
                <p className="text-green-700 text-sm mt-1">
                  Silakan coba approve peminjaman lagi.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}