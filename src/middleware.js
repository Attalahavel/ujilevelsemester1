import { NextResponse } from 'next/server';

// Routes yang memerlukan authentication
const protectedRoutes = ['/dashboard-admin', '/dashboard-siswa', '/admin', '/guard'];

// Routes berdasarkan role
const roleRoutes = {
  admin: ['/dashboard-admin', '/admin'],
  librarian: ['/dashboard-admin', '/admin'],
  user: ['/dashboard-siswa'],
  guard: ['/guard']
};

export function middleware(request) {
  const { pathname } = request.nextUrl;
  
  // Skip middleware untuk static files dan API routes
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  // Cek apakah route memerlukan authentication
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));
  
  if (isProtectedRoute) {
    // Ambil token dari cookies
    const token = request.cookies.get('auth_token')?.value;
    
    if (!token) {
      // Redirect ke login jika tidak ada token
      return NextResponse.redirect(new URL('/login', request.url));
    }

    // TODO: Decode JWT token untuk mendapatkan user role
    // Untuk sekarang, kita akan menggunakan basic validation
    
    // Redirect berdasarkan path
    if (pathname.startsWith('/dashboard-admin')) {
      // Validasi admin route
      // Jika user bukan admin, redirect ke login
      // (Implementasi JWT decode akan ditambahkan)
    } else if (pathname.startsWith('/dashboard-siswa')) {
      // Validasi siswa route
      // Jika user bukan siswa, redirect ke dashboard yang sesuai
    }
  }

  // Redirect dashboard lama ke dashboard baru berdasarkan role
  if (pathname === '/dashboard') {
    return NextResponse.redirect(new URL('/dashboard-siswa', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};