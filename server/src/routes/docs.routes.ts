import { Router } from 'express';
import { getDb } from '../db/database.js';

export const docsRouter = Router();

const ENDPOINTS = [
  { method: 'GET', path: '/api/health', auth: 'Public', desc: 'Server status & active DB engine (PostgreSQL or SQLite)' },
  { method: 'GET', path: '/api/projects', auth: 'Public', desc: 'List all developments with configurations, amenities, images & updates' },
  { method: 'GET', path: '/api/projects/:slug', auth: 'Public', desc: 'Single project dossier (e.g. /api/projects/aurevia-celestia)' },
  { method: 'GET', path: '/api/statistics', auth: 'Public', desc: 'Homepage animated counter figures' },
  { method: 'GET', path: '/api/testimonials', auth: 'Public', desc: 'Sample homeowner stories' },
  { method: 'POST', path: '/api/enquiries', auth: 'Public', desc: 'Submit customer enquiry (Zod-validated + rate-limited)' },
  { method: 'POST', path: '/api/site-visits', auth: 'Public', desc: 'Book private site visit slot' },
  { method: 'POST', path: '/api/auth/login', auth: 'Public', desc: 'Authenticate staff and issue JWT Bearer token' },
  { method: 'GET', path: '/api/auth/me', auth: 'JWT Staff', desc: 'Inspect active authenticated staff profile' },
  { method: 'GET', path: '/api/admin/enquiries', auth: 'JWT Staff', desc: 'List all CRM leads and internal activity timelines' },
  { method: 'PATCH', path: '/api/admin/enquiries/:id', auth: 'JWT Staff', desc: 'Update lead status or assigned sales advisor' },
  { method: 'POST', path: '/api/admin/enquiries/:id/activities', auth: 'JWT Staff', desc: 'Add internal CRM note or call log' },
  { method: 'GET', path: '/api/admin/enquiries/export', auth: 'JWT Staff', desc: 'Download leads CSV export' },
  { method: 'GET', path: '/api/admin/site-visits', auth: 'JWT Staff', desc: 'List all site visit requests' },
  { method: 'PATCH', path: '/api/admin/site-visits/:id', auth: 'JWT Staff', desc: 'Update site visit status' },
  { method: 'PUT', path: '/api/admin/projects/:id', auth: 'JWT Staff', desc: 'Create or update a real estate project' },
  { method: 'POST', path: '/api/admin/projects/:id/updates', auth: 'JWT Staff', desc: 'Publish construction milestone update' },
  { method: 'PUT', path: '/api/admin/statistics', auth: 'JWT Staff', desc: 'Edit homepage count-up figures' },
  { method: 'POST', path: '/api/admin/upload', auth: 'JWT Staff', desc: 'Multipart upload for project images & brochures' },
];

docsRouter.get('/docs', (_req, res) => {
  const db = getDb();
  const rowsHtml = ENDPOINTS.map(
    (e) => `
    <tr>
      <td><span class="method ${e.method.toLowerCase()}">${e.method}</span></td>
      <td><code>${e.path}</code></td>
      <td><span class="badge ${e.auth === 'Public' ? 'pub' : 'priv'}">${e.auth}</span></td>
      <td>${e.desc}</td>
      <td>${
        e.method === 'GET' && e.auth === 'Public' && !e.path.includes(':')
          ? `<button onclick="tryEndpoint('${e.path}')">Test Live</button>`
          : '<span class="muted">—</span>'
      }</td>
    </tr>`,
  ).join('');

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>AUREVIA API Console &amp; Documentation</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #101216; color: #F5F1E8; margin: 0; padding: 40px 24px; }
  .wrap { max-width: 1120px; margin: 0 auto; }
  .eyebrow { color: #C8A96E; font-size: 11px; letter-spacing: 0.26em; text-transform: uppercase; }
  h1 { font-family: Georgia, serif; font-weight: 400; font-size: 38px; margin: 8px 0; }
  .meta { color: #A5A5A5; font-size: 14px; margin-bottom: 28px; }
  .pill { display: inline-block; border: 1px solid rgba(200,169,110,0.45); color: #C8A96E; padding: 4px 10px; font-size: 12px; }
  table { width: 100%; border-collapse: collapse; background: #191D24; border: 1px solid rgba(245,241,232,0.12); }
  th, td { text-align: left; padding: 12px 14px; border-bottom: 1px solid rgba(245,241,232,0.08); font-size: 13px; }
  th { color: #C8A96E; font-size: 11px; text-transform: uppercase; letter-spacing: 0.16em; background: #12151B; }
  code { font-family: ui-monospace, monospace; color: #DEC493; }
  .method { font-family: monospace; font-size: 11px; font-weight: 700; padding: 3px 7px; border: 1px solid; }
  .get { color: #6ee7b7; border-color: rgba(110,231,183,0.4); }
  .post { color: #93c5fd; border-color: rgba(147,197,253,0.4); }
  .put, .patch { color: #fcd34d; border-color: rgba(252,211,77,0.4); }
  .badge { font-size: 11px; padding: 2px 8px; border: 1px solid rgba(245,241,232,0.2); }
  .priv { color: #C8A96E; border-color: rgba(200,169,110,0.45); }
  button { background: #C8A96E; color: #101216; border: none; padding: 6px 12px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.12em; cursor: pointer; }
  button:hover { background: #DEC493; }
  .muted { color: #A5A5A5; }
  pre { background: #0C0E12; border: 1px solid rgba(200,169,110,0.3); padding: 16px; overflow: auto; max-height: 360px; font-size: 12px; color: #d1d5db; margin-top: 24px; }
</style>
</head>
<body>
<div class="wrap">
  <div class="eyebrow">AUREVIA Realty &amp; Developments • Backend API Management</div>
  <h1>REST API Explorer</h1>
  <p class="meta">Active Database Engine: <span class="pill">${db.mode.toUpperCase()}</span> &nbsp; Manage CRM data at <a href="/admin" style="color:#C8A96E">/admin</a></p>
  <table>
    <thead><tr><th>Method</th><th>Endpoint</th><th>Access</th><th>Description</th><th>Live Test</th></tr></thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <pre id="output">// Click "Test Live" on any public GET endpoint above to inspect live JSON from the database...</pre>
</div>
<script>
async function tryEndpoint(path) {
  const out = document.getElementById('output');
  out.textContent = 'Fetching ' + path + ' ...';
  try {
    const res = await fetch(path);
    const data = await res.json();
    out.textContent = '// HTTP ' + res.status + ' ' + path + '\\n' + JSON.stringify(data, null, 2);
  } catch (e) {
    out.textContent = 'Error: ' + e;
  }
}
</script>
</body>
</html>`);
});
