export default function handler(req, res) {
  res.status(200).json({ publicKey: process.env.MP_PUBLIC_KEY })
}
