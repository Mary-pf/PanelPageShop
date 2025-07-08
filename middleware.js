import { NextResponse } from 'next/server';

export function middleware(request) {
    console.log('🧠 Middleware triggered:', request.nextUrl.pathname);
  const userCookie = request.cookies.get('user');
  const { pathname } = request.nextUrl;

  if (pathname === '/') {
    if (!userCookie) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    try {
      const user = JSON.parse(userCookie.value);

      if (!user?.token) {
        return NextResponse.redirect(new URL('/login', request.url));
      }

      if (!user?.isProfileComplete) {
        return NextResponse.redirect(new URL('/complete-profile', request.url));
      }

      return NextResponse.redirect(new URL('/dashboard', request.url));
    } catch (e) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/dashboard', '/complete-profile'],
};
