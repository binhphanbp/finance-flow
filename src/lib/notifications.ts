/**
 * Optional outbound notification dispatcher for production deployments.
 * Supports Resend Email API (`RESEND_API_KEY` + `CONTACT_TO_EMAIL`)
 * or a generic Slack/Discord/CRM webhook (`LEAD_WEBHOOK_URL`).
 * Safely operates as a no-op sandbox logger when credentials are unset.
 */
export interface NotificationPayload {
  channel: 'contact' | 'newsletter';
  subject: string;
  fields: Record<string, string>;
}

export interface NotificationResult {
  delivered: boolean;
  provider: 'resend' | 'webhook' | 'sandbox';
}

export async function dispatchNotification(
  payload: NotificationPayload
): Promise<NotificationResult> {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const recipientEmail = process.env.CONTACT_TO_EMAIL?.trim();
  const fromEmail =
    process.env.CONTACT_FROM_EMAIL?.trim() || 'FinanceFlow <noreply@financeflow.io>';

  if (resendKey && recipientEmail) {
    try {
      const textBody = Object.entries(payload.fields)
        .filter(([, val]) => Boolean(val))
        .map(([key, val]) => `${key}: ${val}`)
        .join('\n');

      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        signal: AbortSignal.timeout(4500),
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [recipientEmail],
          subject: `[FinanceFlow ${payload.channel.toUpperCase()}] ${payload.subject}`,
          text: textBody,
        }),
      });

      if (res.ok) {
        return { delivered: true, provider: 'resend' };
      }
    } catch {
      // Fall through cleanly without failing the user request
    }
  }

  const webhookUrl = process.env.LEAD_WEBHOOK_URL?.trim();
  if (webhookUrl) {
    try {
      const res = await fetch(webhookUrl, {
        method: 'POST',
        signal: AbortSignal.timeout(4000),
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service: 'finance-flow',
          timestamp: new Date().toISOString(),
          ...payload,
        }),
      });
      if (res.ok) {
        return { delivered: true, provider: 'webhook' };
      }
    } catch {
      // Fall through cleanly
    }
  }

  return { delivered: false, provider: 'sandbox' };
}
