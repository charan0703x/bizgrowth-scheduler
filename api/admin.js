const { sbFetch, formatClient } = require('./_supabase');

function checkAuth(req) {
  const expected = process.env.ADMIN_PASSCODE || '07052006';
  return (req.headers['x-admin-passcode'] || '') === expected;
}

module.exports = async function handler(req, res) {
  if (!checkAuth(req)) return res.status(401).json({ error: 'Invalid admin passcode' });

  try {
    if (req.method === 'GET') {
      const clients = await sbFetch('scheduler_clients?select=*&order=created_at.desc');
      const items = await sbFetch('scheduler_items?select=*&order=item_date.asc');
      const byClient = {};
      for (const it of items) { (byClient[it.client_id] = byClient[it.client_id] || []).push(it); }
      return res.status(200).json({ clients: clients.map(c => formatClient(c, byClient[c.id] || [])) });
    }

    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      const action = body.action;

      if (action === 'create_client') {
        const created = await sbFetch('scheduler_clients', {
          method: 'POST',
          headers: { 'Prefer': 'return=representation' },
          body: {
            name: body.name,
            slug: body.slug,
            handle: body.handle || '',
            contact_name: body.contactName || '',
            status: body.status || 'active'
          }
        });
        return res.status(201).json({ ok: true, client: created[0] });
      }

      if (action === 'update_client') {
        await sbFetch('scheduler_clients?id=eq.' + encodeURIComponent(body.id), {
          method: 'PATCH',
          body: {
            name: body.name,
            slug: body.slug,
            handle: body.handle || '',
            contact_name: body.contactName || '',
            status: body.status || 'active'
          }
        });
        return res.status(200).json({ ok: true });
      }

      if (action === 'delete_client') {
        await sbFetch('scheduler_clients?id=eq.' + encodeURIComponent(body.id), { method: 'DELETE' });
        return res.status(200).json({ ok: true });
      }

      if (action === 'create_item') {
        await sbFetch('scheduler_items', {
          method: 'POST',
          body: {
            client_id: body.clientId,
            type: body.type,
            title: body.title,
            item_date: body.date,
            start_time: body.time || '',
            end_time: body.endTime || '',
            platform: body.platform || '',
            status: body.status || 'Scheduled',
            drive_link: body.driveLink || '',
            caption: body.caption || '',
            location: body.location || '',
            meeting_link: body.link || '',
            notes: body.notes || ''
          }
        });
        return res.status(201).json({ ok: true });
      }

      if (action === 'update_item') {
        await sbFetch('scheduler_items?id=eq.' + encodeURIComponent(body.id), {
          method: 'PATCH',
          body: {
            type: body.type,
            title: body.title,
            item_date: body.date,
            start_time: body.time || '',
            end_time: body.endTime || '',
            platform: body.platform || '',
            status: body.status || 'Scheduled',
            drive_link: body.driveLink || '',
            caption: body.caption || '',
            location: body.location || '',
            meeting_link: body.link || '',
            notes: body.notes || ''
          }
        });
        return res.status(200).json({ ok: true });
      }

      if (action === 'delete_item') {
        await sbFetch('scheduler_items?id=eq.' + encodeURIComponent(body.id), { method: 'DELETE' });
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
