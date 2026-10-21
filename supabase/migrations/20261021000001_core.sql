-- =====================================================================
-- Telkomsel Jaga KolaborAksi · Release 1.0 (prototipe demo)
-- Backend MVP Donasi Pohon Jaga Bumi & Donasi Tim, mengacu PRD:
--   Bagian 3 (aturan FR-xx, edge case E1–E12) dan Bagian 4 (arsitektur).
--
-- Semua logika bisnis ada di fungsi Postgres (dipanggil lewat supabase.rpc)
-- agar aturan integritas (slot ≤ 10, misi ≤ 100%, saldo tidak minus)
-- dijaga oleh database, bukan oleh tampilan.
--
-- Galat dikirim sebagai exception: message = kode galat PRD
-- (mis. TARGET_EXCEEDED), hint = pesan Bahasa Indonesia, detail = JSON.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Tabel
-- ---------------------------------------------------------------------

-- Pengaturan demo: "mesin waktu" dan simulasi gangguan adapter.
create table demo_settings (
  id boolean primary key default true check (id),
  clock_offset interval not null default '0',
  tp_adapter_down boolean not null default false
);
insert into demo_settings default values;

-- Akun demo (pengganti akun MyTelkomsel).
create table app_users (
  id text primary key,
  nickname text not null,
  avatar text,
  tier text not null check (tier in ('REGULER', 'GOLD', 'PLATINUM', 'DIAMOND')),
  verified boolean not null default true,
  number_active boolean not null default true,
  show_anonymous boolean not null default false,
  anon_tag text not null default lpad(floor(random() * 10000)::int::text, 4, '0')
);

-- Nomor ponsel tidak pernah keluar dari backend (FR-72, UU PDP): tanpa policy baca.
create table user_private (
  user_id text primary key references app_users on delete cascade,
  msisdn text not null
);

-- Simulasi sistem Telkomsel Poin milik tim Loyalty (diakses lewat "adapter").
create table tp_wallets (
  user_id text primary key references app_users,
  balance bigint not null check (balance >= 0)
);

create table tp_transactions (
  id uuid primary key default gen_random_uuid(),
  external_ref text not null unique,
  idempotency_key text not null unique,
  user_id text not null references app_users,
  kind text not null check (kind in ('DEBIT', 'CREDIT')),
  amount bigint not null check (amount > 0),
  created_at timestamptz not null default now()
);

-- Ledger Poin Aksi, double-entry & immutable (Bagian 4.2).
-- Satu entri memindahkan `amount` dari debit_account ke credit_account.
-- Akun: user_pa:{user}, mission_escrow:{mission}, settlement_pending,
-- redirect_pool, partner_settled:{batch}, pa_issuance (modul earn),
-- tp_clearing (jembatan porsi Telkomsel Poin, dengan external_ref).
create table ledger_entries (
  id bigint generated always as identity primary key,
  tx_id uuid not null,
  debit_account text not null,
  credit_account text not null,
  amount bigint not null check (amount > 0),
  memo text,
  external_ref text,
  created_at timestamptz not null default now()
);
create index ledger_entries_debit_idx on ledger_entries (debit_account);
create index ledger_entries_credit_idx on ledger_entries (credit_account);

create table teams (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 3 and 40),
  creator_user_id text not null references app_users,
  saved boolean not null default false,
  created_at timestamptz not null
);

create table missions (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references teams,
  program text not null default 'JAGA_BUMI',
  invite_code text not null unique,
  initiator_user_id text not null references app_users,
  target_points bigint not null
    check (target_points between 5000 and 500000 and target_points % 5000 = 0),
  collected_points bigint not null default 0,
  active_members int not null default 0 check (active_members >= 0),
  reserved_slots int not null default 0 check (reserved_slots >= 0),
  ever_active_members int not null default 0,
  status text not null check (status in ('ACTIVE', 'COMPLETED', 'EXPIRED', 'SETTLED')),
  deadline_at timestamptz not null,
  reminded_h7 boolean not null default false,
  reminded_h1 boolean not null default false,
  version int not null default 0,
  created_at timestamptz not null,
  completed_at timestamptz,
  expired_at timestamptz,
  settled_at timestamptz,
  -- Jaring pengaman terakhir untuk aturan integritas (Bagian 4.9).
  constraint missions_slot_cap check (active_members + reserved_slots <= 10),
  constraint missions_target_cap check (collected_points between 0 and target_points)
);

create table team_members (
  mission_id uuid not null references missions,
  user_id text not null references app_users,
  role text not null default 'MEMBER' check (role in ('CREATOR', 'MEMBER')),
  status text not null check (status in ('ACTIVE', 'LEFT')),
  total_points bigint not null default 0,
  last_reach_at timestamptz,
  joined_at timestamptz not null,
  left_at timestamptz,
  primary key (mission_id, user_id)
);

create table slot_reservations (
  id uuid primary key default gen_random_uuid(),
  mission_id uuid not null references missions,
  user_id text not null references app_users,
  status text not null check (status in ('ACTIVE', 'CONVERTED', 'RELEASED', 'EXPIRED')),
  created_at timestamptz not null,
  expires_at timestamptz not null
);
create unique index slot_reservations_one_active
  on slot_reservations (mission_id, user_id) where status = 'ACTIVE';

create table settlement_batches (
  id uuid primary key default gen_random_uuid(),
  partner text not null default 'JEJAKIN',
  points bigint not null check (points > 0 and points % 5000 = 0),
  tree_units numeric(12, 1) not null,
  partner_order_id text not null,
  status text not null check (status in ('SUBMITTED', 'PLANTED')),
  created_at timestamptz not null
);

create table contributions (
  id uuid primary key default gen_random_uuid(),
  idempotency_key text not null,
  tx_id uuid not null,
  user_id text not null references app_users,
  mission_id uuid references missions, -- null = donasi individu
  kind text not null check (kind in ('INDIVIDUAL', 'TEAM_CREATE', 'TEAM_JOIN', 'TEAM_TOPUP')),
  amount bigint not null check (amount > 0),
  pa_amount bigint not null check (pa_amount >= 0),
  tp_amount bigint not null check (tp_amount >= 0),
  tp_external_ref text,
  status text not null
    check (status in ('HELD', 'PENDING_SETTLEMENT', 'SETTLED', 'REFUNDED_PARTIAL', 'REDIRECTED')),
  settled_points bigint not null default 0,
  settlement_batch_id uuid references settlement_batches,
  committed_at timestamptz not null,
  unique (user_id, idempotency_key),
  check (pa_amount + tp_amount = amount)
);
create index contributions_mission_idx on contributions (mission_id);

create table consents (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references app_users,
  mission_id uuid not null references missions,
  tnc_version text not null,
  clause text not null check (clause in ('TNC_DONASI_TIM', 'TIMEOUT_50_50')),
  device_id text,
  accepted_at timestamptz not null
);

-- Rincian resolusi timeout per anggota (FR-52..54).
create table mission_refunds (
  mission_id uuid not null references missions,
  user_id text not null references app_users,
  member_status text not null,
  contributed bigint not null,
  refund_pa bigint not null,
  refund_tp bigint not null,
  redirected bigint not null,
  primary key (mission_id, user_id)
);

-- Feed aktivitas halaman tim (real-time).
create table mission_events (
  id bigint generated always as identity primary key,
  mission_id uuid not null references missions,
  type text not null,
  user_id text references app_users,
  amount bigint,
  data jsonb not null default '{}',
  created_at timestamptz not null
);
create index mission_events_mission_idx on mission_events (mission_id, id desc);

create table notifications (
  id bigint generated always as identity primary key,
  user_id text not null references app_users,
  mission_id uuid references missions,
  type text not null,
  title text not null,
  body text not null,
  data jsonb not null default '{}',
  created_at timestamptz not null,
  read_at timestamptz
);
create index notifications_user_idx on notifications (user_id, id desc);

-- Ledger tidak boleh diubah atau dihapus per baris.
create function forbid_ledger_mutation() returns trigger
language plpgsql as $$
begin
  raise exception 'ledger_entries bersifat immutable';
end $$;

create trigger ledger_entries_immutable
  before update or delete on ledger_entries
  for each row execute function forbid_ledger_mutation();

