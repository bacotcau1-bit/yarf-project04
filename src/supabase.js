import {createClient} from '@supabase/supabase-js';
export const supabase=createClient(import.meta.env.VITE_SUPABASE_URL||'https://cpczpnvwquqkegbxijxg.supabase.co',import.meta.env.VITE_SUPABASE_ANON_KEY||'sb_publishable_mjVLQVxSxe2V6lLwGk282A_rMG--PO6');
