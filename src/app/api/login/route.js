import { NextResponse } from "next/server";
import connection from "../../lib/database";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export async function POST(req) {
  const { identifier, password } = await req.json();

  try {
    const [rows] = await connection.execute(
      "SELECT * FROM users WHERE username=? OR email=? OR nipd=? LIMIT 1",
      [identifier, identifier, identifier]
    );

    if (rows.length === 0) {
      return NextResponse.json({
        success: false,
        message: "Pengguna tidak ditemukan",
      });
    }

    const user = rows[0];
    let isValidPassword = false;

    if (user.password === password) {
      isValidPassword = true;
      const hashed = await bcrypt.hash(password, 10);
      await connection.execute(
        "UPDATE users SET password=? WHERE id=?",
        [hashed, user.id]
      );
    } else {
      isValidPassword = await bcrypt.compare(password, user.password);
    }

    if (!isValidPassword) {
      return NextResponse.json({
        success: false,
        message: "Password salah",
      });
    }

    // Payload dasar untuk token
    let tokenPayload = {
      id: user.id,
      role: user.role,
      username: user.username,
      nipd: user.nipd,
      kelas: user.kelas,
    };

    // PENTING: Jika role guru, ambil guru_id dari guru_profil
    if (user.role === "guru") {
      const [guruData] = await connection.execute(
        "SELECT id FROM guru_profil WHERE nama = ? LIMIT 1",
        [user.username]
      );

      if (guruData.length > 0) {
        tokenPayload.guru_id = guruData[0].id;
        console.log('Guru ID found:', guruData[0].id);
      } else {
        console.warn('Guru profil tidak ditemukan untuk:', user.username);
      }
    }

    const token = jwt.sign(
      tokenPayload,
      "secret_key",
      { expiresIn: "1d" }
    );

    const redirect =
      user.role === "admin"
        ? "/admin/dashboard"
        : user.role === "guru"
        ? "/guru/dashboard"
        : "/siswa/dashboard";

    const res = NextResponse.json({
      success: true,
      token,
      redirect,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        nipd: user.nipd,
        kelas: user.kelas,
        guru_id: tokenPayload.guru_id || null,
      },
    });

    // Set token cookie (existing)
    res.cookies.set("token", token, {
      httpOnly: true,
      path: "/",
      maxAge: 60 * 60 * 24,
    });

    // Set user_session cookie (NEW - untuk kompatibilitas dengan /api/auth/session)
    res.cookies.set("user_session", JSON.stringify({
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      nipd: user.nipd,
      kelas: user.kelas,
      guru_id: tokenPayload.guru_id || null,
    }), {
      httpOnly: false,
      path: "/",
      maxAge: 60 * 60 * 24, // 24 jam
      sameSite: 'lax',
    });

    return res;
  } catch (err) {
    console.error("LOGIN ERROR:", err);
    return NextResponse.json({
      success: false,
      message: "Server error",
    });
  }
}