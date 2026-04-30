import { NextResponse } from 'next/server';
import { getDashboardData } from '../../../../lib/dashboard-data';
import { getSessionUser } from '../../../../lib/auth/session';

export async function GET() {
  const user = await getSessionUser();
  const data = await getDashboardData(user.workspaceId);
  return NextResponse.json(data, { status: 200 });
}
