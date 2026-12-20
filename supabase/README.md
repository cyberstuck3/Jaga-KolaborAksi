# Jaga KolaborAksi backend (Supabase)

Demo backend for the *Telkomsel Jaga KolaborAksi Release 1.0* product spec. All business logic lives in Postgres functions, called from the frontend through `src/api` (`api.*` and `demo.*`).

## Setup (once, about 10 minutes, free)

1. Create an account at [supabase.com](https://supabase.com), then **New project** (Singapore region).
2. Open the **SQL Editor** and run these files **in order**:
   1. `migrations/20261021000001_core.sql`
   2. `migrations/20261021000002_demo.sql`
   3. `migrations/20261022000001_lock_demo.sql`
3. Still in the SQL Editor, load the demo data: `select demo_reset();`
4. Open **Project Settings → API** and copy the *Project URL* and the *anon public key* into `.env.local` (start from `.env.example`).
5. Run `npm run dev`.

> Free Supabase projects pause after 7 days without use. Open the dashboard the day before a pitch.

## Demo accounts

| Account | Tier | Action Points | Telkomsel Points | Role in the demo |
|---|---|---|---|---|
| `nadia` | Regular | 250 | 200 | Persona A (Gen Z), small balance |
| `raka` | Gold | 0 | 19,700 | Persona B (Millennial), creator of team "Kantor Hijau Sudirman" |
| `dina` | Platinum | 0 | 6,800 | Member of 2 teams |
| `bima` | Diamond | 0 | 67,500 | Creator of "Pejuang Bibit" |
| `sari` | Regular | 150 | 0 | Not verified → `NOT_ELIGIBLE` |
| `tono` | Regular | 500 | 1,000 | Inactive number → `NOT_ELIGIBLE` |

The balances above are the state after `demo_reset()`.

## Ready-made scenarios

| Team | State | Demonstrates |
|---|---|---|
| Pejuang Bibit | 9/10 members | Race for the last slot (E1): `demo.raceLastSlot(id, 'nadia', 'raka')`, or two phones pressing Join |
| Kelas 12 IPA | 30 points left to target | Quick buttons disabled + "Pay the remaining 30 points" (E3), then the mission completes |
| Kantor Hijau Sudirman | Deadline in 2–5 days, Ayu has left | `demo.jumpToDeadline(id, -1)` → 50:50 pro-rata refund, no refund for Ayu |
| Komunitas Sepeda Pagi | Completed and saved | Group leaderboard, a new mission from a saved team |

Demo controls that change data (`demo_reset`, `demo_time_travel`, `demo_jump_to_deadline`, `demo_reset_clock`, `demo_set_tp_adapter`, `demo_grant_points`, `demo_race_last_slot`, `run_settlement_batch`) are locked away from the publishable key and can only be run from the SQL Editor, e.g. `select demo_reset();` or `select demo_time_travel(7, 0, 0);`. Read functions (`demo_state`, `demo_list_users`, `get_audit`) can still be called from the app.

## Tests

`npm test` runs every migration in a local Postgres (PGlite) and checks the FR-xx rules and the edge cases in the spec. The only thing that cannot be tested locally is true concurrency between connections; on Supabase that is handled by atomic queries (Section 4.3) and table constraints.

## Demo simplifications (not product decisions)

- No login: accounts are picked from a list, and RPCs accept `p_user` directly. Do not use with real data.
- Telkomsel Points and the Jejakin impact partner are simulated in the same database.
- The payment saga (Section 4.2) runs in a single DB transaction, so compensation for E5 is automatic.
- The scheduler (reservation expiry, reminders, timeouts) runs at the start of every RPC, so it advances when the time machine is used.
