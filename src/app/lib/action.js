"use server";

import connection from "../lib/database";      // pastikan database.js kamu sudah benar
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// ===============================
// 1. REGISTER USER (Admin/Guru/Siswa)
// ===============================
export async function registerUser({ nip, nipd, nama, password, role }) {
  try {
    const hashed = await bcrypt.hash(password, 10);

    const values = [nip || null, nipd || null, nama, hashed, role];

    const sql = `
      INSERT INTO users (nip, nipd, nama, password, role)
      VALUES (?, ?, ?, ?, ?)
    `;

    const [result] = await connection.query(sql, values);

    return {
      success: true,
      message: "Akun berhasil dibuat!",
      id: result.insertId,
    };

  } catch (err) {
    console.error("Register Error:", err);
    return { success: false, message: "Gagal registrasi" };
  }
}


// ===============================
// 2. LOGIN USER
// ===============================
export async function loginUser(identifier, password) {
  try {
    // boleh login pakai: NIP, NIPD, atau NAMA
    const sql = `
      SELECT * FROM users 
      WHERE nip = ? OR nipd = ? OR nama = ?
      LIMIT 1
    `;
    const [rows] = await connection.query(sql, [identifier, identifier, identifier]);

    if (rows.length === 0) {
      return { success: false, message: "Akun tidak ditemukan!" };
    }

    const user = rows[0];

    // cek password
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return { success: false, message: "Password salah!" };
    }

    // buat token
    const token = jwt.sign(
      {
        id: user.id,
        nama: user.user,
        nip: user.nip,
        nipd: user.nipd,
        role: user.role,
      },
      process.env.JWT_SECRET || "jwtsecret123",
      { expiresIn: "7d" }
    );

    // tentukan redirect berdasarkan role
    let redirect = "/login";

    if (user.role === "admin") redirect = "/admin/dashboard";
    if (user.role === "guru") redirect = "/guru/dashboard";
    if (user.role === "siswa") redirect = "/siswa/dashboard";

    return {
      success: true,
      message: "Login berhasil!",
      redirect,
      token,
      role: user.role,
    };
  } catch (err) {
    console.error("Login Error:", err);
    return { success: false, message: "Login gagal!" };
  }
}


// ===============================
// 3. AMBIL DATA USER BY ID
// ===============================
export async function getUserById(id) {
  try {
    const sql = "SELECT id, nip, nipd, nama, role FROM users WHERE id = ?";
    const [rows] = await connection.query(sql, [id]);

    if (rows.length === 0) return null;

    return rows[0];
  } catch (err) {
    console.error("GetUser Error:", err);
    return null;
  }
}


// ===============================
// 4. BUAT PENGAJUAN KONSELING SISWA
// ===============================
export async function createPengajuan({ siswa_id, guru_id, jenis, deskripsi }) {
  try {
    const sql = `
      INSERT INTO pengajuan (siswa_id, guru_id, jenis, deskripsi, status)
      VALUES (?, ?, ?, ?, 'pending')
    `;

    const values = [siswa_id, guru_id, jenis, deskripsi];
    const [result] = await connection.query(sql, values);

    return { success: true, message: "Pengajuan berhasil dibuat!" };

  } catch (err) {
    console.error("Pengajuan Error:", err);
    return { success: false, message: "Gagal membuat pengajuan." };
  }
}


// ===============================
// 5. AMBIL SEMUA PENGAJUAN SISWA
// ===============================
export async function getPengajuanBySiswa(siswa_id) {
  try {
    const sql = `
      SELECT p.*, u.nama AS guru_nama
      FROM pengajuan p
      LEFT JOIN users u ON u.id = p.guru_id
      WHERE siswa_id = ?
      ORDER BY p.id DESC
    `;

    const [rows] = await connection.query(sql, [siswa_id]);
    return rows;

  } catch (err) {
    console.error("GetPengajuan Error:", err);
    return [];
  }
}


// ===============================
// 6. GURU UPDATE STATUS PENGAJUAN
// ===============================
export async function updateStatusPengajuan(id, status) {
  try {
    const sql = `
      UPDATE pengajuan 
      SET status = ?
      WHERE id = ?
    `;
    const [result] = await connection.query(sql, [status, id]);

    return { success: true, message: "Status berhasil diperbarui." };

  } catch (err) {
    console.error("UpdateStatus Error:", err);
    return { success: false, message: "Gagal memperbarui status." };
  }
}