-- ---------------------------------------------------------------------
-- 2. Helper umum
-- ---------------------------------------------------------------------

-- Waktu bisnis = waktu nyata + offset mesin waktu demo.
create function app_now() returns timestamptz
language sql stable as $$
  select now() + coalesce((select clock_offset from demo_settings), interval '0')
$$;

create function message_for(p_code text) returns text
language sql immutable as $$
  select case p_code
    when 'NOT_ELIGIBLE' then 'Akun belum memenuhi syarat donasi.'
    when 'INSUFFICIENT_POINTS' then 'Saldo poinmu belum cukup.'
    when 'BELOW_MINIMUM' then 'Minimal donasi 50 poin.'
    when 'INVALID_AMOUNT' then 'Nominal harus bilangan bulat positif.'
    when 'TARGET_EXCEEDED' then 'Nominal melebihi sisa target tim. Ubah nominalmu.'
    when 'INVALID_TARGET' then 'Target misi harus kelipatan 0,1 pohon (5.000 poin), maksimal 10 pohon.'
    when 'TEAM_FULL' then 'Tim penuh. Yuk buat tim baru!'
    when 'TEAM_LIMIT_REACHED' then 'Batas tim aktifmu sudah tercapai.'
    when 'ALREADY_MEMBER' then 'Kamu sudah jadi anggota tim ini.'
    when 'ALREADY_LEFT' then 'Kamu sudah keluar dari tim ini dan tidak bisa bergabung lagi.'
    when 'NOT_MEMBER' then 'Kamu bukan anggota aktif tim ini.'
    when 'MISSION_CLOSED' then 'Misi tim ini sudah tercapai.'
    when 'MISSION_EXPIRED' then 'Misi tim ini sudah berakhir.'
    when 'RESERVATION_EXPIRED' then 'Waktu pemesanan slot (5 menit) habis. Silakan gabung ulang.'
    when 'CONSENT_REQUIRED' then 'Centang S&K Donasi Tim dan persetujuan klausul timeout 50:50.'
    when 'POINT_SOURCE_UNAVAILABLE' then 'Telkomsel Poin sedang gangguan. Tidak ada poin yang terpotong.'
    when 'TEAM_MISSION_LIMIT' then 'Tim tersimpan ini sudah punya 2 misi aktif.'
    when 'TEAM_NOT_SAVED' then 'Tim ini belum disimpan.'
    when 'NOT_FOUND' then 'Data tidak ditemukan.'
    else p_code
  end
$$;

create function fail(p_code text, p_detail jsonb default '{}', p_message text default null)
returns void
language plpgsql as $$
begin
  raise exception using
    message = p_code,
    hint = coalesce(p_message, message_for(p_code)),
    detail = p_detail::text;
end $$;

-- Angka format PUEBI: pemisah ribuan titik, desimal koma.
create function fmt_points(p bigint) returns text
language sql immutable as $$
  select replace(to_char(p, 'FM999,999,999,990'), ',', '.')
$$;

create function fmt_dec(p numeric, p_scale int) returns text
language sql immutable as $$
  select replace(to_char(round(p, p_scale), 'FM999999990.' || repeat('0', p_scale)), '.', ',')
$$;

-- FR-15: "Pohon" bila ≥ 1 pohon, selain itu "Benih" (1 Benih = 0,1 pohon = 5.000 poin).
create function impact_text(p_points bigint) returns text
language sql immutable as $$
  select case
    when p_points >= 50000 then fmt_dec(p_points / 50000.0, 3) || ' Pohon'
    else fmt_dec(p_points / 5000.0, 2) || ' Benih'
  end
$$;

create function status_label(p_status text) returns text
language sql immutable as $$
  select case p_status
    when 'HELD' then 'Ditahan sampai misi tercapai'
    when 'PENDING_SETTLEMENT' then 'Menunggu penyaluran ke mitra'
    when 'SETTLED' then 'Tersalurkan'
    when 'REFUNDED_PARTIAL' then 'Dikembalikan 50%'
    when 'REDIRECTED' then 'Dialihkan'
  end
$$;

create function tier_limit(p_tier text) returns int
language sql immutable as $$
  select case p_tier when 'REGULER' then 2 when 'GOLD' then 3 when 'PLATINUM' then 4 when 'DIAMOND' then 5 end
$$;

create function tier_name(p_tier text) returns text
language sql immutable as $$
  select initcap(lower(p_tier))
$$;

create function display_name(u app_users) returns text
language sql stable as $$
  select case when u.show_anonymous then 'Penjaga Bumi #' || u.anon_tag else u.nickname end
$$;

create function account_balance(p_account text) returns bigint
language sql stable as $$
  select coalesce(sum(case when credit_account = p_account then amount else -amount end), 0)::bigint
  from ledger_entries
  where credit_account = p_account or debit_account = p_account
$$;

create function tp_balance(p_user text) returns bigint
language sql stable as $$
  select coalesce((select balance from tp_wallets where user_id = p_user), 0)
$$;

-- FR-25: berakhir 23.59.59 WIB pada tanggal yang sama 4 bulan kemudian.
create function mission_deadline(p_start timestamptz) returns timestamptz
language sql immutable as $$
  select (((p_start at time zone 'Asia/Jakarta')::date + interval '4 months')::timestamp
          + interval '23:59:59') at time zone 'Asia/Jakarta'
$$;

create function new_invite_code() returns text
language plpgsql as $$
declare
  v_code text;
begin
  loop
    v_code := 'JB-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));
    exit when not exists (select 1 from missions where invite_code = v_code);
  end loop;
  return v_code;
end $$;

-- Mengunci baris pengguna agar pembayaran & hitung batas tim berjalan berurutan.
create function lock_user(p_user text) returns void
language plpgsql as $$
begin
  perform 1 from app_users where id = p_user for update;
  if not found then
    perform fail('NOT_ELIGIBLE', '{}', 'Akun tidak ditemukan.');
  end if;
end $$;

-- FR-02/FR-03: akun terverifikasi dan nomor Telkomsel aktif.
create function assert_eligible(p_user text) returns app_users
language plpgsql as $$
declare
  u app_users;
begin
  select * into u from app_users where id = p_user;
  if not found then
    perform fail('NOT_ELIGIBLE', '{}', 'Akun tidak ditemukan.');
  end if;
  if not u.verified then
    perform fail('NOT_ELIGIBLE', jsonb_build_object('reason', 'NOT_VERIFIED'),
      'Verifikasi akun MyTelkomsel dulu untuk berdonasi.');
  end if;
  if not u.number_active then
    perform fail('NOT_ELIGIBLE', jsonb_build_object('reason', 'NUMBER_INACTIVE'),
      'Nomor Telkomsel kamu tidak aktif. Aktifkan nomor untuk berdonasi.');
  end if;
  return u;
end $$;

-- FR-46: misi ACTIVE yang diikuti + reservasi slot aktif.
create function active_team_count(p_user text) returns int
language sql stable as $$
  select (
    (select count(*) from team_members tm join missions m on m.id = tm.mission_id
      where tm.user_id = p_user and tm.status = 'ACTIVE' and m.status = 'ACTIVE')
    + (select count(*) from slot_reservations r
      where r.user_id = p_user and r.status = 'ACTIVE' and r.expires_at >= app_now())
  )::int
$$;

create function assert_team_limit(u app_users) returns void
language plpgsql as $$
declare
  v_active int := active_team_count(u.id);
  v_limit int := tier_limit(u.tier);
begin
  if v_active >= v_limit then
    perform fail('TEAM_LIMIT_REACHED',
      jsonb_build_object('tier', u.tier, 'limit', v_limit, 'active', v_active),
      format('Batas tim aktifmu (%s: %s) sudah tercapai.', tier_name(u.tier), v_limit));
  end if;
end $$;

create function add_event(p_mission uuid, p_type text, p_user text, p_amount bigint, p_data jsonb default '{}')
returns void
language sql as $$
  insert into mission_events (mission_id, type, user_id, amount, data, created_at)
  values (p_mission, p_type, p_user, p_amount, p_data, app_now())
$$;

create function notify(p_user text, p_mission uuid, p_type text, p_title text, p_body text, p_data jsonb default '{}')
returns void
language sql as $$
  insert into notifications (user_id, mission_id, type, title, body, data, created_at)
  values (p_user, p_mission, p_type, p_title, p_body, p_data, app_now())
