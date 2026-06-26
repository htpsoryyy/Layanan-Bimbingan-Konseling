"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";

export default function KonselorDetailPage({ params }) {
  const router = useRouter();
  const konselorId = params.id;
  const [konselor, setKonselor] = useState(null);
  const [jadwal, setJadwal] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const resProfil = await fetch(`/api/guru/${konselorId}/profil`).catch(() => null);
        if (resProfil && resProfil.ok) {
          setKonselor(await resProfil.json());
        }

        const res = await fetch(`/api/konselor/${konselorId}/jadwal`);
        const data = await res.json();
        setJadwal(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
        setJadwal([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [konselorId]);

  function handlePilih(slot) {
    router.push(`/konselor/${konselorId}/pengajuan?jadwal_id=${slot.jadwal_id}&guru_id=${slot.guru_id}`);
  }

  if (loading) return <p className="p-6 text-center">Loading...</p>;

  return (
    <main className="px-6 py-8 max-w-3xl mx-auto">
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold">{konselor?.nama ?? "Detail Konselor"}</h1>
      </div>

      <div className="space-y-4">
        {jadwal.length === 0 && <p className="text-center text-gray-600">Belum ada jadwal untuk konselor ini.</p>}

        {jadwal.map((slot) => (
          <div key={slot.jadwal_id} className="flex items-center justify-between bg-white p-4 rounded-lg border">
            <div>
              <div className="font-semibold">{slot.hari} · {slot.jam}</div>
              <div className="text-sm text-gray-600">{slot.status}</div>
            </div>

            <div>
              {slot.status === "tersedia" ? (
                <button
                  onClick={() => handlePilih(slot)}
                  className="px-4 py-2 rounded bg-blue-600 text-white"
                >
                  Pilih
                </button>
              ) : (
                <button disabled className="px-4 py-2 rounded bg-gray-300 text-gray-800">
                  Terjadwal
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
