-- =====================================================================
-- Kunci kontrol demo dari klien publik.
--
-- Publishable key ikut ke bundle browser, jadi siapa pun bisa memanggil RPC
-- yang di-grant ke anon. Fungsi yang mengubah data secara massal (reset,
-- mesin waktu, tambah poin, settlement) kini hanya bisa dijalankan dari
-- SQL Editor Supabase (role postgres), mis.:  select demo_reset();
--
-- Fungsi baca (demo_state, demo_list_users, get_audit) tetap terbuka.
-- =====================================================================

revoke execute on function
  demo_time_travel(int, int, int),
  demo_jump_to_deadline(uuid, int),
  demo_reset_clock(),
  demo_set_tp_adapter(boolean),
  demo_grant_points(text, bigint, bigint),
  demo_race_last_slot(uuid, text, text),
  demo_reset(),
  run_settlement_batch()
from public, anon, authenticated;

-- Fungsi baru di migrasi berikutnya tidak otomatis bisa dipanggil klien;
-- RPC publik wajib di-grant eksplisit seperti di 20261021000002_demo.sql.
alter default privileges for role postgres revoke execute on functions from public;
alter default privileges for role postgres in schema public revoke execute on functions from anon, authenticated;
