import { NextResponse } from "next/server";
import connection from "../../../lib/database";

export async function GET(req) {
  let conn;
  try {
    const { searchParams } = new URL(req.url);
    const siswa_id = searchParams.get('siswa_id');

    if (!siswa_id) {
      return NextResponse.json(
        { success: false, message: "siswa_id wajib dikirim" },
        { status: 400 }
      );
    }

    conn = await connection.getConnection();

    // Ambil riwayat konseling siswa
    const [riwayat] = await conn.query(
      `SELECT 
        rk.id,
        rk.hasil,
        rk.kesimpulan,
        rk.tanggal,
        gp.nama as nama_guru,
        pk.tipe as tipe_konseling
      FROM riwayat_konseling rk
      LEFT JOIN guru_profil gp ON rk.guru_id = gp.id
      LEFT JOIN pengajuan_konseling pk ON rk.pengajuan_id = pk.id
      WHERE rk.siswa_id = ?
      ORDER BY rk.tanggal DESC`,
      [siswa_id]
    );

    return NextResponse.json({
      success: true,
      data: riwayat
    });

  } catch (error) {
    console.error("❌ Error GET /api/konselor/riwayat:", error);
    return NextResponse.json(
      { 
        success: false, 
        message: "Terjadi kesalahan server",
        error: error.message 
      },
      { status: 500 }
    );
  } finally {
    if (conn) conn.release();
  }
}