// Writes website/admin/config.js from environment variables (on the web host)
// or from the local .env file (on your own PC).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const envFile = fileURLToPath(new URL('../.env', import.meta.url));
const outFile = fileURLToPath(new URL('../website/admin/config.js', import.meta.url));

const fileEnv = {};
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (match) fileEnv[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2');
  }
}

function read(name) {
  const value = (process.env[name] || fileEnv[name] || '').trim();
  if (!value) {
    console.error(`Missing ${name}. Set it on the web host, or in .env on your PC.`);
    process.exit(1);
  }
  return value;
}

const config = {
  supabaseUrl: read('SUPABASE_URL'),
  supabasePublishableKey: read('SUPABASE_PUBLISHABLE_KEY'),
};

// config.js is sent to every visitor, so a secret key must never end up in it.
function isSecretKey(key) {
  if (key.startsWith('sb_secret_')) return true;
  const payload = key.split('.')[1];
  if (!payload) return false;
  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString()).role === 'service_role';
  } catch {
    return false;
  }
}

if (isSecretKey(config.supabasePublishableKey)) {
  console.error('SUPABASE_PUBLISHABLE_KEY holds a secret key. Use the publishable key.');
  process.exit(1);
}

writeFileSync(outFile, `window.QUANTOO_CONFIG = ${JSON.stringify(config)};\n`);
console.log('Wrote website/admin/config.js');
