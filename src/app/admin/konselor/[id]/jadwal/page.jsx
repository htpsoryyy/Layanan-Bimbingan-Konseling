import AdminJadwalClient from "./client";

export default function Page({ params }) {
  return <AdminJadwalClient konselorId={params.id} />;
}
