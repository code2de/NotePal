// filepath: backend/src/supabaseClient.js
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

// Resolve the .env path explicitly to backend/.env so it works regardless of CWD
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envPath = path.resolve(__dirname, '..', '.env');
// Diagnostics: verify path resolution and presence, without exposing secrets
try {
  const exists = fs.existsSync(envPath);
  console.log(`[Notepal] dotenv loading from: ${envPath} (exists: ${exists}) | cwd: ${process.cwd()}`);
} catch (e) {
  console.warn('[Notepal] Failed checking .env path:', e?.message || String(e));
}

dotenv.config({ path: envPath });
// Also attempt default load as a fallback (covers cases where env is already present)
dotenv.config();

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
let supabase = null;
const hasUrl = Boolean(supabaseUrl && supabaseUrl.trim());
const hasKey = Boolean(supabaseKey && supabaseKey.trim());
if (!hasUrl || !hasKey) {
  console.warn(`[Notepal] Supabase is not configured. SUPABASE_URL present: ${hasUrl}, SUPABASE_KEY present: ${hasKey}. Ensure backend/.env exists and restart the server.`);
} else {
  supabase = createClient(supabaseUrl, supabaseKey);
}

export default supabase;