-- =====================================================================
-- Fitur khusus demo pitching: mesin waktu, simulasi gangguan, audit
-- integritas, dan data contoh. Bukan bagian dari produk MyTelkomsel.
-- =====================================================================

create function demo_state() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'now', app_now(),
    'real_now', now(),
    'clock_offset', clock_offset::text,
    'tp_adapter_down', tp_adapter_down)
  from demo_settings
$$;

-- Maju (atau mundur) waktu bisnis, lalu jalankan scheduler.
create function demo_time_travel(p_days int default 0, p_hours int default 0, p_minutes int default 0)
returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  update demo_settings
  set clock_offset = clock_offset + make_interval(days => p_days, hours => p_hours, mins => p_minutes);
  perform housekeeping();
  return demo_state();
end $$;

-- Lompat ke N menit sebelum deadline misi (negatif = sesudah deadline).
-- Contoh: 7*24*60 → H-7, 24*60 → H-1, -1 → timeout.
create function demo_jump_to_deadline(p_mission uuid, p_minutes_before int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_deadline timestamptz;
begin
  select deadline_at into v_deadline from missions where id = p_mission;
  if not found then
    perform fail('NOT_FOUND', '{}', 'Misi tidak ditemukan.');
  end if;
  update demo_settings
  set clock_offset = (v_deadline - make_interval(mins => p_minutes_before)) - now();
  perform housekeeping();
  return demo_state();
end $$;

create function demo_reset_clock() returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  update demo_settings set clock_offset = '0';
  return demo_state();
end $$;

-- Simulasi E5: Loyalty Adapter (Telkomsel Poin) gangguan.
create function demo_set_tp_adapter(p_down boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  update demo_settings set tp_adapter_down = p_down;
  return demo_state();
end $$;

create function demo_list_users() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', u.id, 'nickname', u.nickname, 'avatar', u.avatar, 'tier', u.tier,
    'verified', u.verified, 'number_active', u.number_active, 'show_anonymous', u.show_anonymous,
    'poin_aksi', account_balance('user_pa:' || u.id), 'telkomsel_poin', tp_balance(u.id),
    'active_teams', active_team_count(u.id), 'team_limit', tier_limit(u.tier))
    order by u.id in ('nadia', 'raka', 'dina', 'bima', 'sari', 'tono') desc, u.id), '[]')
  from app_users u
$$;

-- Simulasi modul earn: menambah saldo Poin Aksi dan/atau Telkomsel Poin.
create function demo_grant_points(p_user text, p_poin_aksi bigint default 0, p_telkomsel_poin bigint default 0)
returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if p_poin_aksi > 0 then
    insert into ledger_entries (tx_id, debit_account, credit_account, amount, memo)
    values (gen_random_uuid(), 'pa_issuance', 'user_pa:' || p_user, p_poin_aksi, 'Poin Aksi (simulasi modul earn)');
  end if;
  if p_telkomsel_poin > 0 then
    perform tp_adapter_credit(p_user, p_telkomsel_poin, 'grant:' || gen_random_uuid());
  end if;
  return get_wallet(p_user);
end $$;

