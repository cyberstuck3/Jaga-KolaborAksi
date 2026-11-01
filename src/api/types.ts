// Bentuk data yang dikembalikan fungsi RPC di supabase/migrations.

export type Tier = 'REGULER' | 'GOLD' | 'PLATINUM' | 'DIAMOND'

export type ErrorCode =
  | 'NOT_ELIGIBLE'
  | 'INSUFFICIENT_POINTS'
  | 'BELOW_MINIMUM'
  | 'INVALID_AMOUNT'
  | 'TARGET_EXCEEDED'
  | 'INVALID_TARGET'
  | 'TEAM_FULL'
  | 'TEAM_LIMIT_REACHED'
  | 'ALREADY_MEMBER'
  | 'ALREADY_LEFT'
  | 'NOT_MEMBER'
  | 'MISSION_CLOSED'
  | 'MISSION_EXPIRED'
  | 'RESERVATION_EXPIRED'
  | 'CONSENT_REQUIRED'
  | 'POINT_SOURCE_UNAVAILABLE'
  | 'TEAM_MISSION_LIMIT'
  | 'TEAM_NOT_SAVED'
  | 'NOT_FOUND'

/** Program donasi. Backend Supabase MVP baru punya Jaga Bumi; Sambungkan Senyuman ada di sandbox Live Demo. */
export type ProgramCode = 'JAGA_BUMI' | 'SAMBUNGKAN_SENYUMAN'

export type MissionStatus = 'ACTIVE' | 'COMPLETED' | 'EXPIRED' | 'SETTLED'

export type ContributionStatus = 'HELD' | 'PENDING_SETTLEMENT' | 'SETTLED' | 'REFUNDED_PARTIAL' | 'REDIRECTED'

export type InviteState =
  | 'CAN_JOIN'
  | 'RESERVED'
  | 'NOT_ELIGIBLE'
  | 'NOT_FOUND'
  | 'MISSION_CLOSED'
  | 'MISSION_EXPIRED'
  | 'ALREADY_MEMBER'
  | 'ALREADY_LEFT'
  | 'TEAM_LIMIT_REACHED'
  | 'TEAM_FULL'
  | 'INSUFFICIENT_POINTS'

export interface Wallet {
  poin_aksi: number
  telkomsel_poin: number
  total: number
}

export interface Eligibility {
  eligible: boolean
  verified: boolean
  number_active: boolean
  tier: Tier
  team_limit: number
  active_teams: number
}

export interface DemoUser extends Wallet {
  id: string
  nickname: string
  avatar: string | null
  tier: Tier
  verified: boolean
  number_active: boolean
  show_anonymous: boolean
  active_teams: number
  team_limit: number
}

export interface QuickAmount {
  amount: number
  enabled: boolean
  reason: 'melebihi saldo' | 'melebihi sisa target' | null
}

export interface DonationOptions {
  poin_aksi: number
  telkomsel_poin: number
  balance: number
  remaining_points: number | null
  min_amount: number
  max_amount: number
  can_donate: boolean
  shortfall: number
  quick_amounts: QuickAmount[]
  settle_remaining: number | null
}

export interface DonationPreview {
  amount: number
  pa_used: number
  tp_used: number
  sufficient: boolean
  impact_text: string
}

export interface Receipt {
  contribution_id: string
  tx_id: string
  committed_at: string
  program: string
  kind: 'INDIVIDUAL' | 'TEAM_CREATE' | 'TEAM_JOIN' | 'TEAM_TOPUP'
  mission_id: string | null
  team_name: string | null
  amount: number
  pa_amount: number
  tp_amount: number
  tp_external_ref: string | null
  trees: number
  benih: number
  impact_unit: 'POHON' | 'BENIH'
  impact_text: string
  message: string
  status: ContributionStatus
  status_label: string
  settlement_batch_id: string | null
}

