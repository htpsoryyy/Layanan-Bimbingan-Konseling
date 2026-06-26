import KonselorJadwalClient from "./client";

export default async function Page({ params }) {
  const { id } = await params; // ← WAJIB

  return <KonselorJadwalClient konselorId={id} />;
}
