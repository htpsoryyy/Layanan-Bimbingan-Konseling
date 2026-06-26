"use client";

import React, { useState, useEffect } from 'react';
import { Search, Users, BookOpen, Calendar, ArrowLeft, AlertCircle } from 'lucide-react';

export default function DataSiswaPage() {
  const [siswaList, setSiswaList] = useState([]);
  const [filteredSiswa, setFilteredSiswa] = useState([]);
  const [kelasList, setKelasList] = useState([]);
  const [stats, setStats] = useState({ total_siswa: 0, total_kelas: 0 });
  const [searchTerm, setSearchTerm] = useState('');
  const [filterKelas, setFilterKelas] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSiswa, setSelectedSiswa] = useState(null);
  const [riwayatKonseling, setRiwayatKonseling] = useState([]);
  const [loadingRiwayat, setLoadingRiwayat] = useState(false);


  useEffect(() => {
    fetchSiswa();
  }, []);

  const fetchSiswa = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('/api/konselor/siswa');

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('API endpoint tidak ditemukan. Pastikan file /api/konselor/siswa/route.js sudah dibuat.');
      }
      
      const result = await response.json();

      if (result.success) {
        setSiswaList(result.data.siswa);
        setFilteredSiswa(result.data.siswa);
        setKelasList(result.data.kelas);
        setStats(result.data.stats);
      } else {
        setError(result.message || 'Gagal memuat data');
      }
    } catch (err) {
      console.error('Error fetching siswa:', err);
      setError(err.message || 'Gagal memuat data siswa. Periksa console untuk detail.');
    } finally {
      setLoading(false);
    }
  };


  const fetchRiwayatSiswa = async (siswaId) => {
    try {
      setLoadingRiwayat(true);
      const response = await fetch(`/api/konselor/riwayat?siswa_id=${siswaId}`);
      const result = await response.json();

      if (result.success) {
        setRiwayatKonseling(result.data || []);
      }
    } catch (err) {
      console.error('Error fetching riwayat:', err);
    } finally {
      setLoadingRiwayat(false);
    }
  };

  useEffect(() => {
    let result = siswaList;


    if (filterKelas !== 'all') {
      result = result.filter(s => s.kelas === filterKelas);
    }


    if (searchTerm) {
      result = result.filter(s => 
        s.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.nipd.includes(searchTerm)
      );
    }

    setFilteredSiswa(result);
  }, [searchTerm, filterKelas, siswaList]);


  const handleViewDetail = (siswa) => {
    setSelectedSiswa(siswa);
    fetchRiwayatSiswa(siswa.id);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Memuat data siswa...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-6">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-800 mb-2">Terjadi Kesalahan</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchSiswa}
            className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium"
          >
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  if (selectedSiswa) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => {
              setSelectedSiswa(null);
              setRiwayatKonseling([]);
            }}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6 font-medium"
          >
            <ArrowLeft className="w-5 h-5" />
            Kembali ke Daftar
          </button>

          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="flex items-start gap-6 mb-8">
              <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white text-3xl font-bold">
                {selectedSiswa.nama.charAt(0)}
              </div>
              <div className="flex-1">
                <h2 className="text-3xl font-bold text-gray-800 mb-2">{selectedSiswa.nama}</h2>
                <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                  <span className="flex items-center gap-1">
                    <BookOpen className="w-4 h-4" />
                    NIPD: {selectedSiswa.nipd}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    Kelas: {selectedSiswa.kelas}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <div className="bg-gray-50 rounded-xl p-6">
                <h3 className="font-semibold text-gray-800 mb-4">Informasi Kontak</h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Email</p>
                    <p className="text-gray-800">{selectedSiswa.email}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">NIPD</p>
                    <p className="text-gray-800">{selectedSiswa.nipd}</p>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-6">
                <h3 className="font-semibold text-gray-800 mb-4">Informasi Akademik</h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Kelas</p>
                    <p className="text-gray-800">{selectedSiswa.kelas}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Terdaftar Sejak</p>
                    <p className="text-gray-800">
                      {new Date(selectedSiswa.created_at).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 rounded-xl p-6">
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-500" />
                Riwayat Konseling
              </h3>

              {loadingRiwayat ? (
                <div className="text-center py-8">
                  <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                </div>
              ) : riwayatKonseling.length === 0 ? (
                <p className="text-gray-600 text-sm">Belum ada riwayat konseling untuk siswa ini.</p>
              ) : (
                <div className="space-y-4">
                  {riwayatKonseling.map((riwayat, index) => (
                    <div key={index} className="bg-white rounded-lg p-4 border border-blue-100">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-medium text-gray-800">
                            {riwayat.nama_guru || 'Konselor'}
                          </p>
                          <p className="text-sm text-gray-500">
                            {new Date(riwayat.tanggal).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                        <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                          Selesai
                        </span>
                      </div>
                      <p className="text-sm text-gray-700 mb-2">{riwayat.hasil}</p>
                      <p className="text-xs text-gray-600">
                        <strong>Kesimpulan:</strong> {riwayat.kesimpulan}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => window.history.back()}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6 font-medium transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Kembali
        </button>

        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Data Siswa</h1>
          <p className="text-gray-600">Lihat daftar siswa & detail informasinya</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1">Total Siswa</p>
                <p className="text-3xl font-bold text-gray-800">{stats.total_siswa}</p>
              </div>
              <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center">
                <Users className="w-7 h-7 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1">Total Kelas</p>
                <p className="text-3xl font-bold text-gray-800">{stats.total_kelas}</p>
              </div>
              <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center">
                <BookOpen className="w-7 h-7 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1">Hasil Filter</p>
                <p className="text-3xl font-bold text-gray-800">{filteredSiswa.length}</p>
              </div>
              <div className="w-14 h-14 bg-purple-100 rounded-full flex items-center justify-center">
                <Search className="w-7 h-7 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Cari nama atau NIPD siswa..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>

            <select
              value={filterKelas}
              onChange={(e) => setFilterKelas(e.target.value)}
              className="px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            >
              <option value="all">Semua Kelas</option>
              {kelasList.map(kelas => (
                <option key={kelas} value={kelas}>{kelas}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold">No</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">NIPD</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Nama Siswa</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Kelas</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Email</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredSiswa.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                      <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                      <p>Tidak ada data siswa ditemukan</p>
                    </td>
                  </tr>
                ) : (
                  filteredSiswa.map((siswa, index) => (
                    <tr key={siswa.id} className="hover:bg-blue-50 transition-colors">
                      <td className="px-6 py-4 text-gray-600">{index + 1}</td>
                      <td className="px-6 py-4 font-medium text-gray-800">{siswa.nipd}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-semibold">
                            {siswa.nama.charAt(0)}
                          </div>
                          <span className="font-medium text-gray-800">{siswa.nama}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                          {siswa.kelas}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-600 text-sm">{siswa.email}</td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => handleViewDetail(siswa)}
                          className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors"
                        >
                          Detail
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}