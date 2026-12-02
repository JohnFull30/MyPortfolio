const fs = require('fs');
const source = 'src/config/betaApps.json';
const apps = JSON.parse(fs.readFileSync(source, 'utf8'));
if (!Array.isArray(apps) || apps.some(app => !/^[a-z0-9-]{1,64}$/.test(app.id) || typeof app.name !== 'string' || !app.name.trim() || typeof app.acceptingTesters !== 'boolean') || new Set(apps.map(app => app.id)).size !== apps.length) {
  throw new Error('Beta app configuration needs unique stable IDs, names, and boolean acceptingTesters values.');
}
fs.copyFileSync(source, 'supabase/functions/_shared/betaApps.json');
