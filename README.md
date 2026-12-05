# YARF PROJECT — Panduan Pasang
1. `npm install`
2. Buat project di supabase.com → SQL Editor → jalankan `supabase/schema.sql`.
3. Supabase → Authentication → Providers → Google: aktifkan, isi Client ID/Secret dari Google Cloud Console (OAuth Web). Authorized redirect URI di Google = URL callback yang ditampilkan Supabase. Di Supabase → URL Configuration, isi Site URL & Redirect URLs dengan domain Vercel kamu dan `http://localhost:5173`.
4. Salin `.env.example` ke `.env`, isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` (anon key saja; JANGAN pakai service role key).
5. `npm run dev`, login Google sekali, lalu di SQL Editor jalankan: `update public.profiles set role='admin' where email='EMAILMU@gmail.com';`
6. Deploy: push ke GitHub → Import di Vercel → tambahkan 2 env var di atas → Deploy.
Catatan: video ada di `public/videos/part1.mp4` & `part2.mp4` (tertukar? cukup tukar nama file). Waktu event diinput admin dalam UTC; tampilan otomatis WIB.