$$;

create function notify_members(p_mission uuid, p_except text, p_type text, p_title text, p_body text, p_data jsonb default '{}')
returns void
language sql as $$
  insert into notifications (user_id, mission_id, type, title, body, data, created_at)
  select tm.user_id, p_mission, p_type, p_title, p_body, p_data, app_now()
  from team_members tm
  where tm.mission_id = p_mission and tm.status = 'ACTIVE'
    and tm.user_id is distinct from p_except
$$;

-- ---------------------------------------------------------------------
-- 3. Loyalty Adapter (simulasi sistem Telkomsel Poin)
-- ---------------------------------------------------------------------

create function tp_adapter_debit(p_user text, p_amount bigint, p_idem text) returns text
language plpgsql as $$
declare
  v_ref text;
begin
  select external_ref into v_ref from tp_transactions where idempotency_key = p_idem;
  if found then
    return v_ref;
  end if;
  if (select tp_adapter_down from demo_settings) then
    perform fail('POINT_SOURCE_UNAVAILABLE');
  end if;
  update tp_wallets set balance = balance - p_amount
  where user_id = p_user and balance >= p_amount;
  if not found then
    perform fail('INSUFFICIENT_POINTS');
  end if;
  v_ref := 'TP-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 10));
  insert into tp_transactions (external_ref, idempotency_key, user_id, kind, amount)
  values (v_ref, p_idem, p_user, 'DEBIT', p_amount);
  return v_ref;
end $$;

-- Refund tidak boleh gagal karena gangguan demo, jadi flag adapter diabaikan di sini.
create function tp_adapter_credit(p_user text, p_amount bigint, p_idem text) returns text
language plpgsql as $$
declare
  v_ref text;
begin
  select external_ref into v_ref from tp_transactions where idempotency_key = p_idem;
  if found then
    return v_ref;
  end if;
  insert into tp_wallets (user_id, balance) values (p_user, p_amount)
  on conflict (user_id) do update set balance = tp_wallets.balance + excluded.balance;
  v_ref := 'TP-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 10));
  insert into tp_transactions (external_ref, idempotency_key, user_id, kind, amount)
  values (v_ref, p_idem, p_user, 'CREDIT', p_amount);
  return v_ref;
end $$;

-- ---------------------------------------------------------------------
-- 4. Pembayaran gabungan (Bagian 3.2 & 4.2)
-- ---------------------------------------------------------------------

-- FR-04: Poin Aksi dulu, kekurangan ditutup Telkomsel Poin.
-- Saga PRD (tahan PA → debit TP → commit) berjalan dalam satu transaksi DB:
-- bila debit TP gagal (E5), seluruh potongan Poin Aksi ikut dibatalkan.
create function pay_points(
  p_user text, p_amount bigint, p_to text, p_tx uuid, p_idem text, p_memo text,
  out pa_used bigint, out tp_used bigint, out tp_ref text
)
language plpgsql as $$
declare
  v_pa bigint := account_balance('user_pa:' || p_user);
  v_tp bigint := tp_balance(p_user);
begin
  pa_used := least(v_pa, p_amount);
  tp_used := p_amount - pa_used;
  if tp_used > v_tp then
    perform fail('INSUFFICIENT_POINTS', jsonb_build_object(
      'pa_balance', v_pa, 'tp_balance', v_tp, 'shortfall', tp_used - v_tp));
  end if;
  if pa_used > 0 then
    insert into ledger_entries (tx_id, debit_account, credit_account, amount, memo)
    values (p_tx, 'user_pa:' || p_user, p_to, pa_used, p_memo);
  end if;
  if tp_used > 0 then
    tp_ref := tp_adapter_debit(p_user, tp_used, p_idem);
    insert into ledger_entries (tx_id, debit_account, credit_account, amount, memo, external_ref)
    values (p_tx, 'tp_clearing', p_to, tp_used, p_memo, tp_ref);
  end if;
end $$;

create function receipt_json(p_contribution uuid) returns jsonb
language sql stable as $$
  select jsonb_build_object(
    'contribution_id', c.id,
    'tx_id', c.tx_id,
    'committed_at', c.committed_at,
    'program', 'Jaga Bumi',
    'kind', c.kind,
    'mission_id', c.mission_id,
    'team_name', t.name,
    'amount', c.amount,
    'pa_amount', c.pa_amount,
    'tp_amount', c.tp_amount,
    'tp_external_ref', c.tp_external_ref,
    'trees', round(c.amount / 50000.0, 3),
    'benih', round(c.amount / 5000.0, 2),
    'impact_unit', case when c.amount >= 50000 then 'POHON' else 'BENIH' end,
    'impact_text', impact_text(c.amount),
    'message', 'Berhasil, kamu mendapatkan ' || impact_text(c.amount),
    'status', c.status,
    'status_label', status_label(c.status),
    'settlement_batch_id', c.settlement_batch_id
  )
  from contributions c
  left join missions m on m.id = c.mission_id
  left join teams t on t.id = m.team_id
  where c.id = p_contribution
$$;

-- ---------------------------------------------------------------------
-- 5. Pemeliharaan: reservasi kedaluwarsa, pengingat, timeout misi
-- ---------------------------------------------------------------------

-- FR-33/E6: reservasi > 5 menit dilepas. Dipanggil di awal setiap RPC
-- (pengganti job per menit agar ikut bergerak dengan mesin waktu demo).
create function release_expired_reservations() returns void
language sql as $$
  with expired as (
    update slot_reservations set status = 'EXPIRED'
    where status = 'ACTIVE' and expires_at < app_now()
    returning mission_id
  ), per_mission as (
    select mission_id, count(*)::int as n from expired group by mission_id
  )
  update missions m
  set reserved_slots = m.reserved_slots - p.n, version = m.version + 1
  from per_mission p
  where m.id = p.mission_id
$$;

-- FR-50: target 100% → COMPLETED, escrow pindah ke settlement_pending.
create function complete_mission(p_mission uuid) returns void
language plpgsql as $$
declare
  v_escrow text := 'mission_escrow:' || p_mission;
  v_amount bigint := account_balance(v_escrow);
  v_team text;
begin
  update missions
  set status = 'COMPLETED', completed_at = app_now(), version = version + 1
  where id = p_mission and status = 'ACTIVE';
  if v_amount > 0 then
    insert into ledger_entries (tx_id, debit_account, credit_account, amount, memo)
    values (gen_random_uuid(), v_escrow, 'settlement_pending', v_amount, 'Misi tercapai, siap disalurkan');
  end if;
  update contributions set status = 'PENDING_SETTLEMENT'
  where mission_id = p_mission and status = 'HELD';
  select t.name into v_team from missions m join teams t on t.id = m.team_id where m.id = p_mission;
  perform add_event(p_mission, 'COMPLETED', null, v_amount);
  -- FR-60: ajakan simpan tim ikut dikirim bersama notifikasi target tercapai.
  perform notify_members(p_mission, null, 'MISSION_COMPLETED',
    format('Target tim "%s" tercapai! 🎉', v_team),
    format('Kalian menanam %s bersama. Simpan tim ini untuk misi berikutnya?', impact_text(v_amount)),
    jsonb_build_object('ask_save_team', true));
end $$;

-- FR-52..54 & FR-44: timeout 4 bulan, refund 50% ke anggota aktif, sisanya dialihkan.
create function settle_mission(p_mission uuid) returns void
language plpgsql as $$
declare
  m missions;
  r record;
  v_escrow text := 'mission_escrow:' || p_mission;
  v_tx uuid := gen_random_uuid();
  v_team text;
  v_refund bigint;
  v_rpa bigint;
  v_rtp bigint;
  v_ref text;
  v_left bigint;
  v_body text;
