import { NextResponse } from "next/server";
import connection from "../../../../../../lib/database"; 

export async function POST(req, { params }) {
  let conn;
  try {
    const { id: konselorId, jadwalId } = await params;
    const { siswa_id, tipe, deskripsi } = await req.json();

    console.log('📥 [API] Params:', { konselorId, jadwalId });
    console.log('📥 [API] Body:', { siswa_id, tipe, deskripsi });

    // Validasi input
    if (!siswa_id || !tipe || !deskripsi) {
      return NextResponse.json(
        { success: false, message: "Semua field wajib diisi" },
        { status: 400 }
      );
    }

    if (!konselorId || !jadwalId) {
      return NextResponse.json(
        { success: false, message: "Parameter tidak valid" },
        { status: 400 }
      );
    }

    conn = await connection.getConnection();
    await conn.beginTransaction();

    // 1. Ambil data siswa (query by ID, bukan NIPD!)
    const [userRows] = await conn.query(
      'SELECT id, username, kelas, role FROM users WHERE id = ?',
      [siswa_id]
    );

    console.log('🔍 User check:', userRows);

    if (userRows.length === 0) {
      await conn.rollback();
      return NextResponse.json(
        { success: false, message: "Data siswa tidak ditemukan" },
        { status: 404 }
      );
    }

    const siswa = userRows[0];
    console.log('👤 Siswa found:', siswa);

    // Validasi role siswa
    if (siswa.role?.toLowerCase() !== 'siswa') {
      await conn.rollback();
      return NextResponse.json(
        { 
          success: false, 
          message: `User bukan siswa (role: ${siswa.role})` 
        },
        { status: 403 }
      );
    }

    // 2. Cek jadwal
    const [jadwalRows] = await conn.query(
      'SELECT * FROM jadwal_guru WHERE id = ? AND guru_id = ? AND status = "tersedia"',
      [jadwalId, konselorId]
    );

    if (jadwalRows.length === 0) {
      await conn.rollback();
      
      const [checkJadwal] = await conn.query(
        'SELECT * FROM jadwal_guru WHERE id = ? AND guru_id = ?',
        [jadwalId, konselorId]
      );
      
      if (checkJadwal.length === 0) {
        return NextResponse.json(
          { success: false, message: "Jadwal tidak ditemukan" },
          { status: 404 }
        );
      } else {
        return NextResponse.json(
          { success: false, message: "Jadwal sudah terisi" },
          { status: 400 }
        );
      }
    }

    const jadwal = jadwalRows[0];
    console.log('📅 Jadwal found:', jadwal);

    // 3. Cek duplikat pengajuan
    const [existingRows] = await conn.query(
      `SELECT id FROM pengajuan_konseling 
       WHERE siswa_id = ? AND guru_id = ? AND status = 'terjadwal'
       LIMIT 1`,
      [siswa_id, konselorId]
    );

    if (existingRows.length > 0) {
      await conn.rollback();
      return NextResponse.json(
        { success: false, message: "Anda sudah punya jadwal aktif dengan konselor ini" },
        { status: 400 }
      );
    }

    // 4. Validasi tipe
    const tipeNormalized = tipe.toLowerCase();
    const validTipe = ['sosial', 'kelompok', 'pribadi', 'pendidikan'];
    
    if (!validTipe.includes(tipeNormalized)) {
      await conn.rollback();
      return NextResponse.json(
        { success: false, message: "Tipe konseling tidak valid" },
        { status: 400 }
      );
    }

    // 5. Insert pengajuan
    const [result] = await conn.query(
      `INSERT INTO pengajuan_konseling 
       (siswa_id, guru_id, jadwal_id, nama_siswa, kelas, tipe, deskripsi, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'terjadwal')`,
      [
        siswa_id,
        konselorId,
        jadwalId,
        siswa.username,
        siswa.kelas,
        tipeNormalized,
        deskripsi
      ]
    );

    console.log('✅ Pengajuan inserted with ID:', result.insertId);

    // 6. Update jadwal
    await conn.query(
      `UPDATE jadwal_guru 
       SET status = 'terjadwal', siswa_id = ? 
       WHERE id = ?`,
      [siswa_id, jadwalId]
    );

    console.log('✅ Jadwal updated');

    await conn.commit();

    return NextResponse.json({
      success: true,
      message: "✅ Pengajuan berhasil dikirim!",
      data: {
        id: result.insertId,
        siswa_id,
        guru_id: konselorId,
        jadwal_id: jadwalId,
        status: 'terjadwal',
        hari: jadwal.hari,
        jam: jadwal.jam
      }
    });

  } catch (error) {
    if (conn) await conn.rollback();
    console.error("❌ Error:", error);
    
    let errorMessage = "Gagal mengirim pengajuan";
    
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      errorMessage = "Data tidak valid: siswa, guru, atau jadwal tidak ditemukan";
    }
    
    return NextResponse.json(
      { 
        success: false, 
        message: errorMessage,
        error: error.message
      },
      { status: 500 }
    );
  } finally {
    if (conn) conn.release();
  }
}