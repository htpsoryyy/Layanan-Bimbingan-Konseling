import { NextResponse } from "next/server";

export async function middleware(request) {
  const url = request.nextUrl;
  
  
  const token = request.cookies.get('next-auth.session-token') || 
                request.cookies.get('__Secure-next-auth.session-token');
  

  const authHeader = request.headers.get('authorization');
  
  console.log('[Middleware] Path:', url.pathname);
  console.log('[Middleware] Token exists:', !!token);
  console.log('[Middleware] Auth header:', authHeader);
  
 
  const publicPaths = [
    "/",              
    "/login",         
    "/api/auth"      
  ];
  
  const isPublicPath = publicPaths.some(path => {
    if (path === "/") return url.pathname === "/";
    if (path === "/login") return url.pathname === "/login";
    return url.pathname.startsWith(path);
  });
  

  if (!token && !authHeader) {

    if (isPublicPath) {
      console.log('[Middleware] Public path access granted');
      return NextResponse.next();
    }

    console.log('[Middleware] No token, redirecting to login');
    

    const response = NextResponse.redirect(new URL("/login", request.url));
    response.cookies.delete('next-auth.session-token');
    response.cookies.delete('__Secure-next-auth.session-token');
    
    return response;
  }
  let role = null;
  
  try {
    if (authHeader) {
      const jwtToken = authHeader.replace('Bearer ', '');
      const payload = JSON.parse(atob(jwtToken.split(".")[1]));
      role = payload.role;
    }

    else if (token) {
    }
  } catch (err) {
    console.error('[Middleware] Token decode error:', err);
  }
  

  if (url.pathname === "/" || url.pathname === "/login") {
    console.log('[Middleware] Logged in user accessing public page');
    return NextResponse.next();
  }
  
  // Protect routes berdasarkan path
  if (url.pathname.startsWith("/admin")) {
    console.log('[Middleware] Admin route access');
    return NextResponse.next();
  }
  
  if (url.pathname.startsWith("/guru")) {
    console.log('[Middleware] Guru route access');
    return NextResponse.next();
  }
  
  if (url.pathname.startsWith("/siswa")) {
    console.log('[Middleware] Siswa route access');
    return NextResponse.next();
  }
  
  console.log('[Middleware] Access granted');
  return NextResponse.next();
}

// Protect semua routes kecuali static files
export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (images, etc)
     */
    '/((?!_next/static|_next/image|favicon.ico|assets|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};