export interface MissionSummary {
  id: string
  team: { id: string; name: string; saved: boolean }
  status: MissionStatus
  invite_code: string
  target_points: number
  collected_points: number
  remaining_points: number
  progress_pct: number
  target_trees: number
  collected_trees: number
  deadline_at: string
  days_left: number
  active_members: number
  reserved_slots: number
  capacity: number
  /** Tidak dikirim Supabase MVP (selalu Jaga Bumi). */
  program?: ProgramCode
}

export interface MissionMember {
  rank: number
  user_id: string
  nickname: string
  avatar: string | null
  role: 'CREATOR' | 'MEMBER'
  total_points: number
  is_me: boolean
}

export interface MissionEvent {
  id: number
  type: 'JOINED' | 'CONTRIBUTION' | 'LEFT' | 'CREATOR_CHANGED' | 'COMPLETED' | 'EXPIRED' | 'SETTLED' | 'REMINDER'
  user_id: string | null
  nickname: string | null
  amount: number | null
  data: Record<string, unknown>
  created_at: string
}

export interface MissionRefund {
  member_status: 'ACTIVE' | 'LEFT'
  contributed: number
  refund_pa: number
  refund_tp: number
  redirected: number
}

export interface MissionDetail extends MissionSummary {
  members: MissionMember[]
  events: MissionEvent[]
  me: { role: 'CREATOR' | 'MEMBER'; status: 'ACTIVE' | 'LEFT'; total_points: number } | null
  my_refund: MissionRefund | null
  options: DonationOptions | null
}

export interface Invite {
  state: InviteState
  message: string
  mission?: MissionSummary
  options?: DonationOptions | null
}

export interface Reservation {
  reservation_id: string
  expires_at: string
  mission: MissionSummary
  options: DonationOptions
}

export interface TeamResult {
  receipt: Receipt
  mission: MissionSummary
}

export type LeaderboardType = 'TEAM_INTERNAL' | 'INDIVIDUAL' | 'GROUP'
export type LeaderboardPeriod = 'ALL' | 'DAILY' | 'WEEKLY' | 'MONTHLY'

export interface LeaderboardRow {
  rank: number
  id: string
  display_name: string
  avatar: string | null
  points: number
  trees: number
  is_me: boolean
}

export interface Leaderboard {
  type: LeaderboardType
  period: LeaderboardPeriod
  updated_at: string
  rows: LeaderboardRow[]
  me: LeaderboardRow | null
}

export interface MyDonations {
  summary: { total_points: number; impact_points: number; impact_text: string; trees: number }
  items: Receipt[]
}

export interface MyTeams {
  missions: (MissionSummary & { my_role: string; my_status: 'ACTIVE' | 'LEFT'; my_points: number })[]
  saved_teams: { id: string; name: string }[]
  active_teams: number
}

export interface Notification {
  id: number
  user_id: string
  mission_id: string | null
  type: string
  title: string
  body: string
  data: Record<string, unknown>
  created_at: string
  read_at: string | null
}

export interface DemoMission {
  id: string
  invite_code: string
  status: MissionStatus
  target_points: number
  collected_points: number
  team: { name: string }
  initiator: { nickname: string }
}

export interface DemoState {
  now: string
  real_now: string
  clock_offset: string
  tp_adapter_down: boolean
}

export interface Audit {
  checks: Record<
    | 'ledger_balanced'
    | 'no_negative_user_balance'
    | 'no_mission_over_capacity'
    | 'no_mission_over_target'
    | 'escrow_matches_contributions'
    | 'settlement_pending_matches',
    boolean
  >
  pools: { escrow_total: number; settlement_pending: number; redirect_pool: number; partner_settled: number }
  batches: { id: string; points: number; tree_units: number; partner_order_id: string; created_at: string }[]
  recent_entries: {
    id: number
    tx_id: string
    debit_account: string
    credit_account: string
    amount: number
    memo: string | null
    external_ref: string | null
    created_at: string
  }[]
}
