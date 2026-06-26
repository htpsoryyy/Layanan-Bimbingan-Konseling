import { NextResponse } from "next/server";
import connection from "../../../lib/database";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const nipd = searchParams.get("nipd");

    console.log('📥 [API Riwayat Siswa] Request NIPD:', nipd);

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
      console.log('❌ [API Riwayat Siswa] Siswa tidak ditemukan untuk NIPD:', nipd);
      return NextResponse.json({
        success: true,
        data: []
      });
    }

    const siswa_id = userRows[0].id;
    console.log('✅ [API Riwayat Siswa] Siswa ID found:', siswa_id);

    // Ambil riwayat konseling yang sudah selesai
    const [rows] = await connection.query(
      `SELECT 
        rk.id,
        rk.hasil,
        rk.kesimpulan,
        rk.tanggal,
        gp.nama AS guru_nama,
        gp.foto AS guru_foto,
        u.username AS siswa_nama,
        u.kelas AS siswa_kelas
      FROM riwayat_konseling rk
      JOIN guru_profil gp ON rk.guru_id = gp.id
      JOIN users u ON rk.siswa_id = u.id
      WHERE rk.siswa_id = ?
      ORDER BY rk.tanggal DESC`,
      [siswa_id]
    );

    console.log('📦 [API Riwayat Siswa] Found rows:', rows.length);

    return NextResponse.json({
      success: true,
      data: rows
    });

  } catch (error) {
    console.error("❌ Error GET /api/siswa/riwayat:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengambil riwayat konseling" },
      { status: 500 }
    );
  }
}