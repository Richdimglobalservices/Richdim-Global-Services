export type DashboardSummary = {
  waConn: null | {
    status: string;
    waba_id: string;
    phone_number_id: string;
    webhook_status: string;
    quality_rating: string;
  };
  messageStats: {
    total: number;
    sent: number;
    delivered: number;
    read: number;
    failed: number;
    incoming_today: number;
    outgoing_today: number;
  };
  conversations: Array<{ id: string; contact_name: string; last_message_preview: string; last_message_at: string }>;
  campaignSummary: { active: number; scheduled: number; completed: number; failed_sends: number };
  webhookHealth: { last_received: string | null; failed_events: number; processing_status: string | null; retry_queue: number };
};