begin
  select * into m from missions where id = p_mission for update;
  if m.status <> 'ACTIVE' then
    return;
  end if;
  select name into v_team from teams where id = m.team_id;

  update missions set status = 'EXPIRED', expired_at = app_now(), version = version + 1
  where id = p_mission;
  perform add_event(p_mission, 'EXPIRED', null, m.collected_points);

  for r in
    select tm.user_id, tm.status, sum(c.amount)::bigint as k,
           sum(c.pa_amount)::bigint as pa, sum(c.tp_amount)::bigint as tp
    from team_members tm
    join contributions c on c.mission_id = tm.mission_id and c.user_id = tm.user_id
    where tm.mission_id = p_mission
    group by tm.user_id, tm.status
  loop
    if r.status = 'ACTIVE' then
      -- R_i = ⌊0,5 × K_i⌋, R_PA = ⌊R_i × PA_i / K_i⌋, R_TP = R_i − R_PA (FR-53)
      v_refund := r.k / 2;
      v_rpa := floor(v_refund * r.pa / r.k::numeric)::bigint;
      v_rtp := v_refund - v_rpa;
      if v_rpa > 0 then
        insert into ledger_entries (tx_id, debit_account, credit_account, amount, memo)
        values (v_tx, v_escrow, 'user_pa:' || r.user_id, v_rpa, 'Refund 50% misi timeout');
      end if;
      if v_rtp > 0 then
        v_ref := tp_adapter_credit(r.user_id, v_rtp, 'refund:' || p_mission || ':' || r.user_id);
        insert into ledger_entries (tx_id, debit_account, credit_account, amount, memo, external_ref)
        values (v_tx, v_escrow, 'tp_clearing', v_rtp, 'Refund 50% misi timeout', v_ref);
      end if;
      update contributions set status = 'REFUNDED_PARTIAL'
      where mission_id = p_mission and user_id = r.user_id;
      v_body := format(
        'Total kontribusimu %s poin. Dikembalikan %s Poin Aksi + %s Telkomsel Poin. %s poin dialihkan ke Misi Kolektif Jaga Bumi.',
        fmt_points(r.k), fmt_points(v_rpa), fmt_points(v_rtp), fmt_points(r.k - v_refund));
    else
      v_refund := 0;
      v_rpa := 0;
      v_rtp := 0;
      update contributions set status = 'REDIRECTED'
      where mission_id = p_mission and user_id = r.user_id;
      v_body := format(
        'Kamu sudah keluar dari tim, jadi seluruh %s poin kontribusimu dialihkan ke Misi Kolektif Jaga Bumi.',
        fmt_points(r.k));
    end if;

    insert into mission_refunds (mission_id, user_id, member_status, contributed, refund_pa, refund_tp, redirected)
    values (p_mission, r.user_id, r.status, r.k, v_rpa, v_rtp, r.k - v_refund);

    perform notify(r.user_id, p_mission, 'MISSION_SETTLED',
      format('Misi tim "%s" berakhir', v_team), v_body,
      jsonb_build_object('contributed', r.k, 'refund_pa', v_rpa, 'refund_tp', v_rtp,
        'redirected', r.k - v_refund, 'redirect_target', 'Misi Kolektif Jaga Bumi'));
  end loop;

  -- Sisa escrow (50% + sisa pembulatan + porsi anggota yang keluar) dialihkan.
  v_left := account_balance(v_escrow);
  if v_left > 0 then
    insert into ledger_entries (tx_id, debit_account, credit_account, amount, memo)
    values (v_tx, v_escrow, 'redirect_pool', v_left, 'Pengalihan ke Misi Kolektif Jaga Bumi');
  end if;

  update missions set status = 'SETTLED', settled_at = app_now(), version = version + 1
  where id = p_mission;
  perform add_event(p_mission, 'SETTLED', null, v_left);
end $$;

-- FR-51: pengingat H-7 & H-1, lalu timeout untuk misi yang lewat deadline.
create function process_missions() returns void
language plpgsql as $$
declare
  m record;
begin
  for m in
    select ms.id, ms.deadline_at, ms.reminded_h7, t.name
    from missions ms join teams t on t.id = ms.team_id
    where ms.status = 'ACTIVE' and not ms.reminded_h1
      and ms.deadline_at - app_now() <= interval '7 days'
      and ms.deadline_at >= app_now()
    for update of ms skip locked
  loop
    if m.deadline_at - app_now() <= interval '1 day' then
      perform notify_members(m.id, null, 'REMINDER_H1',
        format('Besok misi "%s" berakhir', m.name),
        'Ayo lengkapi target tim sebelum 23.59 WIB, atau 50% poin akan dialihkan.');
      perform add_event(m.id, 'REMINDER', null, null, '{"when":"H-1"}');
      update missions set reminded_h7 = true, reminded_h1 = true where id = m.id;
    elsif not m.reminded_h7 then
      perform notify_members(m.id, null, 'REMINDER_H7',
        format('7 hari lagi misi "%s" berakhir', m.name),
        'Ajak teman bergabung atau tambah donasi supaya target tercapai.');
      perform add_event(m.id, 'REMINDER', null, null, '{"when":"H-7"}');
      update missions set reminded_h7 = true where id = m.id;
    end if;
  end loop;

  for m in
    select id from missions
    where status = 'ACTIVE' and app_now() > deadline_at
    for update skip locked
  loop
    perform settle_mission(m.id);
  end loop;
end $$;

create function housekeeping() returns void
language plpgsql as $$
begin
  perform release_expired_reservations();
  perform process_missions();
end $$;

-- ---------------------------------------------------------------------
-- 6. API baca
-- ---------------------------------------------------------------------

-- GET /v1/wallet/points
create function get_wallet(p_user text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'poin_aksi', account_balance('user_pa:' || p_user),
    'telkomsel_poin', tp_balance(p_user),
    'total', account_balance('user_pa:' || p_user) + tp_balance(p_user))
$$;

-- GET /v1/jagabumi/eligibility
create function get_eligibility(p_user text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'eligible', u.verified and u.number_active,
    'verified', u.verified,
    'number_active', u.number_active,
    'tier', u.tier,
    'team_limit', tier_limit(u.tier),
    'active_teams', active_team_count(u.id))
  from app_users u where u.id = p_user
$$;

-- Pilihan nominal untuk modal donasi (FR-11, FR-12, FR-41, E3, E4).
create function donation_options(p_user text, p_mission uuid default null) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  v_pa bigint := account_balance('user_pa:' || p_user);
  v_tp bigint := tp_balance(p_user);
  v_balance bigint := v_pa + v_tp;
  v_remaining bigint;
  v_min bigint := 50;
  v_max bigint;
  v_quick jsonb := '[]';
  v_q bigint;
begin
  if p_mission is not null then
    select target_points - collected_points into v_remaining from missions where id = p_mission;
    -- FR-31: bila sisa target < 50, kontribusi = sisa target.
    if v_remaining < 50 then
      v_min := v_remaining;
    end if;
  end if;
  v_max := case when v_remaining is null then v_balance else least(v_balance, v_remaining) end;

  foreach v_q in array array[50, 100, 500] loop
    v_quick := v_quick || jsonb_build_object(
      'amount', v_q,
      'enabled', v_q <= v_max,
      'reason', case
        when v_remaining is not null and v_q > v_remaining then 'melebihi sisa target'
        when v_q > v_balance then 'melebihi saldo'
      end);
  end loop;

  return jsonb_build_object(
    'poin_aksi', v_pa,
    'telkomsel_poin', v_tp,
    'balance', v_balance,
    'remaining_points', v_remaining,
    'min_amount', v_min,
    'max_amount', v_max,
    'can_donate', v_max >= v_min and v_max > 0,
    'shortfall', greatest(v_min - v_balance, 0),
    'quick_amounts', v_quick,
    'settle_remaining', case
      when v_remaining > 0 and v_remaining <> all (array[50, 100, 500]) and v_remaining <= v_balance
      then v_remaining end);
end $$;

-- Pratinjau potongan sebelum tap Donasi: "Terpotong: 30 Poin Aksi + 70 Telkomsel Poin".
create function preview_donation(p_user text, p_amount bigint) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'amount', p_amount,
    'pa_used', least(pa, p_amount),
    'tp_used', p_amount - least(pa, p_amount),
    'sufficient', p_amount - least(pa, p_amount) <= tp,
    'impact_text', impact_text(p_amount))
  from (select account_balance('user_pa:' || p_user) as pa, tp_balance(p_user) as tp) b
$$;

-- Status tautan undangan, mengikuti urutan FR-32 (plus E4 sebelum memesan slot).
create function invite_state(p_user text, p_mission uuid) returns text
language plpgsql stable as $$
declare
  u app_users;
  m missions;
  v_member_status text;
  v_remaining bigint;
