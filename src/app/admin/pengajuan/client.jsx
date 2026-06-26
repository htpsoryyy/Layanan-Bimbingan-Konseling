"use client";

import { useEffect, useState } from "react";

export default function PengajuanAdminClient() {
  const [pengajuan, setPengajuan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [selectedPengajuan, setSelectedPengajuan] = useState(null);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch("/api/jadwal/admin/pengajuan");
        const data = await res.json();

        if (Array.isArray(data)) {
          setPengajuan(data);
        } else {
          console.warn("DATA BUKAN ARRAY, DIPAKSA JADI []");
          setPengajuan([]);
        }
      } catch (err) {
        console.error("Error load pengajuan:", err);
        setPengajuan([]);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  function goBack() {
    if (typeof window !== 'undefined') {
      window.location.href = '/admin/dashboard';
    }
  }

  const getStatusStyle = (status) => {
    if (status === "terjadwal")
      return "bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-semibold";
    if (status === "selesai")
      return "bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold";
    return "bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs font-semibold";
  };

  const getTipeStyle = (tipe) => {
    if (tipe === "sosial")
      return "bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-semibold";
    if (tipe === "pribadi")
      return "bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-xs font-semibold";
    if (tipe === "pendidikan")
      return "bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold";
    if (tipe === "kelompok")
      return "bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-xs font-semibold";
    return "bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs font-semibold";
  };

  const filteredPengajuan = pengajuan.filter((p) => {
    if (filter === "terjadwal") return p.status === "terjadwal";
    if (filter === "selesai") return p.status === "selesai";
    return true;
  });

  const stats = {
    total: pengajuan.length,
    terjadwal: pengajuan.filter(p => p.status === "terjadwal").length,
    selesai: pengajuan.filter(p => p.status === "selesai").length,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-yellow-50 relative overflow-hidden">
      {/* Background Decorations */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#AAC4F5] rounded-full blur-[120px] opacity-30" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#FFF2C6] rounded-full blur-[100px] opacity-40" />

      {/* Header */}
      <div className="relative z-10 mb-10 px-6 py-10">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-lg p-8 border border-blue-100">
            <div className="flex items-center gap-4">
              <button
                onClick={goBack}
                className="bg-white border-2 border-gray-300 text-gray-600 w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-50 hover:border-blue-400 transition shadow-sm"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <div>
                <h1 className="text-3xl font-bold text-gray-800">Pengajuan Masuk</h1>
                <p className="text-gray-600 text-sm mt-1">Daftar seluruh pengajuan konseling siswa</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 pb-10 relative z-10">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-white/80 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Total Pengajuan</p>
                <p className="text-3xl font-bold text-gray-800 mt-1">{stats.total}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Terjadwal</p>
                <p className="text-3xl font-bold text-blue-600 mt-1">{stats.terjadwal}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Selesai</p>
                <p className="text-3xl font-bold text-green-600 mt-1">{stats.selesai}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Filter Buttons */}
        <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-md p-4 mb-6 border border-gray-200">
          <label className="block text-sm font-semibold mb-3 text-gray-800">
            Filter Status:
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setFilter("all")}
              className={`px-4 py-2 rounded-lg font-semibold transition ${
                filter === "all"
                  ? "bg-blue-500 text-white shadow-md"
                  : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
              }`}
            >
              Semua ({stats.total})
            </button>
            <button
              onClick={() => setFilter("terjadwal")}
              className={`px-4 py-2 rounded-lg font-semibold transition ${
                filter === "terjadwal"
                  ? "bg-blue-500 text-white shadow-md"
                  : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
              }`}
            >
              Terjadwal ({stats.terjadwal})
            </button>
            <button
              onClick={() => setFilter("selesai")}
              className={`px-4 py-2 rounded-lg font-semibold transition ${
                filter === "selesai"
                  ? "bg-blue-500 text-white shadow-md"
                  : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
              }`}
            >
              Selesai ({stats.selesai})
            </button>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg p-20 text-center border border-gray-200">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mb-4"></div>
            <p className="text-gray-600">Memuat data pengajuan...</p>
          </div>
        ) : filteredPengajuan.length === 0 ? (
          <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg p-12 text-center border border-gray-200">
            <svg className="w-20 h-20 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-gray-500 text-lg font-semibold">Belum ada pengajuan</p>
            <p className="text-gray-400 text-sm mt-2">Pengajuan konseling akan muncul di sini</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredPengajuan.map((p, index) => (
              <div
                key={p.id}
                onClick={() => setSelectedPengajuan(p)}
                className="bg-white/80 backdrop-blur-sm border-2 border-gray-200 p-6 rounded-2xl shadow-md hover:shadow-lg hover:border-blue-300 transition-all cursor-pointer"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-500 rounded-xl flex items-center justify-center text-white text-xl font-bold shadow-md">
                      {p.nama_siswa.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-800">{p.nama_siswa}</h3>
                      <p className="text-sm text-gray-500">{p.kelas}</p>
                    </div>
                  </div>
                  <span className={getStatusStyle(p.status)}>{p.status}</span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="bg-blue-50 p-3 rounded-xl">
                    <p className="text-xs text-blue-600 font-semibold mb-1">Konselor</p>
                    <p className="text-gray-800 font-medium text-sm">{p.konselor_nama || "-"}</p>
                  </div>

                  <div className="bg-purple-50 p-3 rounded-xl">
                    <p className="text-xs text-purple-600 font-semibold mb-1">Tipe</p>
                    <span className={getTipeStyle(p.tipe)}>{p.tipe}</span>
                  </div>

                  <div className="bg-green-50 p-3 rounded-xl">
                    <p className="text-xs text-green-600 font-semibold mb-1">Tanggal</p>
                    <p className="text-gray-800 font-medium text-sm">
                      {new Date(p.created_at).toLocaleDateString("id-ID")}
                    </p>
                  </div>

                  <div className="bg-orange-50 p-3 rounded-xl">
                    <p className="text-xs text-orange-600 font-semibold mb-1">No</p>
                    <p className="text-gray-800 font-medium text-sm">{index + 1}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>


      {selectedPengajuan && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedPengajuan(null);
          }}
        >
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col">
       
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 rounded-t-2xl flex-shrink-0">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">Detail Pengajuan</h2>
                  <p className="text-blue-100 text-sm mt-1">Informasi lengkap pengajuan konseling</p>
                </div>
                <button
                  onClick={() => setSelectedPengajuan(null)}
                  className="text-white hover:bg-blue-500 rounded-full p-2 transition"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

          
            <div className="p-6 space-y-6 overflow-y-auto flex-1">
              <div className="flex items-center gap-4 pb-6 border-b border-gray-200">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-blue-500 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-md">
                  {selectedPengajuan.nama_siswa.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-800">{selectedPengajuan.nama_siswa}</h3>
                  <p className="text-gray-600">{selectedPengajuan.kelas}</p>
                </div>
              </div>


              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gray-50 p-4 rounded-xl">
                  <label className="text-sm text-gray-600 font-semibold">Konselor</label>
                  <p className="text-gray-800 font-medium mt-1">{selectedPengajuan.konselor_nama || "-"}</p>
                </div>

                <div className="bg-gray-50 p-4 rounded-xl">
                  <label className="text-sm text-gray-600 font-semibold">Tipe Konseling</label>
                  <p className="mt-1">
                    <span className={getTipeStyle(selectedPengajuan.tipe)}>{selectedPengajuan.tipe}</span>
                  </p>
                </div>

                <div className="bg-gray-50 p-4 rounded-xl">
                  <label className="text-sm text-gray-600 font-semibold">Tanggal Pengajuan</label>
                  <p className="text-gray-800 font-medium mt-1">
                    {new Date(selectedPengajuan.created_at).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric"
                    })}
                  </p>
                </div>

                <div className="bg-gray-50 p-4 rounded-xl">
                  <label className="text-sm text-gray-600 font-semibold">Status</label>
                  <p className="mt-1">
                    <span className={getStatusStyle(selectedPengajuan.status)}>{selectedPengajuan.status}</span>
                  </p>
                </div>
              </div>

              <div className="bg-orange-50 p-4 rounded-xl">
                <label className="text-sm text-orange-600 font-semibold block mb-2">Alasan Konseling</label>
                <p className="text-gray-800 leading-relaxed">{selectedPengajuan.deskripsi}</p>
              </div>
            </div>


            <div className="p-6 border-t bg-gray-50 rounded-b-2xl flex-shrink-0">
              <button
                onClick={() => setSelectedPengajuan(null)}
                className="w-full bg-gray-600 hover:bg-gray-700 text-white font-semibold py-3 px-4 rounded-xl transition-all"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}