import { NextResponse } from "next/server";
import connection from "../../../../lib/database";

export async function PUT(req) {
  let conn;
  try {
    const { id, status } = await req.json();

    console.log('📥 [API] Update request:', { id, status });

    if (!id || !status) {
      return NextResponse.json(
        { success: false, message: "id dan status wajib dikirim" },
        { status: 400 }
      );
    }

    // Validasi status
    const validStatus = ['terjadwal', 'selesai', 'batal'];
    if (!validStatus.includes(status)) {
      return NextResponse.json(
        { success: false, message: "Status tidak valid" },
        { status: 400 }
      );
    }

    conn = await connection.getConnection();
    await conn.beginTransaction();

    // Ambil data pengajuan lengkap
    const [pengajuanRows] = await conn.query(
      `SELECT pk.*, j.guru_id, u.username as nama_siswa_db, u.kelas as kelas_db
       FROM pengajuan_konseling pk
       LEFT JOIN jadwal_guru j ON pk.jadwal_id = j.id
       LEFT JOIN users u ON pk.siswa_id = u.id
       WHERE pk.id = ?`,
      [id]
    );

    if (pengajuanRows.length === 0) {
      await conn.rollback();
      return NextResponse.json(
        { success: false, message: "Pengajuan tidak ditemukan" },
        { status: 404 }
      );
    }

    const pengajuan = pengajuanRows[0];
    console.log('📋 Data pengajuan:', pengajuan);

    // Jika status = selesai, pindahkan ke riwayat
    if (status === 'selesai') {
      // Cek apakah sudah ada di riwayat (untuk avoid duplicate)
      const [existingRiwayat] = await conn.query(
        'SELECT id FROM riwayat_konseling WHERE pengajuan_id = ?',
        [pengajuan.id]
      );

      if (existingRiwayat.length === 0) {
        // Insert ke tabel riwayat_konseling
        await conn.query(
          `INSERT INTO riwayat_konseling 
           (siswa_id, guru_id, pengajuan_id, hasil, kesimpulan, tanggal)
           VALUES (?, ?, ?, ?, ?, NOW())`,
          [
            pengajuan.siswa_id,
            pengajuan.guru_id,
            pengajuan.id,
            `Konseling ${pengajuan.tipe || 'umum'} telah selesai dilaksanakan`,
            pengajuan.deskripsi || '-'
          ]
        );

        console.log('✅ Data dipindahkan ke riwayat_konseling');
      } else {
        console.log('ℹ️ Data sudah ada di riwayat_konseling');
      }

      // UPDATE status pengajuan (jangan dihapus)
      await conn.query(
        'UPDATE pengajuan_konseling SET status = ? WHERE id = ?',
        ['selesai', id]
      );

      console.log('✅ Status pengajuan diupdate menjadi: selesai');

      // Kembalikan status jadwal_guru menjadi 'tersedia'
      if (pengajuan.jadwal_id) {
        await conn.query(
          `UPDATE jadwal_guru 
           SET status = 'tersedia', siswa_id = NULL 
           WHERE id = ?`,
          [pengajuan.jadwal_id]
        );

        console.log('✅ Jadwal guru dikembalikan ke tersedia');
      }
    } 
    // Jika status = batal
    else if (status === 'batal') {
      // UPDATE status pengajuan
      await conn.query(
        'UPDATE pengajuan_konseling SET status = ? WHERE id = ?',
        ['batal', id]
      );

      // Kembalikan status jadwal_guru menjadi 'tersedia'
      if (pengajuan.jadwal_id) {
        await conn.query(
          `UPDATE jadwal_guru 
           SET status = 'tersedia', siswa_id = NULL 
           WHERE id = ?`,
          [pengajuan.jadwal_id]
        );

        console.log('✅ Jadwal guru dikembalikan ke tersedia');
      }

      console.log('✅ Pengajuan dibatalkan');
    }
    // Status lainnya (terjadwal)
    else {
      await conn.query(
        'UPDATE pengajuan_konseling SET status = ? WHERE id = ?',
        [status, id]
      );

      console.log(`✅ Status pengajuan diupdate menjadi: ${status}`);
    }

    await conn.commit();

    return NextResponse.json({
      success: true,
      message: `Status berhasil diubah menjadi ${status}`,
      status: status
    });

  } catch (error) {
    if (conn) await conn.rollback();
    console.error("❌ Error PUT /api/konselor/pengajuan/update:", error);
    return NextResponse.json(
      { 
        success: false, 
        message: "Terjadi kesalahan server",
        error: error.message,
        details: error.toString()
      },
      { status: 500 }
    );
  } finally {
    if (conn) conn.release();
  }
}