'use client';
import { useState, useEffect } from 'react';

export default function JadwalPage() {
  const [session, setSession] = useState(null);
  const [status, setStatus] = useState('loading');
  const [pengajuan, setPengajuan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPengajuan, setSelectedPengajuan] = useState(null);
  const [activeTab, setActiveTab] = useState('semua');
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterKelas, setFilterKelas] = useState('semua');

  const guruEmailToId = {
    'ricky@bk.com': 1,
    'fika@bk.com': 2,
    'heni@bk.com': 3,
    'kasandra@bk.com': 4,
    'nadya@bk.com': 5
  };

  useEffect(() => {
    setLoading(true);

    const getCookie = (name) => {
      const value = `; ${document.cookie}`;
      const parts = value.split(`; ${name}=`);
      if (parts.length === 2) return parts.pop().split(';').shift();
      return null;
    };

    try {
      const userSessionCookie = getCookie('user_session');

      if (!userSessionCookie) {
        setStatus('unauthenticated');
        setError('Session tidak ditemukan. Silakan login kembali.');
        setLoading(false);
        return;
      }

      const userData = JSON.parse(decodeURIComponent(userSessionCookie));

      setSession({
        user: {
          email: userData.email,
          name: userData.username,
          role: userData.role,
          id: userData.id,
        },
      });

      setStatus('authenticated');
    } catch (error) {
      console.error('Cookie parse error:', error);
      setStatus('unauthenticated');
      setError('Gagal membaca session. Silakan login kembali.');
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (status === 'loading') return;

    if (status === 'unauthenticated') {
      setLoading(false);
      return;
    }

    if (status === 'authenticated' && session?.user?.email) {
      if (session.user.role !== "guru") {
        setError("Akses ditolak. Halaman ini khusus untuk Guru BK.");
        setLoading(false);
        return;
      }

      const guruId = guruEmailToId[session.user.email];

      if (!guruId) {
        setError(`Email guru tidak terdaftar: ${session.user.email}`);
        setLoading(false);
        return;
      }

      fetchData(guruId);
    }
  }, [status, session]);

  const fetchData = async (guruId) => {
    try {
      const response = await fetch(`/api/konselor/pengajuan?guru_id=${guruId}`);
      
      if (!response.ok) {
        setError(`Error ${response.status}: Gagal mengambil data dari server`);
        setPengajuan([]);
        setLoading(false);
        return;
      }

      const data = await response.json();

      if (!data.success) {
        setError(data.message || 'Gagal mengambil data');
        setPengajuan([]);
      } else {
        setPengajuan(data.data || []);
        setError(null);
      }
    } catch (err) {
      console.error("Fetch error:", err);
      setError('Terjadi kesalahan saat mengambil data: ' + err.message);
      setPengajuan([]);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      const response = await fetch('/api/konselor/pengajuan/update', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: newStatus }),
      });

      const data = await response.json();

      if (data.success) {
        alert("Status berhasil diupdate!");
        const guruId = guruEmailToId[session.user.email];
        fetchData(guruId);
        setSelectedPengajuan(null);
      } else {
        alert("Gagal update status: " + (data.message || 'Unknown error'));
      }
    } catch (error) {
      console.error('Update error:', error);
      alert("Terjadi kesalahan update status: " + error.message);
    }
  };

  if (loading || status === 'loading') {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat data...</p>
        </div>
      </div>
    );
  }

  if (error && status === 'unauthenticated') {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md text-center">
          <div className="text-red-500 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Error</h2>
          <p className="text-gray-600 mb-4 whitespace-pre-line">{error}</p>
          <button
            onClick={() => window.location.href = '/login'}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold transition-colors"
          >
            Kembali ke Login
          </button>
        </div>
      </div>
    );
  }


  const kelasList = ['semua', ...new Set(pengajuan.map(item => item.siswa?.kelas).filter(Boolean))];


  const tabFiltered = pengajuan.filter(item => {
    if (activeTab === 'semua') return true;
    return item.status === activeTab;
  });

  const filteredPengajuan = tabFiltered.filter(item => {
    const matchSearch = item.siswa?.nama?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchKelas = filterKelas === 'semua' || item.siswa?.kelas === filterKelas;
    return matchSearch && matchKelas;
  });

  const counts = {
    semua: pengajuan.length,
    terjadwal: pengajuan.filter(p => p.status === 'terjadwal').length,
    selesai: pengajuan.filter(p => p.status === 'selesai').length,
  };


  const stats = {
    sosial: pengajuan.filter(l => l.tipe === 'sosial').length,
    pribadi: pengajuan.filter(l => l.tipe === 'pribadi').length,
    pendidikan: pengajuan.filter(l => l.tipe === 'pendidikan').length,
    kelompok: pengajuan.filter(l => l.tipe === 'kelompok').length,
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => window.history.back()}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-800">Jadwal & Pengajuan Konseling</h1>
              <p className="text-gray-600 mt-2">Kelola jadwal konseling siswa Anda</p>
            </div>
            <div className="flex items-center gap-2 text-blue-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-lg font-semibold">{counts.semua} Jadwal</span>
            </div>
          </div>
        </div>


        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Cari nama siswa..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <svg className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
            <div>
              <select
                value={filterKelas}
                onChange={(e) => setFilterKelas(e.target.value)}
                className="w-full md:w-48 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {kelasList.map(kelas => (
                  <option key={kelas} value={kelas}>
                    {kelas === 'semua' ? 'Semua Kelas' : kelas}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>


        {error && status === 'authenticated' && (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6 rounded-lg">
            <p className="text-sm text-yellow-700">{error}</p>
          </div>
        )}


        <div className="bg-white rounded-lg shadow-md mb-6">
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab('semua')}
              className={`flex-1 py-4 px-6 font-semibold transition-colors ${
                activeTab === 'semua'
                  ? 'bg-blue-500 text-white border-b-2 border-blue-600'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              Semua ({counts.semua})
            </button>
            <button
              onClick={() => setActiveTab('terjadwal')}
              className={`flex-1 py-4 px-6 font-semibold transition-colors ${
                activeTab === 'terjadwal'
                  ? 'bg-blue-500 text-white border-b-2 border-blue-600'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              Terjadwal ({counts.terjadwal})
            </button>
            <button
              onClick={() => setActiveTab('selesai')}
              className={`flex-1 py-4 px-6 font-semibold transition-colors ${
                activeTab === 'selesai'
                  ? 'bg-green-500 text-white border-b-2 border-green-600'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              Selesai ({counts.selesai})
            </button>
          </div>
        </div>


        <div className="space-y-4">
          {filteredPengajuan.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md p-12 text-center">
              <div className="text-gray-400 mb-4">
                <svg className="w-24 h-24 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <p className="text-xl text-gray-600 mb-2">Tidak ada jadwal ditemukan</p>
              <p className="text-sm text-gray-500">
                {searchTerm || filterKelas !== 'semua' 
                  ? 'Tidak ada hasil yang sesuai dengan pencarian atau filter' 
                  : activeTab === 'semua' 
                    ? 'Belum ada pengajuan konseling untuk Anda'
                    : activeTab === 'terjadwal'
                    ? 'Tidak ada jadwal yang sedang terjadwal'
                    : 'Belum ada konseling yang selesai'}
              </p>
            </div>
          ) : (
            filteredPengajuan.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => setSelectedPengajuan(item)}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h3 className="text-xl font-bold text-gray-800">
                        {item.siswa?.nama || 'N/A'}
                      </h3>
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        item.status === 'terjadwal' 
                          ? 'bg-blue-100 text-blue-700'
                          : item.status === 'selesai'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}>
                        {item.status === 'terjadwal' ? 'Terjadwal' : 
                         item.status === 'selesai' ? '✓ Selesai' : '✗ Batal'}
                      </span>
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold capitalize ${
                        item.tipe === 'sosial' ? 'bg-blue-100 text-blue-700' :
                        item.tipe === 'pribadi' ? 'bg-purple-100 text-purple-700' :
                        item.tipe === 'pendidikan' ? 'bg-green-100 text-green-700' :
                        'bg-orange-100 text-orange-700'
                      }`}>
                        {item.tipe}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-gray-600 text-sm">
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                        <span>Kelas: {item.siswa?.kelas || 'N/A'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span>{item.hari || 'Belum dijadwalkan'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>{item.jam || 'N/A'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                        <span>ID: {item.id}</span>
                      </div>
                    </div>
                    {item.deskripsi && (
                      <p className="mt-3 text-gray-600 text-sm line-clamp-2">
                        {item.deskripsi}
                      </p>
                    )}
                  </div>
                  <button className="text-blue-600 hover:text-blue-800 ml-4">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {selectedPengajuan && (
          <DetailModal
            pengajuan={selectedPengajuan}
            onClose={() => setSelectedPengajuan(null)}
            onUpdateStatus={handleUpdateStatus}
          />
        )}
      </div>
    </div>
  );
}

function StatCard({ title, value, color }) {
  const colorClasses = {
    blue: 'from-blue-400 to-blue-500',
    purple: 'from-purple-400 to-purple-500',
    green: 'from-green-400 to-green-500',
    orange: 'from-orange-400 to-orange-500',
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 font-semibold mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-800">{value}</p>
        </div>
        <div className={`w-12 h-12 bg-gradient-to-br ${colorClasses[color]} rounded-lg flex items-center justify-center text-white shadow-md`}>
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
      </div>
    </div>
  );
}

function DetailModal({ pengajuan, onClose, onUpdateStatus }) {
  const [isUpdating, setIsUpdating] = useState(false);

  const handleUpdateStatus = async (newStatus) => {
    setIsUpdating(true);
    try {
      await onUpdateStatus(pengajuan.id, newStatus);
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Gagal mengupdate status');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col">

        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 rounded-t-2xl flex-shrink-0">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold mb-2">Detail Pengajuan Konseling</h2>
              <p className="text-blue-100">ID: {pengajuan.id}</p>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:bg-blue-500 rounded-full p-2 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 flex items-center gap-2">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              Informasi Siswa
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-600 mb-1">Nama Siswa</p>
                <p className="font-semibold text-gray-800">{pengajuan.siswa?.nama || 'N/A'}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-600 mb-1">Kelas</p>
                <p className="font-semibold text-gray-800">{pengajuan.siswa?.kelas || 'N/A'}</p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 flex items-center gap-2">
              <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Jadwal Konseling
            </h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-purple-50 rounded-lg p-4">
                <p className="text-sm text-purple-600 mb-1">Hari</p>
                <p className="font-semibold text-gray-800">{pengajuan.hari || 'Belum dijadwalkan'}</p>
              </div>
              <div className="bg-purple-50 rounded-lg p-4">
                <p className="text-sm text-purple-600 mb-1">Waktu</p>
                <p className="font-semibold text-gray-800">{pengajuan.jam || 'N/A'}</p>
              </div>
              <div className="bg-purple-50 rounded-lg p-4">
                <p className="text-sm text-purple-600 mb-1">Tipe</p>
                <p className="font-semibold text-gray-800 capitalize">{pengajuan.tipe || 'N/A'}</p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 flex items-center gap-2">
              <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Deskripsi / Keluhan
            </h3>
            <div className="bg-orange-50 rounded-lg p-4 min-h-[100px]">
              <p className="text-gray-700 whitespace-pre-wrap">
                {pengajuan.deskripsi || 'Tidak ada deskripsi'}
              </p>
            </div>
          </div>

          {pengajuan.status === 'selesai' && (
            <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded">
              <div className="flex items-start gap-3">
                <svg className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <p className="font-semibold text-green-800 mb-1">Status Konseling</p>
                  <p className="text-green-700">Konseling telah selesai dilaksanakan</p>
                </div>
              </div>
            </div>
          )}
        </div>


        {pengajuan.status === 'terjadwal' && (
          <div className="p-6 border-t bg-gray-50 rounded-b-2xl flex-shrink-0">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Update Status</h3>
            <button
              onClick={() => handleUpdateStatus('selesai')}
              disabled={isUpdating}
              className="w-full bg-green-500 hover:bg-green-600 text-white py-3 px-4 rounded-lg font-semibold transition-colors disabled:bg-gray-400"
            >
              {isUpdating ? 'Memproses...' : 'Tandai Selesai'}
            </button>
          </div>
        )}

        {pengajuan.status === 'selesai' && (
          <div className="p-6 border-t bg-gray-50 rounded-b-2xl flex-shrink-0">
            <button
              onClick={onClose}
              className="w-full bg-gray-600 hover:bg-gray-700 text-white py-3 px-4 rounded-lg font-semibold transition-colors"
            >
              Tutup
            </button>
          </div>
        )}
      </div>
    </div>
  );
}