# Backend Jaga KolaborAksi (Supabase)

Backend prototipe demo untuk PRD *Telkomsel Jaga KolaborAksi Release 1.0*. Semua logika bisnis
ada di fungsi Postgres, dipanggil dari frontend lewat `src/api` (`api.*` dan `demo.*`).

## Setup (sekali, ±10 menit, gratis)

1. Buat akun di [supabase.com](https://supabase.com), lalu **New project** (region Singapore).
2. Buka **SQL Editor** dan jalankan isi file berikut **secara berurutan**:
   1. `migrations/20261021000001_core.sql`
   2. `migrations/20261021000002_demo.sql`
   3. `migrations/20261022000001_lock_demo.sql`
3. Masih di SQL Editor, isi data demo: `select demo_reset();`
4. Buka **Project Settings → API**, salin *Project URL* dan *anon public key* ke `.env.local`
   (salin dari `.env.example`).
5. Jalankan `npm run dev`.

> Proyek gratis Supabase "tidur" bila tidak dipakai 7 hari. Buka dashboard sehari sebelum pitching.

## Akun demo

| Akun | Tier | Poin Aksi | Telkomsel Poin | Peran di demo |
|---|---|---|---|---|
| `nadia` | Reguler | 250 | 200 | Persona A (Gen Z), saldo kecil |
| `raka` | Gold | 0 | 19.700 | Persona B (Milenial), pembuat tim "Kantor Hijau Sudirman" |
| `dina` | Platinum | 0 | 6.800 | Anggota 2 tim |
| `bima` | Diamond | 0 | 67.500 | Pembuat "Pejuang Bibit" |
| `sari` | Reguler | 150 | 0 | Belum terverifikasi → `NOT_ELIGIBLE` |
| `tono` | Reguler | 500 | 1.000 | Nomor tidak aktif → `NOT_ELIGIBLE` |

Saldo di atas adalah kondisi setelah `demo_reset()`.

## Skenario siap pakai

| Tim | Kondisi | Untuk memperagakan |
|---|---|---|
| Pejuang Bibit | 9/10 anggota | Rebutan slot terakhir (E1): `demo.raceLastSlot(id, 'nadia', 'raka')` atau dua HP menekan Gabung |
| Kelas 12 IPA | Sisa target 30 poin | Tombol cepat nonaktif + "Lunasi sisa: 30 poin" (E3), lalu misi tercapai |
| Kantor Hijau Sudirman | Deadline 2–5 hari lagi, Ayu sudah keluar | `demo.jumpToDeadline(id, -1)` → refund 50:50 pro-rata, Ayu tanpa refund |
| Komunitas Sepeda Pagi | Tercapai & disimpan | Leaderboard kelompok, misi baru dari tim tersimpan |

Kontrol demo yang mengubah data (`demo_reset`, `demo_time_travel`, `demo_jump_to_deadline`,
`demo_reset_clock`, `demo_set_tp_adapter`, `demo_grant_points`, `demo_race_last_slot`,
`run_settlement_batch`) dikunci dari publishable key dan hanya bisa dijalankan dari SQL Editor,
mis. `select demo_reset();` atau `select demo_time_travel(7, 0, 0);`. Fungsi baca (`demo_state`,
`demo_list_users`, `get_audit`) tetap bisa dipanggil dari aplikasi.

## Tes

`npm test` menjalankan semua migration di Postgres lokal (PGlite) dan memeriksa aturan FR-xx
dan edge case PRD. Satu-satunya hal yang tidak bisa diuji lokal adalah konkurensi sungguhan antar
koneksi; di Supabase hal itu dijaga oleh query atomik (Bagian 4.3) dan constraint tabel.

## Penyederhanaan untuk demo (bukan keputusan produk)

- Tanpa login: akun dipilih dari daftar, dan RPC menerima `p_user` langsung. Jangan dipakai untuk data asli.
- Telkomsel Poin dan Jejakin disimulasikan di database yang sama.
- Saga pembayaran (Bagian 4.2) berjalan dalam satu transaksi DB, sehingga kompensasi E5 otomatis.
- Scheduler (reservasi kedaluwarsa, pengingat, timeout) dijalankan di awal setiap RPC, jadi ikut
  bergerak saat mesin waktu dipakai.
- Push notification diganti notifikasi in-app real-time; penggabungan push 60 detik (FR-74) belum ada.
- Anggota yang sudah keluar tidak bisa bergabung lagi ke misi yang sama (`ALREADY_LEFT`).
- Belum ditangani: E9 (refund ditahan saat nomor tidak aktif) dan E10 (Telkomsel Poin kedaluwarsa),
  karena keduanya masih menunggu keputusan tim di Lampiran A.
