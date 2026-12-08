function getConfig() {
  const url = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!url || !key) return null;
  return { url, key };
}

async function sbFetch(path, options) {
  const cfg = getConfig();
  if (!cfg) {
    const err = new Error('SUPABASE_NOT_CONFIGURED');
    err.code = 'SUPABASE_NOT_CONFIGURED';
    throw err;
  }
  const opts = options || {};
  const baseHeaders = {
    'apikey': cfg.key,
    'Content-Type': 'application/json',
    'User-Agent': 'BizGrowthLabs-Scheduler/1.2'
  };
  if (!cfg.key.startsWith('sb_secret_') && !cfg.key.startsWith('sb_publishable_')) {
    baseHeaders['Authorization'] = 'Bearer ' + cfg.key;
  }
  const headers = Object.assign(baseHeaders, opts.headers || {});
  const res = await fetch(cfg.url + '/rest/v1/' + path, {
    method: opts.method || 'GET',
    headers,
    body: opts.body ? JSON.stringify(opts.body) : undefined
  });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
  if (!res.ok) {
    const msg = (data && (data.message || data.error_description || data.hint)) || ('Supabase error ' + res.status);
    const err = new Error(msg);
    err.status = res.status;
    throw err;
  }
  return data;
}

function formatItem(r) {
  return {
    id: r.id,
    type: r.type,
    title: r.title,
    date: r.item_date,
    time: r.start_time || '',
    endTime: r.end_time || '',
    platform: r.platform || '',
    status: r.status || 'Scheduled',
    driveLink: r.drive_link || '',
    caption: r.caption || '',
    location: r.location || '',
    link: r.meeting_link || '',
    notes: r.notes || '',
    clientConfirmed: Boolean(r.client_confirmed)
  };
}

function formatScript(s) {
  return {
    id: s.id,
    title: s.title,
    shootDate: s.shoot_date || '',
    fileUrl: s.file_url || '',
    fileName: s.file_name || '',
    fileData: s.file_data || '',
    notes: s.notes || '',
    createdAt: s.created_at
  };
}

function formatClient(row, items, scripts) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    handle: row.handle || '',
    contactName: row.contact_name || '',
    status: row.status || 'active',
    items: (items || []).map(formatItem),
    scripts: (scripts || []).map(formatScript)
  };
}

module.exports = { sbFetch, formatClient, formatItem, formatScript };