begin
  select * into u from app_users where id = p_user;
  if not found or not u.verified or not u.number_active then
    return 'NOT_ELIGIBLE';
  end if;
  select * into m from missions where id = p_mission;
  if not found then
    return 'NOT_FOUND';
  end if;
  if m.status = 'COMPLETED' then
    return 'MISSION_CLOSED';
  end if;
  if m.status in ('EXPIRED', 'SETTLED') or app_now() > m.deadline_at then
    return 'MISSION_EXPIRED';
  end if;
  select status into v_member_status from team_members where mission_id = p_mission and user_id = p_user;
  if v_member_status = 'ACTIVE' then
    return 'ALREADY_MEMBER';
  elsif v_member_status = 'LEFT' then
    return 'ALREADY_LEFT';
  end if;
  if exists (select 1 from slot_reservations where mission_id = p_mission and user_id = p_user
             and status = 'ACTIVE' and expires_at >= app_now()) then
    return 'RESERVED';
  end if;
  if active_team_count(p_user) >= tier_limit(u.tier) then
    return 'TEAM_LIMIT_REACHED';
  end if;
  if m.active_members + m.reserved_slots >= 10 then
    return 'TEAM_FULL';
  end if;
  v_remaining := m.target_points - m.collected_points;
  if account_balance('user_pa:' || p_user) + tp_balance(p_user) < least(50, v_remaining) then
    return 'INSUFFICIENT_POINTS';
  end if;
  return 'CAN_JOIN';
end $$;

create function mission_summary(p_mission uuid) returns jsonb
language sql stable as $$
  select jsonb_build_object(
    'id', m.id,
    'team', jsonb_build_object('id', t.id, 'name', t.name, 'saved', t.saved),
    'status', m.status,
    'invite_code', m.invite_code,
    'target_points', m.target_points,
    'collected_points', m.collected_points,
    'remaining_points', m.target_points - m.collected_points,
    'progress_pct', floor(m.collected_points * 100.0 / m.target_points)::int,
    'target_trees', round(m.target_points / 50000.0, 1),
    'collected_trees', round(m.collected_points / 50000.0, 3),
    'deadline_at', m.deadline_at,
    'days_left', greatest(0, ceil(extract(epoch from m.deadline_at - app_now()) / 86400))::int,
    'active_members', m.active_members,
    'reserved_slots', m.reserved_slots,
    'capacity', 10)
  from missions m join teams t on t.id = m.team_id
  where m.id = p_mission
$$;

-- GET /v1/missions/{id}
create function get_mission(p_mission uuid, p_user text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v jsonb;
begin
  perform housekeeping();
  v := mission_summary(p_mission);
  if v is null then
    perform fail('NOT_FOUND', '{}', 'Misi tidak ditemukan.');
  end if;
  return v || jsonb_build_object(
    'members', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'rank', rk, 'user_id', user_id, 'nickname', nickname, 'avatar', avatar,
        'role', role, 'total_points', total_points, 'is_me', user_id = p_user) order by rk), '[]')
      from (
        select tm.*, u.nickname, u.avatar,
               row_number() over (order by tm.total_points desc, tm.last_reach_at asc) as rk
        from team_members tm join app_users u on u.id = tm.user_id
        where tm.mission_id = p_mission and tm.status = 'ACTIVE'
      ) ranked),
    'events', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', e.id, 'type', e.type, 'user_id', e.user_id, 'nickname', u.nickname,
        'amount', e.amount, 'data', e.data, 'created_at', e.created_at) order by e.id desc), '[]')
      from (select * from mission_events where mission_id = p_mission order by id desc limit 30) e
      left join app_users u on u.id = e.user_id),
    'me', (
      select jsonb_build_object('role', tm.role, 'status', tm.status, 'total_points', tm.total_points)
      from team_members tm where tm.mission_id = p_mission and tm.user_id = p_user),
    'my_refund', (
      select to_jsonb(r) - 'mission_id' - 'user_id'
      from mission_refunds r where r.mission_id = p_mission and r.user_id = p_user),
    'options', case when p_user is not null and v ->> 'status' = 'ACTIVE'
      then donation_options(p_user, p_mission) end);
end $$;

