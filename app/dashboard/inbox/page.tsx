import Link from 'next/link';
import { getSessionUser } from '../../../lib/auth/session';
import { prisma } from '../../../lib/prisma';

export default async function InboxPage(){ const u=await getSessionUser(); const conversations=await prisma.conversation.findMany({where:{workspaceId:u.workspaceId},take:20,orderBy:{updatedAt:'desc'}}).catch(()=>[]); return <main className='p-6'><h1 className='text-xl font-semibold'>Inbox</h1>{conversations.length? <ul>{conversations.map((c:any)=><li key={c.id}>{c.id}</li>)}</ul>:<p>No conversations yet.</p>}<Link href='/dashboard/settings/whatsapp'>Send Test Message</Link></main>}
