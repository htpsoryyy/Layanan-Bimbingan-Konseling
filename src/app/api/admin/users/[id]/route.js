import { NextResponse } from "next/server";
import connection from "../../../../lib/database";

// DELETE user
export async function DELETE(req, { params }) {
  try {
    const { id } = await params;

    const [result] = await connection.query(
      `DELETE FROM users WHERE id = ? AND role != 'admin'`,
      [id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, message: "User tidak ditemukan atau tidak bisa dihapus" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, message: "User berhasil dihapus" });
  } catch (error) {
    console.error("DELETE user error:", error);
    return NextResponse.json(
      { error: "SERVER_ERROR", detail: error.message },
      { status: 500 }
    );
  }
}

// UPDATE user (reset password)
export async function PUT(req, { params }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { password } = body;

    if (!password || password.length < 3) {
      return NextResponse.json(
        { success: false, message: "Password minimal 3 karakter" },
        { status: 400 }
      );
    }

    const [result] = await connection.query(
      `UPDATE users SET password = ? WHERE id = ? AND role != 'admin'`,
      [password, id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, message: "User tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, message: "Password berhasil direset" });
  } catch (error) {
    console.error("PUT user error:", error);
    return NextResponse.json(
      { error: "SERVER_ERROR", detail: error.message },
      { status: 500 }
    );
  }
}