-- Membuka tautan undangan (deep link) berdasarkan kode.
create function get_invite(p_user text, p_invite_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_mission uuid;
  v_state text;
  u app_users;
begin
  perform housekeeping();
  select id into v_mission from missions where invite_code = upper(trim(p_invite_code));
  if v_mission is null then
    return jsonb_build_object('state', 'NOT_FOUND', 'message', 'Tautan undangan tidak valid.');
  end if;
  v_state := invite_state(p_user, v_mission);
  select * into u from app_users where id = p_user;
  return jsonb_build_object(
    'state', v_state,
    'message', case v_state
      when 'CAN_JOIN' then 'Slot tersedia. Yuk bergabung!'
      when 'RESERVED' then 'Slotmu sedang ditahan. Selesaikan kontribusi pertamamu.'
      when 'TEAM_LIMIT_REACHED' then format('Batas tim aktifmu (%s: %s) sudah tercapai.',
        tier_name(u.tier), tier_limit(u.tier))
      else message_for(v_state) end,
    'mission', mission_summary(v_mission),
    'options', case when v_state in ('CAN_JOIN', 'RESERVED') then donation_options(p_user, v_mission) end);
end $$;

-- GET /v1/leaderboards?type=&period=
create function get_leaderboard(
  p_type text, p_user text, p_mission uuid default null, p_period text default 'ALL', p_limit int default 50
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_from timestamptz;
  v_rows jsonb;
begin
  -- FR-73: periode dapat dikonfigurasi.
  v_from := case upper(p_period)
    when 'DAILY' then date_trunc('day', app_now() at time zone 'Asia/Jakarta') at time zone 'Asia/Jakarta'
    when 'WEEKLY' then date_trunc('week', app_now() at time zone 'Asia/Jakarta') at time zone 'Asia/Jakarta'
    when 'MONTHLY' then date_trunc('month', app_now() at time zone 'Asia/Jakarta') at time zone 'Asia/Jakarta'
    else '-infinity'::timestamptz end;

  if p_type = 'TEAM_INTERNAL' then
    -- Privat: hanya anggota tim (FR-62: anggota lama yang tidak ikut tidak muncul).
    if not exists (select 1 from team_members where mission_id = p_mission and user_id = p_user) then
      perform fail('NOT_MEMBER');
    end if;
    select jsonb_agg(row_json order by rk) into v_rows from (
      select rk, jsonb_build_object('rank', rk, 'id', user_id, 'display_name', nickname, 'avatar', avatar,
        'points', total_points, 'trees', round(total_points / 50000.0, 3), 'is_me', user_id = p_user) as row_json
      from (
        select tm.user_id, tm.total_points, u.nickname, u.avatar,
               row_number() over (order by tm.total_points desc, tm.last_reach_at asc) as rk
        from team_members tm join app_users u on u.id = tm.user_id
        where tm.mission_id = p_mission and tm.status = 'ACTIVE'
      ) x
    ) y;

  elsif p_type = 'INDIVIDUAL' then
    -- FR-70: (poin DESC, waktu_capai_akumulasi ASC); hanya donasi individu.
    select jsonb_agg(row_json order by rk) into v_rows from (
      select rk, jsonb_build_object('rank', rk, 'id', u.id, 'display_name', display_name(u), 'avatar',
        case when u.show_anonymous then null else u.avatar end,
        'points', pts, 'trees', round(pts / 50000.0, 3), 'is_me', u.id = p_user) as row_json
      from (
        select c.user_id, sum(c.amount)::bigint as pts,
               row_number() over (order by sum(c.amount) desc, max(c.committed_at) asc) as rk
        from contributions c
        where c.kind = 'INDIVIDUAL' and c.committed_at >= v_from
        group by c.user_id
      ) a join app_users u on u.id = a.user_id
    ) y;

  elsif p_type = 'GROUP' then
    -- Misi ACTIVE & COMPLETED; misi dengan < 2 anggota pernah aktif tidak masuk (FR-55),
    -- misi EXPIRED/SETTLED otomatis keluar (FR-71).
    select jsonb_agg(row_json order by rk) into v_rows from (
      select rk, jsonb_build_object('rank', rk, 'id', t.id, 'display_name', t.name, 'avatar', null,
        'points', pts, 'trees', round(pts / 50000.0, 3),
        'is_me', exists (select 1 from team_members tm join missions mm on mm.id = tm.mission_id
                         where mm.team_id = t.id and tm.user_id = p_user and tm.status = 'ACTIVE')) as row_json
      from (
        select m.team_id, sum(c.amount)::bigint as pts,
               row_number() over (order by sum(c.amount) desc, max(c.committed_at) asc) as rk
        from contributions c join missions m on m.id = c.mission_id
        where m.status in ('ACTIVE', 'COMPLETED') and m.ever_active_members >= 2
          and c.committed_at >= v_from
        group by m.team_id
      ) a join teams t on t.id = a.team_id
    ) y;

  else
    perform fail('INVALID_AMOUNT', '{}', 'Tipe leaderboard harus TEAM_INTERNAL, INDIVIDUAL, atau GROUP.');
  end if;

  v_rows := coalesce(v_rows, '[]');
  return jsonb_build_object(
    'type', p_type,
    'period', upper(p_period),
    'updated_at', app_now(),
    'rows', (select coalesce(jsonb_agg(r order by (r ->> 'rank')::int), '[]')
             from jsonb_array_elements(v_rows) r where (r ->> 'rank')::int <= p_limit),
    -- Baris saya disematkan bila tidak masuk tampilan.
    'me', (select r from jsonb_array_elements(v_rows) r where (r ->> 'is_me')::boolean limit 1));
end $$;

-- GET /v1/me/donations (FR-14)
create function get_my_donations(p_user text, p_filter text default 'ALL') returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'summary', (
      -- Porsi yang dikembalikan/dialihkan tidak dihitung ke dampak pengguna (isu #2).
      select jsonb_build_object(
        'total_points', coalesce(sum(amount), 0),
        'impact_points', coalesce(sum(amount) filter (where status not in ('REFUNDED_PARTIAL', 'REDIRECTED')), 0),
        'impact_text', impact_text(coalesce(sum(amount) filter (where status not in ('REFUNDED_PARTIAL', 'REDIRECTED')), 0)::bigint),
        'trees', round(coalesce(sum(amount) filter (where status not in ('REFUNDED_PARTIAL', 'REDIRECTED')), 0) / 50000.0, 3))
      from contributions where user_id = p_user),
    'items', (
      select coalesce(jsonb_agg(receipt_json(c.id) order by c.committed_at desc), '[]')
      from contributions c
      where c.user_id = p_user
        and (upper(p_filter) = 'ALL'
             or (upper(p_filter) = 'INDIVIDUAL' and c.mission_id is null)
             or (upper(p_filter) = 'TEAM' and c.mission_id is not null))))
$$;

create function get_receipt(p_contribution uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select receipt_json(p_contribution)
$$;

-- Daftar tim pengguna (aktif, selesai, keluar) + tim tersimpan.
create function get_my_teams(p_user text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform housekeeping();
  return jsonb_build_object(
    'missions', (
      select coalesce(jsonb_agg(mission_summary(tm.mission_id)
        || jsonb_build_object('my_role', tm.role, 'my_status', tm.status, 'my_points', tm.total_points)
        order by m.created_at desc), '[]')
      from team_members tm join missions m on m.id = tm.mission_id
      where tm.user_id = p_user),
    'saved_teams', (
      select coalesce(jsonb_agg(distinct jsonb_build_object('id', t.id, 'name', t.name)), '[]')
      from teams t join missions m on m.team_id = t.id
      join team_members tm on tm.mission_id = m.id
      where t.saved and tm.user_id = p_user and tm.status = 'ACTIVE'),
    'active_teams', active_team_count(p_user));
end $$;

-- ---------------------------------------------------------------------
-- 7. API tulis
-- ---------------------------------------------------------------------

-- POST /v1/donations — donasi individu (FR-10..16)
create function donate(p_user text, p_amount bigint, p_idempotency_key text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_existing uuid;
  v_tx uuid := gen_random_uuid();
  v_pay record;
  v_id uuid;
begin
  perform lock_user(p_user);
  -- FR-16: tap ganda mengembalikan kwitansi yang sama, tanpa potongan kedua.
  select id into v_existing from contributions where user_id = p_user and idempotency_key = p_idempotency_key;
  if found then
    return receipt_json(v_existing);
  end if;
  perform assert_eligible(p_user);
  if p_amount is null or p_amount <= 0 then
    perform fail('INVALID_AMOUNT');
  end if;
  if p_amount < 50 then
    perform fail('BELOW_MINIMUM', jsonb_build_object('min_amount', 50));
  end if;

  select * into v_pay from pay_points(p_user, p_amount, 'settlement_pending', v_tx, p_idempotency_key, 'Donasi individu Jaga Bumi');

  insert into contributions (idempotency_key, tx_id, user_id, mission_id, kind, amount, pa_amount, tp_amount,
                             tp_external_ref, status, committed_at)
  values (p_idempotency_key, v_tx, p_user, null, 'INDIVIDUAL', p_amount, v_pay.pa_used, v_pay.tp_used,
          v_pay.tp_ref, 'PENDING_SETTLEMENT', app_now())
  returning id into v_id;

  return receipt_json(v_id);
end $$;

-- Membuat misi baru + kontribusi pemrakarsa (dipakai buat tim & tim tersimpan).
-- FR-21: tim/misi hanya tercatat bila kontribusi pemrakarsa sukses (satu transaksi).
create function open_mission(
  p_user text, p_team uuid, p_target bigint, p_amount bigint, p_idem text, p_device text, p_kind text
) returns uuid
language plpgsql as $$
declare
  u app_users;
  v_now timestamptz := app_now();
  v_mission uuid;
  v_tx uuid := gen_random_uuid();
  v_pay record;
  v_id uuid;
begin
  u := assert_eligible(p_user);
  if p_target is null or p_target < 5000 or p_target > 500000 or p_target % 5000 <> 0 then
    perform fail('INVALID_TARGET');
  end if;
  if p_amount is null or p_amount <= 0 then
    perform fail('INVALID_AMOUNT');
  end if;
  if p_amount < 50 then
    perform fail('BELOW_MINIMUM', jsonb_build_object('min_amount', 50));
  end if;
  if p_amount > p_target then
    perform fail('TARGET_EXCEEDED', jsonb_build_object('remaining_points', p_target));
  end if;
  perform assert_team_limit(u);

  insert into missions (team_id, invite_code, initiator_user_id, target_points, collected_points,
                        active_members, ever_active_members, status, deadline_at, created_at)
  values (p_team, new_invite_code(), p_user, p_target, p_amount, 1, 1, 'ACTIVE', mission_deadline(v_now), v_now)
  returning id into v_mission;

  select * into v_pay from pay_points(p_user, p_amount, 'mission_escrow:' || v_mission, v_tx, p_idem, 'Kontribusi pemrakarsa misi');

  insert into team_members (mission_id, user_id, role, status, total_points, last_reach_at, joined_at)
  values (v_mission, p_user, 'CREATOR', 'ACTIVE', p_amount, v_now, v_now);

  insert into consents (user_id, mission_id, tnc_version, clause, device_id, accepted_at)
  values (p_user, v_mission, 'DONASI-TIM-1.0', 'TNC_DONASI_TIM', p_device, v_now),
         (p_user, v_mission, 'DONASI-TIM-1.0', 'TIMEOUT_50_50', p_device, v_now);

  insert into contributions (idempotency_key, tx_id, user_id, mission_id, kind, amount, pa_amount, tp_amount,
                             tp_external_ref, status, committed_at)
  values (p_idem, v_tx, p_user, v_mission, p_kind, p_amount, v_pay.pa_used, v_pay.tp_used,
          v_pay.tp_ref, 'HELD', v_now)
  returning id into v_id;

  perform add_event(v_mission, 'JOINED', p_user, null, '{"role":"CREATOR"}');
  perform add_event(v_mission, 'CONTRIBUTION', p_user, p_amount);

  if p_amount = p_target then
    perform complete_mission(v_mission);
  end if;
  return v_id;
end $$;

-- POST /v1/teams — buat tim + misi + kontribusi pembuat + consent (FR-20..25)
create function create_team(
  p_user text, p_team_name text, p_target_points bigint, p_amount bigint, p_idempotency_key text,
  p_accept_tnc boolean, p_accept_timeout_clause boolean, p_device_id text default null
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_existing uuid;
  v_team uuid;
  v_id uuid;
begin
  perform housekeeping();
  perform lock_user(p_user);
  select id into v_existing from contributions where user_id = p_user and idempotency_key = p_idempotency_key;
  if found then
    return jsonb_build_object('receipt', receipt_json(v_existing),
      'mission', mission_summary((select mission_id from contributions where id = v_existing)));
  end if;
  if not coalesce(p_accept_tnc, false) or not coalesce(p_accept_timeout_clause, false) then
    perform fail('CONSENT_REQUIRED');
  end if;
  if length(trim(coalesce(p_team_name, ''))) not between 3 and 40 then
    perform fail('INVALID_AMOUNT', '{}', 'Nama tim 3–40 karakter.');
  end if;

  insert into teams (name, creator_user_id, created_at)
  values (trim(p_team_name), p_user, app_now())
  returning id into v_team;

  v_id := open_mission(p_user, v_team, p_target_points, p_amount, p_idempotency_key, p_device_id, 'TEAM_CREATE');

  return jsonb_build_object('receipt', receipt_json(v_id),
    'mission', mission_summary((select mission_id from contributions where id = v_id)));
end $$;

-- POST /v1/missions/{id}/reservations — pesan slot secara atomik (FR-32..34, E1)
create function reserve_slot(p_user text, p_mission uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_state text;
  v_res slot_reservations;
  u app_users;
begin
  perform housekeeping();
  perform lock_user(p_user);
  v_state := invite_state(p_user, p_mission);

  if v_state = 'RESERVED' then
    select * into v_res from slot_reservations
    where mission_id = p_mission and user_id = p_user and status = 'ACTIVE';
  elsif v_state = 'TEAM_LIMIT_REACHED' then
    u := assert_eligible(p_user);
    perform assert_team_limit(u);
  elsif v_state = 'INSUFFICIENT_POINTS' then
    perform fail('INSUFFICIENT_POINTS', donation_options(p_user, p_mission));
  elsif v_state <> 'CAN_JOIN' then
    perform fail(v_state);
  else
    -- Query atomik Bagian 4.3: hanya lolos bila slot masih tersedia.
    update missions
    set reserved_slots = reserved_slots + 1, version = version + 1
    where id = p_mission and status = 'ACTIVE' and active_members + reserved_slots < 10;
    if not found then
      perform fail('TEAM_FULL');
    end if;
    insert into slot_reservations (mission_id, user_id, status, created_at, expires_at)
    values (p_mission, p_user, 'ACTIVE', app_now(), app_now() + interval '5 minutes')
    returning * into v_res;
  end if;

  return jsonb_build_object(
    'reservation_id', v_res.id,
    'expires_at', v_res.expires_at,
    'mission', mission_summary(p_mission),
    'options', donation_options(p_user, p_mission));
end $$;

-- Batal bergabung: lepas slot tanpa potongan poin.
create function cancel_reservation(p_user text, p_mission uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  update slot_reservations set status = 'RELEASED'
  where mission_id = p_mission and user_id = p_user and status = 'ACTIVE';
  if found then
    update missions set reserved_slots = reserved_slots - 1, version = version + 1 where id = p_mission;
  end if;
end $$;

-- POST /v1/missions/{id}/contributions — kontribusi pertama (gabung) atau lanjutan
-- (FR-30, FR-31, FR-40..42, FR-50, E2, E3, E11)
create function contribute(
  p_user text, p_mission uuid, p_amount bigint, p_idempotency_key text,
  p_accept_tnc boolean default false, p_accept_timeout_clause boolean default false, p_device_id text default null
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_existing uuid;
  m missions;
  v_member team_members;
  v_is_member boolean;
  v_res slot_reservations;
  v_remaining bigint;
  v_now timestamptz;
  v_tx uuid := gen_random_uuid();
  v_pay record;
  v_id uuid;
  v_kind text;
  v_nick text;
begin
  perform housekeeping();
  perform lock_user(p_user);
  v_now := app_now();
  select id into v_existing from contributions where user_id = p_user and idempotency_key = p_idempotency_key;
  if found then
    return jsonb_build_object('receipt', receipt_json(v_existing), 'mission', mission_summary(p_mission));
  end if;
  perform assert_eligible(p_user);

  -- Lock misi: kontribusi bersamaan diproses berurutan (E2).
  select * into m from missions where id = p_mission for update;
  if not found then
    perform fail('NOT_FOUND', '{}', 'Misi tidak ditemukan.');
  end if;
  if m.status = 'COMPLETED' then
    perform fail('MISSION_CLOSED');
  end if;
  if m.status <> 'ACTIVE' or v_now > m.deadline_at then
    perform fail('MISSION_EXPIRED');
  end if;

  select * into v_member from team_members where mission_id = p_mission and user_id = p_user;
  v_is_member := found;
  if v_is_member and v_member.status = 'LEFT' then
    perform fail('ALREADY_LEFT');
  end if;

  if v_is_member then
    v_kind := 'TEAM_TOPUP';
  else
    v_kind := 'TEAM_JOIN';
    select * into v_res from slot_reservations
    where mission_id = p_mission and user_id = p_user and status = 'ACTIVE' and expires_at >= v_now
    for update;
    if not found then
      perform fail('RESERVATION_EXPIRED');
    end if;
    if not coalesce(p_accept_tnc, false) or not coalesce(p_accept_timeout_clause, false) then
      perform fail('CONSENT_REQUIRED');
    end if;
  end if;

  v_remaining := m.target_points - m.collected_points;
  if p_amount is null or p_amount <= 0 then
    perform fail('INVALID_AMOUNT');
  end if;
  if p_amount > v_remaining then
    perform fail('TARGET_EXCEEDED', jsonb_build_object('remaining_points', v_remaining),
      format('Sisa target sekarang %s poin. Ubah nominalmu.', fmt_points(v_remaining)));
  end if;
  if p_amount < 50 and p_amount <> v_remaining then
    perform fail('BELOW_MINIMUM', jsonb_build_object('min_amount', least(50, v_remaining)));
  end if;

  select * into v_pay from pay_points(p_user, p_amount, 'mission_escrow:' || p_mission, v_tx, p_idempotency_key,
    case v_kind when 'TEAM_JOIN' then 'Kontribusi pertama anggota' else 'Kontribusi lanjutan' end);

  -- Query atomik Bagian 4.3: tidak melebihi target dan sebelum deadline.
  update missions
  set collected_points = collected_points + p_amount, version = version + 1
  where id = p_mission and status = 'ACTIVE' and v_now <= deadline_at
    and collected_points + p_amount <= target_points;
  if not found then
    perform fail('TARGET_EXCEEDED', jsonb_build_object('remaining_points', v_remaining));
  end if;

  if v_kind = 'TEAM_JOIN' then
    update slot_reservations set status = 'CONVERTED' where id = v_res.id;
    update missions
    set reserved_slots = reserved_slots - 1, active_members = active_members + 1,
        ever_active_members = ever_active_members + 1
    where id = p_mission;
    insert into team_members (mission_id, user_id, role, status, total_points, last_reach_at, joined_at)
    values (p_mission, p_user, 'MEMBER', 'ACTIVE', 0, v_now, v_now);
    insert into consents (user_id, mission_id, tnc_version, clause, device_id, accepted_at)
    values (p_user, p_mission, 'DONASI-TIM-1.0', 'TNC_DONASI_TIM', p_device_id, v_now),
           (p_user, p_mission, 'DONASI-TIM-1.0', 'TIMEOUT_50_50', p_device_id, v_now);
    perform add_event(p_mission, 'JOINED', p_user, null);
  end if;

  update team_members
  set total_points = total_points + p_amount, last_reach_at = v_now
  where mission_id = p_mission and user_id = p_user;

  insert into contributions (idempotency_key, tx_id, user_id, mission_id, kind, amount, pa_amount, tp_amount,
                             tp_external_ref, status, committed_at)
  values (p_idempotency_key, v_tx, p_user, p_mission, v_kind, p_amount, v_pay.pa_used, v_pay.tp_used,
          v_pay.tp_ref, 'HELD', v_now)
  returning id into v_id;

  perform add_event(p_mission, 'CONTRIBUTION', p_user, p_amount);
  select nickname into v_nick from app_users where id = p_user;
  perform notify_members(p_mission, p_user,
    case v_kind when 'TEAM_JOIN' then 'MEMBER_JOINED' else 'NEW_CONTRIBUTION' end,
    case v_kind when 'TEAM_JOIN' then format('%s bergabung ke tim', v_nick)
                else format('%s menambah %s poin', v_nick, fmt_points(p_amount)) end,
    format('Progres tim sekarang %s / %s poin.',
      fmt_points(m.collected_points + p_amount), fmt_points(m.target_points)));

  if m.collected_points + p_amount = m.target_points then
    perform complete_mission(p_mission);
  end if;

  return jsonb_build_object('receipt', receipt_json(v_id), 'mission', mission_summary(p_mission));
end $$;

-- POST /v1/missions/{id}/leave (FR-43..45)
create function leave_team(p_user text, p_mission uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  m missions;
  v_member team_members;
  v_new_creator text;
  v_nick text;
begin
  perform housekeeping();
  select * into m from missions where id = p_mission for update;
  if not found then
    perform fail('NOT_FOUND', '{}', 'Misi tidak ditemukan.');
  end if;
  if m.status = 'COMPLETED' then
    perform fail('MISSION_CLOSED');
  elsif m.status <> 'ACTIVE' then
    perform fail('MISSION_EXPIRED');
  end if;
  select * into v_member from team_members
  where mission_id = p_mission and user_id = p_user and status = 'ACTIVE' for update;
  if not found then
    perform fail('NOT_MEMBER');
  end if;

  update team_members set status = 'LEFT', role = 'MEMBER', left_at = app_now()
  where mission_id = p_mission and user_id = p_user;
  update missions set active_members = active_members - 1, version = version + 1 where id = p_mission;
  select nickname into v_nick from app_users where id = p_user;
  perform add_event(p_mission, 'LEFT', p_user, null);
  perform notify_members(p_mission, null, 'MEMBER_LEFT', format('%s keluar dari tim', v_nick),
    'Slot tim kembali terbuka untuk anggota baru.');

  -- FR-45: peran pembuat pindah ke peringkat teratas leaderboard internal.
  if v_member.role = 'CREATOR' then
    select user_id into v_new_creator from team_members
    where mission_id = p_mission and status = 'ACTIVE'
    order by total_points desc, last_reach_at asc limit 1;
    if v_new_creator is not null then
      update team_members set role = 'CREATOR' where mission_id = p_mission and user_id = v_new_creator;
      perform add_event(p_mission, 'CREATOR_CHANGED', v_new_creator, null);
    end if;
  end if;

  return mission_summary(p_mission) || jsonb_build_object('new_creator', v_new_creator);
end $$;

-- FR-60: simpan tim setelah misi COMPLETED.
create function save_team(p_user text, p_mission uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_team uuid;
begin
  select m.team_id into v_team from missions m
  join team_members tm on tm.mission_id = m.id
  where m.id = p_mission and m.status = 'COMPLETED' and tm.user_id = p_user and tm.status = 'ACTIVE';
  if not found then
    perform fail('NOT_MEMBER', '{}', 'Hanya anggota misi yang sudah tercapai yang bisa menyimpan tim.');
  end if;
  update teams set saved = true where id = v_team;
  return jsonb_build_object('team_id', v_team, 'saved', true);
end $$;

-- POST /v1/teams/{id}/missions — misi baru dari tim tersimpan (FR-61..63)
create function start_saved_team_mission(
  p_user text, p_team uuid, p_target_points bigint, p_amount bigint, p_idempotency_key text,
  p_accept_tnc boolean, p_accept_timeout_clause boolean, p_device_id text default null
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_existing uuid;
  v_id uuid;
  v_mission uuid;
  v_team text;
  v_nick text;
begin
  perform housekeeping();
  perform lock_user(p_user);
  select id into v_existing from contributions where user_id = p_user and idempotency_key = p_idempotency_key;
  if found then
    return jsonb_build_object('receipt', receipt_json(v_existing),
      'mission', mission_summary((select mission_id from contributions where id = v_existing)));
  end if;
  select name into v_team from teams where id = p_team and saved;
  if not found then
    perform fail('TEAM_NOT_SAVED');
  end if;
  if not exists (select 1 from team_members tm join missions m on m.id = tm.mission_id
                 where m.team_id = p_team and tm.user_id = p_user and tm.status = 'ACTIVE') then
    perform fail('NOT_MEMBER');
  end if;
  -- FR-63: maksimal 2 misi ACTIVE per tim tersimpan.
  perform 1 from teams where id = p_team for update;
  if (select count(*) from missions where team_id = p_team and status = 'ACTIVE') >= 2 then
    perform fail('TEAM_MISSION_LIMIT');
  end if;
  if not coalesce(p_accept_tnc, false) or not coalesce(p_accept_timeout_clause, false) then
    perform fail('CONSENT_REQUIRED');
  end if;

  v_id := open_mission(p_user, p_team, p_target_points, p_amount, p_idempotency_key, p_device_id, 'TEAM_CREATE');
  select mission_id into v_mission from contributions where id = v_id;
  select nickname into v_nick from app_users where id = p_user;

  -- FR-61: anggota lama diajak dan wajib menyetujui ulang lewat alur gabung biasa.
  insert into notifications (user_id, mission_id, type, title, body, data, created_at)
  select distinct tm.user_id, v_mission, 'SAVED_TEAM_INVITE',
    format('%s memulai misi baru tim "%s"', v_nick, v_team),
    'Gabung lagi dengan kontribusi pertamamu dan setujui S&K misi baru.',
    jsonb_build_object('invite_code', (select invite_code from missions where id = v_mission)),
    app_now()
  from team_members tm join missions m on m.id = tm.mission_id
  where m.team_id = p_team and m.id <> v_mission and tm.status = 'ACTIVE' and tm.user_id <> p_user;

  return jsonb_build_object('receipt', receipt_json(v_id), 'mission', mission_summary(v_mission));
end $$;

create function mark_notifications_read(p_user text) returns void
language sql security definer set search_path = public as $$
  update notifications set read_at = app_now() where user_id = p_user and read_at is null
$$;

-- Settlement batch ke Jejakin per kelipatan 5.000 poin; sisa dibawa (Bagian 4.7).
create function run_settlement_batch() returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_pending bigint := account_balance('settlement_pending');
  v_points bigint := (v_pending / 5000) * 5000;
  v_avail bigint;
  v_take bigint;
  v_batch uuid;
  r record;
begin
  if v_points = 0 then
    return jsonb_build_object('batch', null, 'pending_points', v_pending,
      'message', 'Belum mencapai 5.000 poin (0,1 pohon); dibawa ke periode berikutnya.');
  end if;

  insert into settlement_batches (partner, points, tree_units, partner_order_id, status, created_at)
  values ('JEJAKIN', v_points, v_points / 50000.0,
          'JJK-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8)), 'SUBMITTED', app_now())
  returning id into v_batch;

  insert into ledger_entries (tx_id, debit_account, credit_account, amount, memo)
  values (gen_random_uuid(), 'settlement_pending', 'partner_settled:' || v_batch, v_points, 'Setoran batch ke Jejakin');

  -- Atribusi per transaksi (FIFO): kontribusi berstatus SETTLED setelah tercakup penuh.
  v_avail := v_points;
  for r in
    select id, amount, settled_points from contributions
    where status = 'PENDING_SETTLEMENT' order by committed_at, id for update
  loop
    exit when v_avail = 0;
    v_take := least(r.amount - r.settled_points, v_avail);
    v_avail := v_avail - v_take;
    update contributions
    set settled_points = settled_points + v_take,
        status = case when settled_points + v_take = amount then 'SETTLED' else status end,
        settlement_batch_id = case when settled_points + v_take = amount then v_batch else settlement_batch_id end
    where id = r.id;
  end loop;

  return jsonb_build_object(
    'batch', (select to_jsonb(b) from settlement_batches b where id = v_batch),
    'pending_points', v_pending - v_points);
end $$;