-- E1 di panggung: dua pengguna menekan "Mulai Bergabung" pada slot terakhir.
create function demo_race_last_slot(p_mission uuid, p_user_a text, p_user_b text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_user text;
  v_results jsonb := '[]';
begin
  foreach v_user in array array[p_user_a, p_user_b] loop
    begin
      perform reserve_slot(v_user, p_mission);
      v_results := v_results || jsonb_build_object('user_id', v_user, 'ok', true);
    exception when others then
      v_results := v_results || jsonb_build_object('user_id', v_user, 'ok', false, 'code', sqlerrm);
    end;
  end loop;
  return jsonb_build_object('results', v_results, 'mission', mission_summary(p_mission));
end $$;

-- Panel audit: bukti integritas ledger (Bagian 1.3 guardrail & 4.9).
create function get_audit() returns jsonb
language sql stable security definer set search_path = public as $$
  with accounts as (
    select acc, sum(delta)::bigint as balance from (
      select credit_account as acc, amount as delta from ledger_entries
      union all
      select debit_account, -amount from ledger_entries
    ) x group by acc
  )
  select jsonb_build_object(
    'checks', jsonb_build_object(
      'ledger_balanced', (select coalesce(sum(balance), 0) = 0 from accounts),
      'no_negative_user_balance', not exists (select 1 from accounts where acc like 'user_pa:%' and balance < 0)
        and not exists (select 1 from tp_wallets where balance < 0),
      'no_mission_over_capacity', not exists (select 1 from missions where active_members + reserved_slots > 10),
      'no_mission_over_target', not exists (select 1 from missions where collected_points > target_points),
      'escrow_matches_contributions', not exists (
        select 1 from missions m
        where account_balance('mission_escrow:' || m.id) <> case when m.status = 'ACTIVE'
          then (select coalesce(sum(amount), 0) from contributions c where c.mission_id = m.id) else 0 end),
      'settlement_pending_matches', account_balance('settlement_pending') = (
        select coalesce(sum(amount - settled_points), 0) from contributions where status = 'PENDING_SETTLEMENT')),
    'pools', jsonb_build_object(
      'escrow_total', (select coalesce(sum(balance), 0) from accounts where acc like 'mission_escrow:%'),
      'settlement_pending', account_balance('settlement_pending'),
      'redirect_pool', account_balance('redirect_pool'),
      'partner_settled', (select coalesce(sum(balance), 0) from accounts where acc like 'partner_settled:%')),
    'batches', (select coalesce(jsonb_agg(to_jsonb(b) order by b.created_at desc), '[]') from settlement_batches b),
    'recent_entries', (select coalesce(jsonb_agg(to_jsonb(e) order by e.id desc), '[]')
                       from (select * from ledger_entries order by id desc limit 50) e))
$$;

-- ---------------------------------------------------------------------
-- Data contoh
-- ---------------------------------------------------------------------

create function demo_seed_user(
  p_id text, p_nickname text, p_avatar text, p_tier text, p_pa bigint, p_tp bigint,
  p_verified boolean default true, p_number_active boolean default true
) returns void
language plpgsql as $$
begin
  insert into app_users (id, nickname, avatar, tier, verified, number_active)
  values (p_id, p_nickname, p_avatar, p_tier, p_verified, p_number_active);
  insert into user_private (user_id, msisdn)
  values (p_id, '0811' || lpad(floor(random() * 100000000)::int::text, 8, '0'));
  insert into tp_wallets (user_id, balance) values (p_id, p_tp);
  if p_pa > 0 then
    insert into ledger_entries (tx_id, debit_account, credit_account, amount, memo)
    values (gen_random_uuid(), 'pa_issuance', 'user_pa:' || p_id, p_pa, 'Poin Aksi dari sisa kuota (data contoh)');
  end if;
end $$;

create function demo_at(p_offset interval) returns void
language sql as $$
  update demo_settings set clock_offset = p_offset
$$;

-- Hapus semua data lalu isi ulang skenario demo. Dipanggil dari panel demo.
create function demo_reset() returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_kantor uuid;
  v_bibit uuid;
  v_kelas uuid;
  v_sepeda uuid;
  v_user text;
  v_i int := 0;
begin
  truncate notifications, mission_events, mission_refunds, consents, contributions, settlement_batches,
    slot_reservations, team_members, missions, teams, ledger_entries, tp_transactions, tp_wallets,
    user_private, app_users restart identity cascade;
  update demo_settings set clock_offset = '0', tp_adapter_down = false;

  -- Persona utama (PRD Bagian 2) + akun untuk demo kasus khusus.
  perform demo_seed_user('nadia', 'Nadia', '🌱', 'REGULER', 300, 200);
  perform demo_seed_user('raka', 'Raka', '🌳', 'GOLD', 1200, 25000);
  perform demo_seed_user('dina', 'Dina', '🌿', 'PLATINUM', 800, 15000);
  perform demo_seed_user('bima', 'Bima', '🌲', 'DIAMOND', 2500, 80000);
  perform demo_seed_user('sari', 'Sari', '🍃', 'REGULER', 150, 0, false, true);
  perform demo_seed_user('tono', 'Tono', '🍂', 'REGULER', 500, 1000, true, false);
  -- Anggota pendukung.
  perform demo_seed_user('ayu', 'Ayu', '🌼', 'REGULER', 1000, 20000);
  perform demo_seed_user('budi', 'Budi', '🌻', 'GOLD', 1000, 20000);
  perform demo_seed_user('citra', 'Citra', '🌸', 'REGULER', 1000, 20000);
  perform demo_seed_user('dodi', 'Dodi', '🌵', 'REGULER', 1000, 20000);
  perform demo_seed_user('eka', 'Eka', '🍀', 'GOLD', 1000, 20000);
  perform demo_seed_user('fajar', 'Fajar', '🌾', 'REGULER', 1000, 20000);
  perform demo_seed_user('gita', 'Gita', '🌺', 'PLATINUM', 1000, 20000);
  perform demo_seed_user('hadi', 'Hadi', '🪴', 'REGULER', 1000, 20000);
  perform demo_seed_user('indah', 'Indah', '🌷', 'REGULER', 1000, 20000);
  perform demo_seed_user('joko', 'Joko', '🎋', 'REGULER', 1000, 20000);
  update app_users set show_anonymous = true where id = 'eka';

  -- Misi hampir timeout: deadline ±2–5 hari dari sekarang (demo H-1 & refund 50:50).
  perform demo_at('-118 days');
  v_kantor := (create_team('raka', 'Kantor Hijau Sudirman', 50000, 5000, 'seed-k1', true, true, 'seed')
               -> 'mission' ->> 'id')::uuid;
  perform demo_at('-117 days');
  perform reserve_slot('dina', v_kantor);
  perform contribute('dina', v_kantor, 3000, 'seed-k2', true, true, 'seed');
  perform demo_at('-116 days');
  perform reserve_slot('ayu', v_kantor);
  perform contribute('ayu', v_kantor, 2000, 'seed-k3', true, true, 'seed');
  perform demo_at('-60 days');
  perform leave_team('ayu', v_kantor);
  perform demo_at('-50 days');
  perform contribute('raka', v_kantor, 1000, 'seed-k4');

  -- Tim 9/10 anggota: Nadia & Raka berebut slot terakhir (E1).
  perform demo_at('-40 days');
  v_bibit := (create_team('bima', 'Pejuang Bibit', 50000, 10000, 'seed-b1', true, true, 'seed')
              -> 'mission' ->> 'id')::uuid;
  foreach v_user in array array['budi', 'citra', 'dodi', 'eka', 'fajar', 'gita', 'hadi', 'indah'] loop
    v_i := v_i + 1;
    perform demo_at(make_interval(days => -40 + v_i));
    perform reserve_slot(v_user, v_bibit);
    perform contribute(v_user, v_bibit, 3000, 'seed-b-' || v_user, true, true, 'seed');
  end loop;

  -- Sisa target 30 poin: tombol cepat nonaktif, muncul "Lunasi sisa: 30 poin" (E3).
  perform demo_at('-20 days');
  v_kelas := (create_team('dina', 'Kelas 12 IPA', 10000, 5000, 'seed-c1', true, true, 'seed')
              -> 'mission' ->> 'id')::uuid;
  perform demo_at('-19 days');
  perform reserve_slot('joko', v_kelas);
  perform contribute('joko', v_kelas, 4970, 'seed-c2', true, true, 'seed');

  -- Tim yang sudah tercapai & disimpan (leaderboard kelompok, misi baru dari tim tersimpan).
  perform demo_at('-12 days');
  v_sepeda := (create_team('joko', 'Komunitas Sepeda Pagi', 5000, 2000, 'seed-s1', true, true, 'seed')
               -> 'mission' ->> 'id')::uuid;
  perform demo_at('-11 days');
  perform reserve_slot('citra', v_sepeda);
  perform contribute('citra', v_sepeda, 3000, 'seed-s2', true, true, 'seed');
  perform save_team('joko', v_sepeda);

  -- Riwayat donasi individu untuk leaderboard individu.
  perform demo_at('-30 days');
  perform donate('raka', 500, 'seed-i1');
  perform demo_at('-25 days');
  perform donate('dina', 1000, 'seed-i2');
  perform demo_at('-15 days');
  perform donate('bima', 5000, 'seed-i3');
  perform demo_at('-8 days');
  perform donate('gita', 2000, 'seed-i4');
  perform demo_at('-5 days');
  perform run_settlement_batch();
  perform demo_at('-3 days');
  perform donate('budi', 100, 'seed-i5');
  perform demo_at('-2 days');
  perform donate('eka', 500, 'seed-i6');
  perform demo_at('-1 days');
  perform donate('nadia', 50, 'seed-i7');

  perform demo_at('0');
  perform housekeeping();

  return jsonb_build_object(
    'missions', jsonb_build_object(
      'kantor_hijau', v_kantor, 'pejuang_bibit', v_bibit, 'kelas_12_ipa', v_kelas, 'sepeda_pagi', v_sepeda),
    'state', demo_state());
end $$;

-- ---------------------------------------------------------------------
-- Keamanan
-- ---------------------------------------------------------------------
-- Prototipe demo: tidak ada login, akun dipilih dari daftar persona.
-- Tabel hanya bisa DIBACA dari klien; semua penulisan wajib lewat RPC.

alter table demo_settings enable row level security;
alter table app_users enable row level security;
alter table user_private enable row level security;
alter table tp_wallets enable row level security;
alter table tp_transactions enable row level security;
alter table ledger_entries enable row level security;
alter table teams enable row level security;
alter table missions enable row level security;
alter table team_members enable row level security;
alter table slot_reservations enable row level security;
alter table settlement_batches enable row level security;
alter table contributions enable row level security;
alter table consents enable row level security;
alter table mission_refunds enable row level security;
alter table mission_events enable row level security;
alter table notifications enable row level security;

create policy read_all on demo_settings for select using (true);
create policy read_all on app_users for select using (true);
create policy read_all on tp_wallets for select using (true);
create policy read_all on ledger_entries for select using (true);
create policy read_all on teams for select using (true);
create policy read_all on missions for select using (true);
create policy read_all on team_members for select using (true);
create policy read_all on slot_reservations for select using (true);
create policy read_all on settlement_batches for select using (true);
create policy read_all on contributions for select using (true);
create policy read_all on mission_refunds for select using (true);
create policy read_all on mission_events for select using (true);
create policy read_all on notifications for select using (true);
-- user_private, tp_transactions, consents: tanpa policy → tidak bisa dibaca klien.

-- Fungsi internal tidak boleh dipanggil langsung dari klien.
revoke execute on all functions in schema public from public, anon, authenticated;

grant execute on function
  get_wallet(text),
  get_eligibility(text),
  donation_options(text, uuid),
  preview_donation(text, bigint),
  get_mission(uuid, text),
  get_invite(text, text),
  get_leaderboard(text, text, uuid, text, int),
  get_my_donations(text, text),
  get_receipt(uuid),
  get_my_teams(text),
  donate(text, bigint, text),
  create_team(text, text, bigint, bigint, text, boolean, boolean, text),
  reserve_slot(text, uuid),
  cancel_reservation(text, uuid),
  contribute(text, uuid, bigint, text, boolean, boolean, text),
  leave_team(text, uuid),
  save_team(text, uuid),
  start_saved_team_mission(text, uuid, bigint, bigint, text, boolean, boolean, text),
  mark_notifications_read(text),
  run_settlement_batch(),
  demo_state(),
  demo_time_travel(int, int, int),
  demo_jump_to_deadline(uuid, int),
  demo_reset_clock(),
  demo_set_tp_adapter(boolean),
  demo_list_users(),
  demo_grant_points(text, bigint, bigint),
  demo_race_last_slot(uuid, text, text),
  get_audit(),
  demo_reset()
to anon, authenticated;

-- Realtime Supabase untuk halaman tim & notifikasi (dilewati di luar Supabase).
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table missions, mission_events, team_members, notifications;
  end if;
end $$;
