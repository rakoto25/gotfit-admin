export type AccountStatus = "approved" | "pending" | "rejected" | "suspended";
export type AnnouncementStatus = "brouillon" | "en_attente" | "valide" | "refuse";

export type Role = {
  id?: number;
  name?: string;
  slug?: string;
};

export type AdminUser = {
  id: number;
  name?: string;
  display_name?: string | null;
  email?: string;
  phone?: string;
  address?: string;
  bio?: string;
  coach_title?: string | null;
  coach_speciality?: string | null;
  coach_experience_years?: number | null;
  photo?: string | null;
  photo_url?: string | null;
  roles?: Role[];
  account_status?: AccountStatus | string;
  status?: string;
  rejection_reason?: string | null;
  siret?: string | null;
  siret_verified_at?: string | null;
  stripe_account_id?: string | null;
  stripe_onboarding_completed?: boolean;
  last_login_at?: string | null;
  created_at?: string;
};

export type Announcement = {
  id: number;
  titre?: string;
  title?: string;
  contenu?: string;
  description?: string;
  status?: AnnouncementStatus | string;
  announcement_type?: "coach_service" | "client_request" | string;
  category?: string | null;
  type_prestation?: string | null;
  price?: number | string | null;
  duration?: number | null;
  max_participants?: number | null;
  available_days?: string[] | null;
  available_hours?: string[] | null;
  is_online?: boolean;
  city?: string | null;
  location?: string | null;
  address?: string | null;
  image?: string | null;
  image_url?: string | null;
  is_boosted?: boolean;
  created_at?: string;
  user?: AdminUser;
};

export type Payment = {
  id: number;
  reservation_id?: number;
  offer_id?: number | null;
  pack_id?: number | null;
  amount?: number | string;
  service_fee?: number | string;
  commission?: number | string;
  intervenant_amount?: number | string;
  net_amount?: number | string;
  currency?: string;
  status?: string;
  payout_status?: string;
  payment_intent_id?: string | null;
  stripe_transfer_id?: string | null;
  transferred_at?: string | null;
  created_at?: string;
  client?: AdminUser;
  intervenant?: AdminUser;
  reservation?: Reservation;
};

export type PackSessionCancellation = {
  id: number;
  actor_role?: string;
  kind?: string;
  is_late?: boolean;
  consumes_session?: boolean;
  reason?: string | null;
  created_at?: string;
};

export type PackSession = {
  id: number;
  pack_id: number;
  sequence: number;
  amount_due: number;
  status: string;
  payout_status?: string;
  scheduled_at?: string | null;
  completed_at?: string | null;
  validation_deadline?: string | null;
  validated_at?: string | null;
  disputed_at?: string | null;
  dispute_reason?: string | null;
  stripe_transfer_id?: string | null;
  transferred_at?: string | null;
  payout_error?: string | null;
  cancellations?: PackSessionCancellation[];
};

export type PackOffer = {
  id: number;
  title?: string;
  description?: string | null;
  status?: string;
  valid_until?: string | null;
};

export type PackRefundRequest = {
  id: number;
  pack_id: number;
  reason: string;
  status: "pending" | "approved" | "rejected" | string;
  retention_rate: number | string;
  refund_amount?: number | null;
  retained_amount?: number | null;
  stripe_refund_id?: string | null;
  admin_note?: string | null;
  resolved_at?: string | null;
  created_at?: string | null;
};

export type Pack = {
  id: number;
  offer_id?: number;
  client_id: number;
  coach_id: number;
  stripe_payment_intent_id?: string | null;
  stripe_charge_id?: string | null;
  amount_total: number;
  wallet_amount_used?: number;
  stripe_amount_paid?: number;
  refunded_amount?: number;
  commission_rate: number | string;
  commission_amount: number;
  coach_net_amount: number;
  amount_transferred: number;
  session_count: number;
  completed_sessions: number;
  currency?: string;
  status: string;
  paid_at?: string | null;
  created_at?: string;
  client?: AdminUser;
  coach?: AdminUser;
  offer?: PackOffer;
  sessions?: PackSession[];
  refund_request?: PackRefundRequest | null;
};

export type Reservation = {
  id: number;
  reservation_date?: string;
  reservation_time?: string;
  guests?: number;
  note?: string | null;
  price?: number | string;
  total_client_amount?: number | string;
  service_fee_amount?: number | string;
  commission_amount?: number | string;
  intervenant_amount?: number | string;
  currency?: string;
  status?: string;
  is_paid?: boolean;
  payment_status?: string;
  prestation_status?: string;
  payout_status?: string;
  dispute_reason?: string | null;
  resolution_note?: string | null;
  payment_intent_id?: string | null;
  stripe_transfer_id?: string | null;
  created_at?: string;
  client?: AdminUser;
  intervenant?: AdminUser;
  annonce?: Announcement;
  payement?: Payment | null;
};

export type CredentialDocument = {
  id: number;
  name?: string;
  document_type?: string | null;
  document_number?: string | null;
  issuing_organization?: string | null;
  issued_at?: string | null;
  expires_at?: string | null;
  status?: string;
  file_path?: string | null;
  file_url?: string | null;
  is_expired?: boolean;
  rejection_reason?: string | null;
  created_at?: string;
  user?: AdminUser;
};

export type DashboardStats = {
  utilisateurs?: number;
  clients?: number;
  intervenants?: number;
  admins?: number;
  structures?: number;
  intervenants_valides?: number;
  structures_validees?: number;
  annonces?: number;
  annonces_publiees?: number;
  reservations?: number;
  reservations_payees?: number;
  avis_en_attente?: number;
  chiffre_affaires?: number | string;
  commissions_gotfit?: number | string;
  revenus_intervenants?: number | string;
  boosts_vendus?: number;
};

export type PaymentSummary = {
  total: number;
  totalServiceFee: number;
  totalCommission: number;
  totalGotfit: number;
  totalIntervenant: number;
};

export type BusinessSetting = {
  id?: number;
  key: string;
  value: string | number;
  description?: string | null;
};

export type LegalDocument = {
  id: number;
  slug: "client-achat" | "intervenants" | string;
  audience: "client" | "intervenant";
  title: string;
  content: string;
  version: string;
  effective_at?: string | null;
  is_published: boolean;
  updated_at?: string | null;
};

export type SystemSetting = {
  key: string;
  group: string;
  label: string;
  type: "boolean" | "email" | "number" | "password" | "select" | "text" | "url";
  secret: boolean;
  options: string[];
  configured: boolean;
  source: "database" | "environment";
  value: string;
};

export type WhatsAppStatus = {
  enabled: boolean;
  configured: boolean;
  webhook_url: string;
  event_count: number;
  last_event_at: string | null;
};
