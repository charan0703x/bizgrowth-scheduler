const { sbFetch, formatClient } = require('./_supabase');

module.exports = async function handler(req, res) {
  const slug = String((req.query && req.query.slug) || '').trim().toLowerCase();
  if (!slug) return res.status(400).json({ error: 'Missing client slug' });

  try {
    const found = await sbFetch('scheduler_clients?slug=eq.' + encodeURIComponent(slug) + '&select=*');
    if (!found || !found.length) return res.status(404).json({ error: 'Client portal not found' });
    const clientRow = found[0];
    if (clientRow.status !== 'active') return res.status(403).json({ error: 'inactive' });

    if (req.method === 'GET') {
      const items = await sbFetch('scheduler_items?client_id=eq.' + encodeURIComponent(clientRow.id) + '&select=*&order=item_date.asc');
      let scripts = [];
      try {
        scripts = await sbFetch('scheduler_scripts?client_id=eq.' + encodeURIComponent(clientRow.id) + '&select=*&order=created_at.desc');
      } catch (e) {
        scripts = [];
      }
      return res.status(200).json({ client: formatClient(clientRow, items, scripts) });
    }

    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      if (body.action === 'toggle_confirm' && body.itemId) {
        await sbFetch('scheduler_items?id=eq.' + encodeURIComponent(body.itemId) + '&client_id=eq.' + encodeURIComponent(clientRow.id), {
          method: 'PATCH',
          body: { client_confirmed: Boolean(body.confirmed) }
        });
        return res.status(200).json({ ok: true });
      }
      return res.status(400).json({ error: 'Unknown action' });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    if (err.code === 'SUPABASE_NOT_CONFIGURED') return res.status(503).json({ error: 'SUPABASE_NOT_CONFIGURED' });
    return res.status(500).json({ error: err.message || 'Server error' });
  }
};
