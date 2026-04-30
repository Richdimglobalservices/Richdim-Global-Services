import { NextResponse } from 'next/server';

export async function GET() {
  const appId = process.env.META_APP_ID;
  const callback = encodeURIComponent('https://api.rgs-chat.com/api/meta/embedded-signup/callback');
  if (!appId) return NextResponse.json({ error: 'META_APP_ID missing' }, { status: 500 });
  const scope = encodeURIComponent('business_management,whatsapp_business_management,whatsapp_business_messaging');
  const url = `https://www.facebook.com/v20.0/dialog/oauth?client_id=${appId}&redirect_uri=${callback}&scope=${scope}&response_type=code`;
  return NextResponse.redirect(url);
}
