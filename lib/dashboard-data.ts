import { prisma } from './prisma';

const zeroStats = { total: 0, sent: 0, delivered: 0, read: 0, failed: 0, incomingToday: 0, outgoingToday: 0 };

export async function getDashboardData(workspaceId: string) {
  try {
    const dayStart = new Date(); dayStart.setHours(0, 0, 0, 0);
    const [waConn, messages, incomingToday, outgoingToday, conversations, campaigns, failedRecipients, webhookEvents, retryQueue] = await Promise.all([
      prisma.metaConnection.findFirst({ where: { workspaceId }, orderBy: { updatedAt: 'desc' } }),
      prisma.message.findMany({ where: { workspaceId }, select: { status: true, direction: true } }),
      prisma.message.count({ where: { workspaceId, direction: 'incoming', createdAt: { gte: dayStart } } }),
      prisma.message.count({ where: { workspaceId, direction: 'outgoing', createdAt: { gte: dayStart } } }),
      prisma.conversation.findMany({ where: { workspaceId }, orderBy: { updatedAt: 'desc' }, take: 10, include: { contact: true } }),
      prisma.campaign.findMany({ where: { workspaceId }, select: { status: true } }),
      prisma.campaignRecipient.count({ where: { workspaceId, status: 'failed' } as any }),
      prisma.webhookEvent.findMany({ where: { workspaceId }, orderBy: { createdAt: 'desc' }, take: 200, select: { status: true, createdAt: true } }),
      prisma.webhookEvent.count({ where: { workspaceId, status: 'retry_queued' } })
    ]);

    return {
      waConn,
      messageStats: messages.length ? {
        total: messages.length,
        sent: messages.filter((m) => m.direction === 'outgoing' && m.status === 'sent').length,
        delivered: messages.filter((m) => m.direction === 'outgoing' && m.status === 'delivered').length,
        read: messages.filter((m) => m.direction === 'outgoing' && m.status === 'read').length,
        failed: messages.filter((m) => m.status === 'failed').length,
        incomingToday,
        outgoingToday
      } : zeroStats,
      conversations,
      campaignSummary: {
        active: campaigns.filter((c) => c.status === 'active').length,
        scheduled: campaigns.filter((c) => c.status === 'scheduled').length,
        completed: campaigns.filter((c) => c.status === 'completed').length,
        failedSends: failedRecipients
      },
      webhookHealth: {
        lastReceived: webhookEvents[0]?.createdAt?.toISOString?.() ?? null,
        failedEvents: webhookEvents.filter((e) => e.status === 'failed').length,
        processingStatus: webhookEvents[0] ? 'processing' : 'idle',
        retryQueue
      },
      dbError: null
    };
  } catch {
    return { waConn: null, messageStats: zeroStats, conversations: [], campaignSummary: { active: 0, scheduled: 0, completed: 0, failedSends: 0 }, webhookHealth: { lastReceived: null, failedEvents: 0, processingStatus: 'idle', retryQueue: 0 }, dbError: 'Database connection is not configured yet.' };
  }
}
