// Vercel's upload skips every folder named "node_modules", but Expo puts fonts and
// images of packages under dist/assets/node_modules/... Without them the icons
// show as empty squares online. This renames that folder to "vendor" and updates
// every reference to it, so the deployed site finds its files.
const fs = require('node:fs');
const path = require('node:path');

const dist = path.join(__dirname, '..', 'dist');
const from = path.join(dist, 'assets', 'node_modules');
const to = path.join(dist, 'assets', 'vendor');

// Copy then delete: a plain rename can fail on Windows (EPERM).
if (fs.existsSync(from)) {
  fs.cpSync(from, to, { recursive: true });
  fs.rmSync(from, { recursive: true, force: true });
}

function rewrite(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      rewrite(full);
    } else if (/\.(js|html|css|json)$/.test(entry.name)) {
      const text = fs.readFileSync(full, 'utf8');
      const updated = text.split('assets/node_modules').join('assets/vendor');
      if (updated !== text) fs.writeFileSync(full, updated);
    }
  }
}
rewrite(dist);
fs.copyFileSync(path.join(__dirname, '..', 'vercel.json'), path.join(dist, 'vercel.json'));
console.log('dist is ready for Vercel');
