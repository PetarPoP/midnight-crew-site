// Server-only helpers shared by orders and garage requests.

/** Trims a user-typed string and caps its length; anything else becomes ''. */
export const clip = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

const post = (url: string, init: RequestInit) => fetch(url, { method: 'POST', signal: AbortSignal.timeout(5000), ...init }).catch(() => undefined)
const json = { 'content-type': 'application/json' }

type NotifyEnv = { TELEGRAM_BOT_TOKEN?: string; TELEGRAM_CHAT_ID?: string; NOTIFY_WEBHOOK?: string; RESEND_API_KEY?: string; MAIL_TO?: string; MAIL_FROM?: string }

/** Sends a message to every channel that is set up (Telegram, a Discord/Slack webhook, and mail when a subject is given). */
export function notify(env: NotifyEnv, text: string, mailSubject?: string) {
  return Promise.all([
    env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID
      ? post(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, { headers: json, body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text }) })
      : undefined,
    // allowed_mentions: customer text must never ping @everyone on Discord.
    env.NOTIFY_WEBHOOK ? post(env.NOTIFY_WEBHOOK, { headers: json, body: JSON.stringify({ content: text, text, allowed_mentions: { parse: [] } }) }) : undefined,
    mailSubject && env.RESEND_API_KEY && env.MAIL_TO
      ? post('https://api.resend.com/emails', {
          headers: { ...json, authorization: `Bearer ${env.RESEND_API_KEY}` },
          body: JSON.stringify({ from: env.MAIL_FROM || 'Midnight Crew <onboarding@resend.dev>', to: [env.MAIL_TO], subject: mailSubject, text }),
        })
      : undefined,
  ])
}
