import { createClient } from '@supabase/supabase-js';
// Valores públicos do projeto atual; configure as variáveis para outros ambientes.
export const supabase=createClient(
  import.meta.env.VITE_SUPABASE_URL || 'https://ablulunnpnixdrqfhifb.supabase.co',
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_Z9ep2bUyzWLlKVRuAuX_zQ_khplObeT',
);
