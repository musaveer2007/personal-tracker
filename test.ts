import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';

const envFile = fs.readFileSync('.env', 'utf-8');
const env: Record<string, string> = {};
envFile.split('\n').forEach(line => {
  const [key, ...rest] = line.split('=');
  if (key && rest.length > 0) env[key.trim()] = rest.join('=').trim();
});

const supabaseUrl = env['VITE_SUPABASE_URL'];
const supabaseKey = env['VITE_SUPABASE_ANON_KEY'];

const supabase = createClient(supabaseUrl, supabaseKey);

async function run() {
  console.log("Checking if opmussi exists in the database...");
  
  // Try to use the RPC we made earlier
  const { data: rpcData, error: rpcErr } = await supabase.rpc('search_users', { search_query: 'opmussi' });
  if (rpcErr) console.error("RPC Error:", rpcErr);
  else console.log("RPC Data:", rpcData);
}

run();
