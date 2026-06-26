import { NextResponse } from "next/server";
import connection from "../../../../../lib/database";

export async function GET(req, { params }) {
  try {
    const { jadwalId } = params;

    const [rows] = await connection.query(
      "SELECT * FROM jadwal_guru WHERE id=?",
      [jadwalId]
    );

    return NextResponse.json(rows[0]);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}
