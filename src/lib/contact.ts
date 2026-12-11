import { createServerFn } from '@tanstack/react-start'
import { getRequestHeader } from '@tanstack/react-start/server'
import { clip } from './server/notify'

export type JoinInput = { name: string; instagram: string; car: string; message: string; website?: string }

/** "Tvoj auto? Javi se": saved in D1 and sent to the crew's mail (and Telegram, if set up). */
export const sendJoin = createServerFn({ method: 'POST' })
  .validator((raw: JoinInput) => {
    const d = (raw ?? {}) as Partial<JoinInput>
    return { name: clip(d.name, 60), instagram: clip(d.instagram, 40).replace(/^@/, ''), car: clip(d.car, 80), message: clip(d.message, 600), website: clip(d.website, 20) }
  })
  .handler(async ({ data }) => {
    if (data.website) return { ok: true } // honeypot
    if (data.name.length < 2 || data.car.length < 2 || !/^[\w.]{0,30}$/.test(data.instagram)) return { ok: false, error: 'Upiši ime, auto i ispravan Instagram.' }

    const { getDb, ipHash } = await import('./server/db')
    const { notify } = await import('./server/notify')
    const { db, env } = await getDb()
    const ip = await ipHash(getRequestHeader('cf-connecting-ip') ?? 'unknown')
    const n = await db.prepare(`SELECT COUNT(*) AS n FROM join_requests WHERE ip_hash = ? AND created_at > datetime('now','-1 hour')`).bind(ip).first<{ n: number }>()
    if ((n?.n ?? 0) >= 3) return { ok: false, error: 'Previše poruka, pokušaj kasnije.' }
    await db.prepare('INSERT INTO join_requests (ip_hash, name, instagram, car, message) VALUES (?,?,?,?,?)').bind(ip, data.name, data.instagram, data.car, data.message).run()

    const text = `🚗 Novi auto za garažu\nIme: ${data.name}\nInstagram: ${data.instagram ? '@' + data.instagram : '-'}\nAuto: ${data.car}\n${data.message ? `Poruka: ${data.message}` : ''}`.trim()
    await notify(env, text, `Garaža: ${data.car} (${data.name})`)
    return { ok: true }
  })
