"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

export default function ClientAuthCheck() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const publicPaths = ["/", "/login"];

    const isPublicPath = publicPaths.includes(pathname);

    if (isPublicPath) {
      return;
    }


    const token = localStorage.getItem("token");


    if (!token) {
      console.log("[ClientAuthCheck] No token, redirecting to login");
      router.push("/login");
      return;
    }

    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      

      const now = Date.now() / 1000;
      if (payload.exp && payload.exp < now) {
        console.log("[ClientAuthCheck] Token expired");
        localStorage.removeItem("token");
        router.push("/login");
        return;
      }


      if (pathname.startsWith("/admin") && payload.role !== "admin") {
        console.log("[ClientAuthCheck] Unauthorized admin access");
        router.push("/login");
        return;
      }

      if (pathname.startsWith("/guru") && payload.role !== "guru") {
        console.log("[ClientAuthCheck] Unauthorized guru access");
        router.push("/login");
        return;
      }

      if (pathname.startsWith("/siswa") && payload.role !== "siswa") {
        console.log("[ClientAuthCheck] Unauthorized siswa access");
        router.push("/login");
        return;
      }

      console.log(`[ClientAuthCheck] Auth OK for ${payload.role} on ${pathname}`);
    } catch (err) {
      console.error("[ClientAuthCheck] Token decode error:", err);
      localStorage.removeItem("token");
      router.push("/login");
    }
  }, [pathname, router]);

  return null; 
}
