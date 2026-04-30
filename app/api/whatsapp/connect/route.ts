import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.redirect(new URL('/api/meta/connect-url', process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'));
}
