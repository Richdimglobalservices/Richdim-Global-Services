import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';

export type SessionUser = { id: string; role: 'user' | 'super_admin'; workspaceId: string; email?: string };

export async function getSessionUser(): Promise<SessionUser> {
  const cookieStore = await cookies();
  const userId = cookieStore.get('rgs_user_id')?.value;
  const workspaceId = cookieStore.get('rgs_workspace_id')?.value;
  const role = (cookieStore.get('rgs_role')?.value as 'user' | 'super_admin' | undefined) ?? 'user';

  if (!userId || !workspaceId) redirect('/account/signin');

  return { id: userId, workspaceId, role };
}
