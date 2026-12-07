const PRICES = { 1: 60000, 2: 120000, 3: 180000 }
const DELIVERY_COST = 10000

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()

  const { token, payment_method_id, installments, issuer_id, payer, qty, delivery } = req.body

  const basePrice = PRICES[Number(qty)]
  if (!basePrice) return res.status(400).json({ error: 'Cantidad inválida' })

  const total = basePrice + (delivery ? DELIVERY_COST : 0)

  const mpRes = await fetch('https://api.mercadopago.com/v1/payments', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`,
      'X-Idempotency-Key': `otopush-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    },
    body: JSON.stringify({
      token,
      installments: Number(installments),
      transaction_amount: total,
      payment_method_id,
      issuer_id,
      description: `OTOPUSH – ${qty} par${qty > 1 ? 'es' : ''} de protectores auditivos`,
      payer,
    }),
  })

  const data = await mpRes.json()
  if (!mpRes.ok) return res.status(502).json({ error: data.message || 'Error procesando pago' })

  res.status(200).json({ status: data.status, statusDetail: data.status_detail, id: data.id })
}
