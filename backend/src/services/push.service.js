import * as webpush from 'web-push'
import db from '../db/connection.js'
import { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT } from '../config/index.js'

let cachedKeys = null

function formatBRL(value) {
  return Number(value || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
}

export async function getVapidKeys() {
  if (VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
    return {
      publicKey: VAPID_PUBLIC_KEY.trim(),
      privateKey: VAPID_PRIVATE_KEY.trim(),
    }
  }

  if (cachedKeys) return cachedKeys

  const pubRow = await db.queryOne("SELECT value FROM app_settings WHERE key = 'vapid_public_key'")
  const privRow = await db.queryOne("SELECT value FROM app_settings WHERE key = 'vapid_private_key'")

  if (pubRow?.value && privRow?.value) {
    cachedKeys = { publicKey: pubRow.value, privateKey: privRow.value }
    return cachedKeys
  }

  const generated = webpush.generateVAPIDKeys()

  await db.transaction(async (tx) => {
    await tx.execute(
      `INSERT INTO app_settings (key, value, updated_at)
       VALUES ('vapid_public_key', $1, CURRENT_TIMESTAMP)
       ON CONFLICT(key) DO NOTHING`,
      [generated.publicKey]
    )
    await tx.execute(
      `INSERT INTO app_settings (key, value, updated_at)
       VALUES ('vapid_private_key', $1, CURRENT_TIMESTAMP)
       ON CONFLICT(key) DO NOTHING`,
      [generated.privateKey]
    )
  })

  const finalPub = await db.queryOne("SELECT value FROM app_settings WHERE key = 'vapid_public_key'")
  const finalPriv = await db.queryOne("SELECT value FROM app_settings WHERE key = 'vapid_private_key'")

  cachedKeys = {
    publicKey: finalPub?.value || generated.publicKey,
    privateKey: finalPriv?.value || generated.privateKey,
  }
  return cachedKeys
}

export async function sendJointNotificationToOthers({
  actorUserId,
  actorName,
  excludeEndpoint,
  kind,
  amount,
  freeAmount,
  lockedAmount,
  withdrawTarget,
  description,
}) {
  const keys = await getVapidKeys()
  webpush.setVapidDetails(VAPID_SUBJECT, keys.publicKey, keys.privateKey)

  const subs = excludeEndpoint
    ? await db.query(
        'SELECT endpoint, p256dh, auth FROM push_subscriptions WHERE endpoint != $1',
        [excludeEndpoint]
      )
    : await db.query(
        'SELECT endpoint, p256dh, auth FROM push_subscriptions WHERE user_id != $1',
        [actorUserId]
      )

  if (!subs || subs.length === 0) return { sent: 0 }

  const amountStr = formatBRL(amount)
  let title = 'Conta Conjunta • Nova Movimentação'
  let body = `${actorName} lançou ${amountStr}`

  if (kind === 'withdraw') {
    const targetLabel = withdrawTarget === 'locked' ? 'Saldo Não Mexer' : 'Saldo Livre'
    title = 'Conta Conjunta • Saída registrada'
    body = `${actorName} retirou ${amountStr} do ${targetLabel}`
  } else {
    title = 'Conta Conjunta • Novo Aporte'
    body = `${actorName} investiu ${amountStr} (Livre: ${formatBRL(freeAmount)} • Reserva: ${formatBRL(lockedAmount)})`
  }

  if (description) {
    body += ` — ${description}`
  }

  const payload = JSON.stringify({
    title,
    body,
    url: '/',
    tag: `joint-${Date.now()}`,
  })

  let sent = 0
  await Promise.allSettled(
    subs.map(async (sub) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: {
              p256dh: sub.p256dh,
              auth: sub.auth,
            },
          },
          payload,
          { TTL: 60 * 60 * 12 }
        )
        sent++
      } catch (err) {
        if (err?.statusCode === 404 || err?.statusCode === 410) {
          await db.execute('DELETE FROM push_subscriptions WHERE endpoint = $1', [sub.endpoint]).catch(() => {})
        }
      }
    })
  )

  return { sent }
}
