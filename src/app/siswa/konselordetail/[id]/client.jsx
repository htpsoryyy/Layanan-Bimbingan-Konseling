"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function KonselorJadwalClient({ konselorId }) {
  const router = useRouter();
  const [jadwal, setJadwal] = useState([]);
  const [konselor, setKonselor] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const resJadwal = await fetch(`/api/konselor/${konselorId}/jadwal`);
        const dataJadwal = await resJadwal.json();
        setJadwal(Array.isArray(dataJadwal) ? dataJadwal : []);

        const resK = await fetch(`/api/konselor/${konselorId}`);
        const dataK = await resK.json();
        setKonselor(dataK);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [konselorId]);

  async function handlePilih(j) {
    if (j.status !== "tersedia") {
      if (j.status === "tidak_tersedia") {
        alert("Maaf, jadwal ini telah ditutup oleh admin.");
      } else if (j.status === "terjadwal") {
        alert("Maaf, jadwal ini sudah penuh.");
      }
      return;
    }

    const siswa_id = localStorage.getItem("user_id");

    if (!siswa_id) {
      alert("Harus login dulu!");
      return;
    }

    router.push(
      `/siswa/pengajuan?konselor=${konselorId}&jadwal=${j.id}&hari=${j.hari}&jam=${j.jam}`
    );
  }

  function goBack() {
    if (typeof window !== 'undefined') {
      window.history.back();
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-yellow-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mb-4"></div>
          <p className="text-gray-600">Memuat jadwal...</p>
        </div>
      </div>
    );
  }

  const grouped = jadwal.reduce((acc, item) => {
    if (!acc[item.hari]) acc[item.hari] = [];
    acc[item.hari].push(item);
    return acc;
  }, {});

  const stats = {
    tersedia: jadwal.filter(j => j.status === "tersedia").length,
    terjadwal: jadwal.filter(j => j.status === "terjadwal").length,
    tutup: jadwal.filter(j => j.status === "tidak_tersedia").length,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-yellow-50 relative overflow-hidden">

      <div className="absolute top-0 right-0 w-96 h-96 bg-[#AAC4F5] rounded-full blur-[120px] opacity-30" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#FFF2C6] rounded-full blur-[100px] opacity-40" />


      <div className="relative z-10 mb-10 px-6 py-10">
        <div className="max-w-4xl mx-auto">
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
                <h1 className="text-3xl font-bold text-gray-800">Jadwal Konseling</h1>
                <p className="text-gray-600 text-sm mt-1">Pilih jadwal yang tersedia</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 pb-10 relative z-10">

        {konselor && (
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-lg p-8 mb-6 border border-blue-100">
            <div className="flex flex-col md:flex-row items-center gap-6">
              <img
                src={`/assets/${konselor.foto}`}
                className="w-32 h-32 object-cover rounded-full border-4 border-blue-400 shadow-lg"
                alt={konselor.nama}
              />
              <div className="flex-1 text-center md:text-left">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">{konselor.nama}</h2>
                <p className="text-gray-600">{konselor.motivasi}</p>
              </div>
            </div>
          </div>
        )}


        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-white/80 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Tersedia</p>
                <p className="text-3xl font-bold text-green-600 mt-1">{stats.tersedia}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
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
                <p className="text-gray-600 text-sm font-medium">Tutup</p>
                <p className="text-3xl font-bold text-red-600 mt-1">{stats.tutup}</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {Object.keys(grouped).map((hari) => (
            <div key={hari} className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-4">
                <h3 className="text-xl font-bold">{hari}</h3>
              </div>

              <div className="p-6 space-y-3">
                {grouped[hari].map((item) => {
                  const isTersedia = item.status === "tersedia";
                  const isTerjadwal = item.status === "terjadwal";
                  const isTutup = item.status === "tidak_tersedia";

                  return (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all ${
                        isTersedia
                          ? "bg-green-50 border-green-300 hover:border-green-400 hover:shadow-md"
                          : isTerjadwal
                          ? "bg-blue-50 border-blue-200"
                          : "bg-gray-50 border-gray-200"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <span
                          className={`px-4 py-2 rounded-full text-xs font-bold ${
                            isTersedia
                              ? "bg-green-500 text-white"
                              : isTerjadwal
                              ? "bg-blue-500 text-white"
                              : "bg-gray-500 text-white"
                          }`}
                        >
                          {isTersedia ? "TERSEDIA" : isTerjadwal ? "PENUH" : "TUTUP"}
                        </span>
                        
                        <div className="flex items-center gap-2">
                          <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <p className="font-bold text-gray-800 text-lg">{item.jam}</p>
                        </div>
                      </div>

                      {isTersedia ? (
                        <button
                          onClick={() => handlePilih(item)}
                          className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-semibold transition-all shadow-md hover:shadow-lg"
                        >
                          Pilih Jadwal
                        </button>
                      ) : isTerjadwal ? (
                        <button
                          disabled
                          className="px-6 py-2 bg-blue-200 text-blue-600 rounded-lg font-semibold cursor-not-allowed"
                        >
                          Penuh
                        </button>
                      ) : (
                        <button
                          disabled
                          className="px-6 py-2 bg-gray-300 text-gray-600 rounded-lg font-semibold cursor-not-allowed"
                        >
                          Tidak Tersedia
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>


        <div className="mt-6 bg-white/80 backdrop-blur-sm rounded-xl shadow-md p-6 border border-gray-200">
          <h3 className="font-semibold text-gray-800 mb-4">Keterangan:</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg border border-green-200">
              <div className="w-16 h-10 bg-green-500 rounded-lg flex items-center justify-center flex-shrink-0">
                <span className="text-white text-xs font-bold">TERSEDIA</span>
              </div>
              <div>
                <p className="font-semibold text-green-800 text-sm">Tersedia</p>
                <p className="text-xs text-green-600">Bisa dibooking</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <div className="w-16 h-10 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
                <span className="text-white text-xs font-bold">PENUH</span>
              </div>
              <div>
                <p className="font-semibold text-blue-800 text-sm">Penuh</p>
                <p className="text-xs text-blue-600">Sudah dibooking</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
              <div className="w-16 h-10 bg-gray-500 rounded-lg flex items-center justify-center flex-shrink-0">
                <span className="text-white text-xs font-bold">TUTUP</span>
              </div>
              <div>
                <p className="font-semibold text-gray-800 text-sm">Tutup</p>
                <p className="text-xs text-gray-600">Ditutup admin</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}