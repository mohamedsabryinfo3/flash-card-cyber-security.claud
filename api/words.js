import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL);

// ينشئ الجدول تلقائيًا أول مرة (لا تحتاج تشغيل SQL يدويًا)
let ready;
const init = () =>
  (ready ??= sql`CREATE TABLE IF NOT EXISTS words (
      id SERIAL PRIMARY KEY,
      en TEXT NOT NULL,
      ar TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT now()
    )`.then(() => sql`CREATE UNIQUE INDEX IF NOT EXISTS words_en_uq ON words (lower(en))`));

const authed = (req) =>
  Boolean(process.env.ADMIN_KEY) && req.headers['x-admin-key'] === process.env.ADMIN_KEY;

export default async function handler(req, res) {
  try {
    await init();

    // القراءة متاحة للجميع
    if (req.method === 'GET') {
      const words = await sql`SELECT id, en, ar FROM words ORDER BY created_at DESC, id DESC`;
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({ words });
    }

    // الإضافة والحذف تحتاج مفتاح الأدمن
    if (!authed(req)) {
      return res.status(401).json({ error: 'مفتاح الأدمن غير صحيح أو غير مضبوط على الخادم' });
    }

    if (req.method === 'POST') {
      const list = (req.body?.words || [])
        .map((w) => [String(w.en || '').trim().slice(0, 200), String(w.ar || '').trim().slice(0, 300)])
        .filter(([a, b]) => a && b)
        .slice(0, 2000);
      if (!list.length) return res.status(400).json({ error: 'لا توجد كلمات صالحة' });
      const rows = await sql`
        INSERT INTO words (en, ar)
        SELECT * FROM unnest(${list.map((x) => x[0])}::text[], ${list.map((x) => x[1])}::text[])
        ON CONFLICT DO NOTHING
        RETURNING id`;
      return res.status(200).json({ inserted: rows.length, skipped: list.length - rows.length });
    }

    if (req.method === 'DELETE') {
      const id = parseInt(req.query.id, 10);
      if (!id) return res.status(400).json({ error: 'id مطلوب' });
      await sql`DELETE FROM words WHERE id = ${id}`;
      return res.status(200).json({ ok: true });
    }

    res.setHeader('Allow', 'GET, POST, DELETE');
    return res.status(405).json({ error: 'method not allowed' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'خطأ في الخادم أو قاعدة البيانات', detail: String(e.message || e) });
  }
}
