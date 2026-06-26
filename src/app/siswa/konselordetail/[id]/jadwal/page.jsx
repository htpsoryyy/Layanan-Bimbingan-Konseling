import KonselorJadwalClient from "./client";

export default async function Page({ params }) {
  const { id } = await params; 

  return <KonselorJadwalClient konselorId={id} />;
}
