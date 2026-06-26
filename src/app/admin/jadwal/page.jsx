"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function JadwalGuruAdmin() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [guruList, setGuruList] = useState([]);
  const [selectedGuru, setSelectedGuru] = useState(null);
  const [jadwalData, setJadwalData] = useState([]);

  const HARI = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"];
  const JAM = [
    "08.00 - 09.00",
    "09.30 - 10.30",
    "12.30 - 01.30",
    "02.00 - 03.00",
  ];

  useEffect(() => {
    fetchGuru();
  }, []);

  useEffect(() => {
    if (selectedGuru) {
      fetchJadwal(selectedGuru);
    }
  }, [selectedGuru]);

  async function fetchGuru() {
    try {
      const res = await fetch("/api/konselor");
      
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      
      const data = await res.json();
      console.log("Guru data:", data);
      
      setGuruList(data);
      if (data.length > 0) {
        setSelectedGuru(data[0].id);
      }
    } catch (error) {
      console.error("Error fetch guru:", error);
      alert("Gagal memuat daftar guru: " + error.message);
    }
  }

  async function fetchJadwal(guruId) {
    setLoading(true);
    try {
      const res = await fetch(`/api/konselor/${guruId}/jadwal`);
      
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      
      const data = await res.json();
      console.log("Jadwal data:", data);
      
      setJadwalData(data);
    } catch (error) {
      console.error("Error fetch jadwal:", error);
      alert("Gagal memuat jadwal: " + error.message);
    }
    setLoading(false);
  }

  function getStatusForSlot(hari, jam) {
    const slot = jadwalData.find((j) => j.hari === hari && j.jam === jam);
    return slot || { status: "tersedia", siswa_id: null, id: null };
  }

  async function handleToggleSlot(hari, jam) {
    const slot = getStatusForSlot(hari, jam);

    if (!slot.id) {
      alert("Slot ini belum ada di database!");
      return;
    }

    if (slot.status === "terjadwal") {
      alert("Jadwal ini sudah dibooking oleh siswa, tidak bisa diubah!");
      return;
    }

    const newStatus =
      slot.status === "tersedia" ? "tidak_tersedia" : "tersedia";

    try {
      const res = await fetch(`/api/konselor/${selectedGuru}/jadwal`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jadwal_id: slot.id,
          hari,
          jam,
          status: newStatus,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        console.log("Update berhasil");
        fetchJadwal(selectedGuru);
      } else {
        alert(`Gagal: ${data.message || "Terjadi kesalahan"}`);
      }
    } catch (error) {
      console.error("Error toggle slot:", error);
      alert("Terjadi kesalahan koneksi: " + error.message);
    }
  }

  function goBack() {
    if (typeof window !== 'undefined') {
      window.location.href = '/admin/dashboard';
    }
  }


  const stats = {
    tersedia: jadwalData.filter(j => j.status === "tersedia").length,
    terjadwal: jadwalData.filter(j => j.status === "terjadwal").length,
    tutup: jadwalData.filter(j => j.status === "tidak_tersedia").length,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-yellow-50 relative overflow-hidden">

      <div className="absolute top-0 right-0 w-96 h-96 bg-[#AAC4F5] rounded-full blur-[120px] opacity-30" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#FFF2C6] rounded-full blur-[100px] opacity-40" />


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
                <h1 className="text-3xl font-bold text-gray-800">Kelola Jadwal Guru</h1>
                <p className="text-gray-600 text-sm mt-1">Atur jadwal konseling untuk setiap guru BK</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 pb-10 relative z-10">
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
                <p className="text-3xl font-bold text-yellow-600 mt-1">{stats.terjadwal}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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


        <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-md p-6 mb-6 border border-gray-200">
          <label className="block text-sm font-semibold mb-3 text-gray-800">
            Pilih Guru / Konselor:
          </label>
          <select
            value={selectedGuru || ""}
            onChange={(e) => setSelectedGuru(Number(e.target.value))}
            className="w-full md:w-1/2 px-4 py-3 bg-white border border-gray-300 rounded-lg text-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {guruList.length === 0 ? (
              <option>Loading...</option>
            ) : (
              guruList.map((guru) => (
                <option key={guru.id} value={guru.id}>
                  {guru.nama}
                </option>
              ))
            )}
          </select>
        </div>


        {loading ? (
          <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg p-20 text-center border border-gray-200">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mb-4"></div>
            <p className="text-gray-600">Memuat jadwal...</p>
          </div>
        ) : (
          <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-md overflow-hidden border border-gray-200">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
                  <tr>
                    <th className="px-6 py-4 text-left font-semibold">Hari</th>
                    {JAM.map((jam) => (
                      <th
                        key={jam}
                        className="px-6 py-4 text-center font-semibold"
                      >
                        {jam}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {HARI.map((hari) => (
                    <tr key={hari} className="hover:bg-blue-50 transition">
                      <td className="px-6 py-4 font-semibold text-gray-800 bg-blue-50">
                        {hari}
                      </td>
                      {JAM.map((jam) => {
                        const slot = getStatusForSlot(hari, jam);
                        const isTersedia = slot.status === "tersedia";
                        const isTerjadwal = slot.status === "terjadwal";

                        return (
                          <td key={jam} className="px-6 py-4 text-center">
                            <button
                              onClick={() => handleToggleSlot(hari, jam)}
                              disabled={isTerjadwal}
                              className={`
                                w-full py-3 rounded-lg font-semibold transition-all
                                ${
                                  isTerjadwal
                                    ? "bg-yellow-100 text-yellow-700 cursor-not-allowed border-2 border-yellow-400"
                                    : isTersedia
                                    ? "bg-green-100 text-green-700 hover:bg-green-200 border-2 border-green-400"
                                    : "bg-red-100 text-red-700 hover:bg-red-200 border-2 border-red-400"
                                }
                              `}
                            >
                              {isTerjadwal
                                ? "Terjadwal"
                                : isTersedia
                                ? "Tersedia"
                                : "Tutup"}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}


        <div className="mt-6 bg-white/80 backdrop-blur-sm rounded-xl shadow-md p-6 border border-gray-200">
          <h3 className="font-semibold text-gray-800 mb-4">Keterangan:</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg border border-green-200">
              <div className="w-10 h-10 bg-green-100 border-2 border-green-400 rounded-lg flex-shrink-0"></div>
              <div>
                <p className="font-semibold text-green-800">Tersedia</p>
                <p className="text-xs text-green-600">Bisa dibooking siswa</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
              <div className="w-10 h-10 bg-yellow-100 border-2 border-yellow-400 rounded-lg flex-shrink-0"></div>
              <div>
                <p className="font-semibold text-yellow-800">Terjadwal</p>
                <p className="text-xs text-yellow-600">Sudah dibooking siswa</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-red-50 rounded-lg border border-red-200">
              <div className="w-10 h-10 bg-red-100 border-2 border-red-400 rounded-lg flex-shrink-0"></div>
              <div>
                <p className="font-semibold text-red-800">Tutup</p>
                <p className="text-xs text-red-600">Tidak tersedia</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}