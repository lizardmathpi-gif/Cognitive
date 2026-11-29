
const SUPABASE_URL = "https://vpnwvjijmmsnzuvkujmk.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_-vRz74nIRMUex8QDyrpgQA_88fU8NW1";

window.supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);
