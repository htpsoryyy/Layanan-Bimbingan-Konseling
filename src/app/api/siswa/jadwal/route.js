import { NextResponse } from "next/server";
import connection from "../../../lib/database";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const nipd = searchParams.get("nipd");

    console.log(' [API Jadwal Siswa] Request NIPD:', nipd);

    if (!nipd) {
      return NextResponse.json(
        { success: false, message: "NIPD diperlukan" },
        { status: 400 }
      );
    }

    // Cari siswa_id berdasarkan NIPD
    const [userRows] = await connection.query(
      'SELECT id FROM users WHERE nipd = ? AND role = "siswa" LIMIT 1',
      [nipd]
    );

    if (userRows.length === 0) {
      console.log('[API Jadwal Siswa] Siswa tidak ditemukan untuk NIPD:', nipd);
      return NextResponse.json({
        success: true,
        data: []
      });
    }

    const siswa_id = userRows[0].id;
    console.log('[API Jadwal Siswa] Siswa ID found:', siswa_id);

    // Ambil jadwal konseling yang masih aktif (status = terjadwal)
    const [rows] = await connection.query(
      `SELECT 
        pk.id,
        pk.status,
        pk.tipe,
        pk.deskripsi,
        pk.created_at,
        jg.id AS jadwal_id,
        jg.hari,
        jg.jam,
        gp.nama AS guru_nama,
        gp.foto AS guru_foto,
        pk.guru_id
      FROM pengajuan_konseling pk
      JOIN jadwal_guru jg ON pk.jadwal_id = jg.id
      JOIN guru_profil gp ON pk.guru_id = gp.id
      WHERE pk.siswa_id = ? AND pk.status = 'terjadwal'
      ORDER BY 
        FIELD(jg.hari, 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'),
        jg.jam`,
      [siswa_id]
    );

    console.log('[API Jadwal Siswa] Found rows:', rows.length);
    console.log(' [API Jadwal Siswa] Data:', rows);

    return NextResponse.json({
      success: true,
      data: rows
    });

  } catch (error) {
    console.error("❌ Error GET /api/siswa/jadwal:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengambil data jadwal", error: error.message },
      { status: 500 }
    );
  }
}