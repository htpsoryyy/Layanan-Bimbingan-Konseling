"use client";

import { useEffect, useState } from "react";

export default function AdminJadwalClient({ konselorId }) {
  const [jadwal, setJadwal] = useState([]);
  const [loading, setLoading] = useState(true);

  async function loadJadwal() {
    const res = await fetch(`/api/konselor/${konselorId}/jadwal`);
    const data = await res.json();
    setJadwal(data);
    setLoading(false);
  }


  async function toggleStatus(id, current) {
    const newStatus = current === "tersedia" ? "tidak tersedia" : "tersedia";

    await fetch(`/api/konselor/${konselorId}/jadwal/${id}`, {
      method: "PUT",
      body: JSON.stringify({ status: newStatus }),
    });

    loadJadwal();
  }

  useEffect(() => {
    loadJadwal();
  }, []);

  if (loading) return <p>Loading...</p>;

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">Atur Ketersediaan Jadwal</h1>

      <div className="space-y-3">
        {jadwal.map((item) => (
          <div
            key={item.id}
            className="bg-white p-4 shadow rounded flex justify-between items-center"
          >
            <div>
              <p className="font-bold">{item.hari}</p>
              <p>{item.jam}</p>
            </div>

            <button
              onClick={() => toggleStatus(item.id, item.status)}
              className={`px-4 py-1 rounded text-white ${
                item.status === "tersedia" ? "bg-green-500" : "bg-gray-400"
              }`}
            >
              {item.status === "tersedia" ? "Tersedia" : "Tidak Tersedia"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
