'use client';

import { useState } from 'react';

export default function TestDatabase() {
  const [testResult, setTestResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const testConnection = async () => {
    setIsLoading(true);
    setTestResult(null);
    
    try {
      const response = await fetch('/api/test-db');
      const data = await response.json();
      setTestResult(data);
    } catch (error) {
      setTestResult({
        status: 'error',
        message: 'Failed to test connection',
        error: error.message
      });
    }
    
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">
            🔍 Test Koneksi Database MySQL
          </h1>
          
          <div className="text-center mb-8">
            <button
              onClick={testConnection}
              disabled={isLoading}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium py-3 px-6 rounded-lg transition duration-200"
            >
              {isLoading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Testing...
                </div>
              ) : (
                'Test Koneksi Database'
              )}
            </button>
          </div>

          {testResult && (
            <div className="space-y-6">
              {/* Status */}
              <div className={`p-4 rounded-lg ${
                testResult.status === 'success' 
                  ? 'bg-green-50 border border-green-200' 
                  : 'bg-red-50 border border-red-200'
              }`}>
                <div className="flex items-center">
                  <div className={`text-2xl mr-3 ${
                    testResult.status === 'success' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {testResult.status === 'success' ? '✅' : '❌'}
                  </div>
                  <div>
                    <h3 className={`font-medium ${
                      testResult.status === 'success' ? 'text-green-800' : 'text-red-800'
                    }`}>
                      {testResult.status === 'success' ? 'Koneksi Berhasil!' : 'Koneksi Gagal!'}
                    </h3>
                    <p className={testResult.status === 'success' ? 'text-green-600' : 'text-red-600'}>
                      {testResult.message}
                    </p>
                  </div>
                </div>
              </div>

              {/* Connection Info (Success) */}
              {testResult.status === 'success' && testResult.connectionInfo && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="font-medium text-blue-800 mb-3">📊 Informasi Koneksi Database</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <strong>Waktu Server:</strong> {new Date(testResult.connectionInfo.currentTime).toLocaleString()}
                    </div>
                    <div>
                      <strong>Database:</strong> {testResult.connectionInfo.currentDatabase}
                    </div>
                    <div>
                      <strong>User:</strong> {testResult.connectionInfo.currentUser}
                    </div>
                    <div>
                      <strong>Tabel Users:</strong> 
                      <span className={testResult.connectionInfo.usersTableExists ? 'text-green-600 ml-1' : 'text-red-600 ml-1'}>
                        {testResult.connectionInfo.usersTableExists ? '✅ Ada' : '❌ Belum Ada'}
                      </span>
                    </div>
                    {testResult.connectionInfo.usersTableExists && (
                      <div>
                        <strong>Jumlah User:</strong> {testResult.connectionInfo.userCount}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Environment Info */}
              {testResult.environment && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <h3 className="font-medium text-gray-800 mb-3">⚙️ Konfigurasi Environment</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <strong>Host:</strong> {testResult.environment.dbHost}
                    </div>
                    <div>
                      <strong>User:</strong> {testResult.environment.dbUser}
                    </div>
                    <div>
                      <strong>Database:</strong> {testResult.environment.dbName}
                    </div>
                  </div>
                </div>
              )}

              {/* Error Details */}
              {testResult.status === 'error' && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <h3 className="font-medium text-red-800 mb-3">🚨 Detail Error</h3>
                  <p className="text-red-600 mb-4">{testResult.error}</p>
                  
                  {testResult.troubleshooting && (
                    <div>
                      <h4 className="font-medium text-red-800 mb-2">💡 Solusi yang Bisa Dicoba:</h4>
                      <ul className="list-disc list-inside space-y-1 text-red-600 text-sm">
                        {testResult.troubleshooting.commonSolutions.map((solution, index) => (
                          <li key={index}>{solution}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Users Table Structure */}
              {testResult.connectionInfo?.usersStructure && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <h3 className="font-medium text-gray-800 mb-3">🗃️ Struktur Tabel Users</h3>
                  <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-300">
                          <th className="text-left py-2">Field</th>
                          <th className="text-left py-2">Type</th>
                          <th className="text-left py-2">Null</th>
                          <th className="text-left py-2">Key</th>
                          <th className="text-left py-2">Default</th>
                        </tr>
                      </thead>
                      <tbody>
                        {testResult.connectionInfo.usersStructure.map((column, index) => (
                          <tr key={index} className="border-b border-gray-200">
                            <td className="py-2 font-medium">{column.Field}</td>
                            <td className="py-2">{column.Type}</td>
                            <td className="py-2">{column.Null}</td>
                            <td className="py-2">{column.Key}</td>
                            <td className="py-2">{column.Default || 'NULL'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Instructions */}
          <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h3 className="font-medium text-yellow-800 mb-2">📋 Checklist Setup Database:</h3>
            <ol className="list-decimal list-inside space-y-1 text-yellow-700 text-sm">
              <li>MySQL service sudah running</li>
              <li>File <code>.env.local</code> sudah dikonfigurasi dengan benar</li>
              <li>Database <code>db_perpus</code> sudah dibuat</li>
              <li>Script <code>database_setup.sql</code> sudah dijalankan</li>
              <li>User MySQL punya permission yang cukup</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}