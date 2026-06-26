import { NextResponse } from "next/server";
import connection from "../../../lib/database";

export async function GET(req) {
  let conn;
  try {
    const { searchParams } = new URL(req.url);
    const kelas = searchParams.get('kelas');
    const search = searchParams.get('search');

    conn = await connection.getConnection();

    // Base query
    let query = `
      SELECT 
        id,
        username as nama,
        nipd,
        kelas,
        email,
        created_at
      FROM users 
      WHERE role = 'siswa'
    `;

    const params = [];

    // Filter by kelas
    if (kelas && kelas !== 'all') {
      query += ' AND kelas = ?';
      params.push(kelas);
    }

    // Filter by search (nama atau nipd)
    if (search) {
      query += ' AND (username LIKE ? OR nipd LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY kelas, username';

    const [siswaList] = await conn.query(query, params);

    // Get unique kelas list
    const [kelasList] = await conn.query(`
      SELECT DISTINCT kelas 
      FROM users 
      WHERE role = 'siswa' AND kelas IS NOT NULL
      ORDER BY kelas
    `);

    // Get statistics
    const [stats] = await conn.query(`
      SELECT 
        COUNT(*) as total_siswa,
        COUNT(DISTINCT kelas) as total_kelas
      FROM users 
      WHERE role = 'siswa'
    `);

    return NextResponse.json({
      success: true,
      data: {
        siswa: siswaList,
        kelas: kelasList.map(k => k.kelas),
        stats: stats[0]
      }
    });

  } catch (error) {
    console.error("❌ Error GET /api/konselor/siswa:", error);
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