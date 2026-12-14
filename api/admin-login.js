export default function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ ok: false, error: "Method not allowed" });
  const expected = process.env.GRUPZONE_ADMIN_PASSWORD;
  if (!expected) return res.status(503).json({ ok: false, error: "Admin password belum dikonfigurasi di Vercel." });
  const supplied = req.body && typeof req.body.password === "string" ? req.body.password : "";
  if (supplied.length !== expected.length || !require("crypto").timingSafeEqual(Buffer.from(supplied), Buffer.from(expected))) {
    return res.status(401).json({ ok: false, error: "Password salah." });
  }
  return res.status(200).json({ ok: true });
}