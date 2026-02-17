import { onDocumentCreated } from "firebase-functions/v2/firestore"
import { onSchedule } from "firebase-functions/v2/scheduler"
import { onUserCreated } from "firebase-functions/v2/identity"

import admin from "firebase-admin"
import nodemailer from "nodemailer"

admin.initializeApp()

function getSmtpConfig() {
  const host = process.env.SMTP_HOST
  const port = Number(process.env.SMTP_PORT || "587")
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS
  const from = process.env.SMTP_FROM || "contact@kawerifytech.com"

  if (!host || !user || !pass) {
    throw new Error("Missing SMTP env vars. Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM.")
  }

  return { host, port, user, pass, from }
}

async function sendMail(params: { to: string; subject: string; text: string; html: string }) {
  const cfg = getSmtpConfig()

  const transporter = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.port === 465,
    auth: { user: cfg.user, pass: cfg.pass },
  })

  await transporter.sendMail({
    from: cfg.from,
    to: params.to,
    subject: params.subject,
    text: params.text,
    html: params.html,
  })
}

function escapeHtml(s: string) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;")
}

function formatMoney(n: number) {
  return `$${n.toFixed(2)}`
}

export const welcomeEmail = onUserCreated(async (event) => {
  const user = event.data
  if (!user?.email) return

  const name = user.displayName || ""
  const subject = "Welcome to Kawerify Tech"
  const text =
    `Hi ${name || "there"},\n\n` +
    "Thank you for creating an account with Kawerify Tech.\n" +
    "If you need help with anything (technical or anything else), contact us anytime.\n\n" +
    "WhatsApp/Call: +263 71 626 4988\n" +
    "Email: contact@kawerifytech.com\n\n" +
    "Kawerify Tech"

  const html = `
  <div style="font-family:Arial,sans-serif;line-height:1.6">
    <h2 style="margin:0 0 12px">Welcome${name ? `, ${escapeHtml(name)}` : ""}!</h2>
    <p style="margin:0 0 12px">Thank you for creating an account with <b>Kawerify Tech</b>.</p>
    <p style="margin:0 0 12px">If you need help with anything (technical or anything else), contact us anytime.</p>
    <p style="margin:0"><b>WhatsApp/Call:</b> +263 71 626 4988</p>
    <p style="margin:0"><b>Email:</b> contact@kawerifytech.com</p>
  </div>
  `.trim()

  await sendMail({ to: user.email, subject, text, html })
})

export const orderConfirmationEmail = onDocumentCreated("orders/{orderId}", async (event) => {
  const order = event.data?.data() as any
  if (!order) return

  const email = String(order?.customer?.email || "").trim()
  if (!email) return

  const orderId = String(order.id || event.params.orderId)
  const items: Array<any> = Array.isArray(order.items) ? order.items : []

  const linesText = items
    .map((i) => `- ${i.name} x${i.quantity} @ ${formatMoney(Number(i.price || 0))}`)
    .join("\n")

  const subtotal = Number(order?.summary?.subtotal || 0)
  const shipping = Number(order?.summary?.shipping || 0)
  const tax = Number(order?.summary?.tax || 0)
  const total = Number(order?.summary?.total || 0)

  const subject = `Thank you for your order ${orderId}`

  const text =
    `Thank you for your order!\n\n` +
    `Order: ${orderId}\n\n` +
    `Items:\n${linesText}\n\n` +
    `Subtotal: ${formatMoney(subtotal)}\nShipping: ${formatMoney(shipping)}\nTax: ${formatMoney(tax)}\nTotal: ${formatMoney(total)}\n\n` +
    `Need help? WhatsApp/Call +263 71 626 4988 or email contact@kawerifytech.com`

  const htmlLines = items
    .map(
      (i) =>
        `<tr><td style="padding:6px 0">${escapeHtml(i.name || "")}</td><td style="padding:6px 0" align="right">x${escapeHtml(i.quantity || 0)}</td><td style="padding:6px 0" align="right">${escapeHtml(formatMoney(Number(i.price || 0) * Number(i.quantity || 0)))}</td></tr>`,
    )
    .join("")

  const html = `
  <div style="font-family:Arial,sans-serif;line-height:1.6">
    <h2 style="margin:0 0 12px">Thank you for your order!</h2>
    <p style="margin:0 0 12px">Order <b>${escapeHtml(orderId)}</b> has been received.</p>

    <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse">
      <thead>
        <tr>
          <th align="left" style="padding:6px 0;border-bottom:1px solid #eee">Item</th>
          <th align="right" style="padding:6px 0;border-bottom:1px solid #eee">Qty</th>
          <th align="right" style="padding:6px 0;border-bottom:1px solid #eee">Total</th>
        </tr>
      </thead>
      <tbody>
        ${htmlLines}
      </tbody>
    </table>

    <div style="margin-top:12px;border-top:1px solid #eee;padding-top:12px">
      <div>Subtotal: <b>${escapeHtml(formatMoney(subtotal))}</b></div>
      <div>Shipping: <b>${escapeHtml(formatMoney(shipping))}</b></div>
      <div>Tax: <b>${escapeHtml(formatMoney(tax))}</b></div>
      <div style="font-size:16px;margin-top:6px">Total: <b>${escapeHtml(formatMoney(total))}</b></div>
    </div>

    <p style="margin:12px 0 0">Need help? WhatsApp/Call <b>+263 71 626 4988</b> or email <b>contact@kawerifytech.com</b>.</p>
  </div>
  `.trim()

  await sendMail({ to: email, subject, text, html })
})

export const abandonedCartReminder = onSchedule("every 60 minutes", async () => {
  const db = admin.firestore()
  const nowMs = Date.now()
  const sixHoursMs = 6 * 60 * 60 * 1000

  const snap = await db.collection("clients").get()

  const batch = db.batch()
  const sendTasks: Array<Promise<void>> = []

  for (const doc of snap.docs) {
    const data = doc.data() as any
    const cart = data?.cart
    if (!cart?.items || !Array.isArray(cart.items) || cart.items.length === 0) continue

    const updatedAtServer = cart.updatedAtServer
    const updatedAtMs = updatedAtServer?.toMillis ? updatedAtServer.toMillis() : null
    if (!updatedAtMs) continue

    if (nowMs - updatedAtMs < sixHoursMs) continue

    const lastReminder = data?.cartReminderSentAtServer
    const lastReminderMs = lastReminder?.toMillis ? lastReminder.toMillis() : null
    if (lastReminderMs && nowMs - lastReminderMs < sixHoursMs) continue

    const email = String(data?.email || "").trim()
    if (!email) continue

    const subject = "You left items in your cart"
    const text =
      "You still have items in your cart. If you need help completing your order, contact us anytime.\n\n" +
      "WhatsApp/Call: +263 71 626 4988\n" +
      "Email: contact@kawerifytech.com\n"

    const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.6">
      <h2 style="margin:0 0 12px">You left items in your cart</h2>
      <p style="margin:0 0 12px">If you need help completing your order, contact us anytime.</p>
      <p style="margin:0"><b>WhatsApp/Call:</b> +263 71 626 4988</p>
      <p style="margin:0"><b>Email:</b> contact@kawerifytech.com</p>
    </div>
    `.trim()

    sendTasks.push(sendMail({ to: email, subject, text, html }))

    batch.set(
      doc.ref,
      {
        cartReminderSentAt: new Date().toISOString(),
        cartReminderSentAtServer: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true },
    )
  }

  await Promise.allSettled(sendTasks)
  await batch.commit()
})
