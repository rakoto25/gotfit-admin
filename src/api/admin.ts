import axios from "axios";
import api from "./axios";
import type {
  AdminUser,
  Announcement,
  BusinessSetting,
  CredentialDocument,
  DashboardStats,
  Payment,
  PaymentSummary,
  Pack,
  PackSession,
  Reservation,
  LegalDocument,
  SystemSetting,
  WhatsAppStatus,
} from "../types/admin";

type ApiRecord = Record<string, unknown>;

const asRecord = (value: unknown): ApiRecord =>
  typeof value === "object" && value !== null ? (value as ApiRecord) : {};

const asNumber = (value: unknown) => {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
};

const listFrom = <T>(payload: unknown, keys: string[]): T[] => {
  if (Array.isArray(payload)) return payload as T[];
  const root = asRecord(payload);

  for (const key of keys) {
    if (Array.isArray(root[key])) return root[key] as T[];
  }

  const nested = asRecord(root.data);
  for (const key of keys) {
    if (Array.isArray(nested[key])) return nested[key] as T[];
  }

  return Array.isArray(root.data) ? (root.data as T[]) : [];
};

export const getApiError = (error: unknown, fallback: string) => {
  if (!axios.isAxiosError(error)) return fallback;

  const payload = asRecord(error.response?.data);
  const errors = asRecord(payload.errors);
  const firstValidation = Object.values(errors).flatMap((value) =>
    Array.isArray(value) ? value : []
  )[0];

  if (typeof firstValidation === "string") return firstValidation;
  if (typeof payload.message === "string") return payload.message;
  if (typeof payload.error === "string") return payload.error;
  return fallback;
};

export const adminApi = {
  async dashboard(): Promise<DashboardStats> {
    const { data } = await api.get("/admin/dashboard");
    return asRecord(asRecord(data).stats) as DashboardStats;
  },

  async users(): Promise<AdminUser[]> {
    const { data } = await api.get("/users");
    return listFrom<AdminUser>(data, ["users"]);
  },

  async createUser(payload: ApiRecord): Promise<AdminUser> {
    const { data } = await api.post("/users", payload);
    return asRecord(data).user as AdminUser;
  },

  async updateUser(id: number, payload: ApiRecord): Promise<AdminUser> {
    const { data } = await api.put(`/users/${id}`, payload);
    return asRecord(data).user as AdminUser;
  },

  async validateUser(
    id: number,
    status: string,
    rejectionReason?: string
  ): Promise<{ user: AdminUser; message?: string; notificationSent?: boolean }> {
    const { data } = await api.put(`/users/${id}/validate`, {
      status,
      rejection_reason: rejectionReason || null,
    });
    const payload = asRecord(data);
    return {
      user: payload.user as AdminUser,
      message: typeof payload.message === "string" ? payload.message : undefined,
      notificationSent: Boolean(payload.notification_sent),
    };
  },

  async verifySiret(id: number, verified: boolean): Promise<AdminUser> {
    const { data } = await api.put(`/users/${id}/siret/verify`, { verified });
    return asRecord(data).user as AdminUser;
  },

  async deleteUser(id: number): Promise<void> {
    await api.delete(`/users/${id}`);
  },

  async announcements(): Promise<Announcement[]> {
    const { data } = await api.get("/getAllAnnonce");
    return listFrom<Announcement>(data, ["annonces"]);
  },

  async approveAnnouncement(id: number): Promise<Announcement> {
    const { data } = await api.put(`/annonces/${id}/valide`, { status: "valide" });
    return asRecord(data).annonce as Announcement;
  },

  async rejectAnnouncement(id: number): Promise<Announcement> {
    const { data } = await api.put(`/annonces/${id}/refuser`);
    return asRecord(data).annonce as Announcement;
  },

  async deleteAnnouncement(id: number): Promise<void> {
    await api.delete(`/annonces/${id}`);
  },

  async documents(): Promise<CredentialDocument[]> {
    const { data } = await api.get("/documents");
    return listFrom<CredentialDocument>(data, ["documents"]);
  },

  async userDocuments(userId: number): Promise<CredentialDocument[]> {
    const { data } = await api.get("/documents", {
      params: { user_id: userId },
    });
    return listFrom<CredentialDocument>(data, ["documents"]);
  },

  async approveDocument(id: number): Promise<CredentialDocument> {
    const { data } = await api.put(`/documents/${id}/valider`);
    return asRecord(data).document as CredentialDocument;
  },

  async rejectDocument(id: number, rejectionReason: string): Promise<CredentialDocument> {
    const { data } = await api.put(`/documents/${id}/refuser`, {
      rejection_reason: rejectionReason,
    });
    return asRecord(data).document as CredentialDocument;
  },

  async deleteDocument(id: number): Promise<void> {
    await api.delete(`/documents/${id}`);
  },

  async reservations(): Promise<Reservation[]> {
    const { data } = await api.get("/reservation/all");
    return listFrom<Reservation>(data, ["reservations"]);
  },

  async payments(): Promise<{ payments: Payment[]; summary: PaymentSummary }> {
    const { data } = await api.get("/admin/payments");
    const record = asRecord(data);
    return {
      payments: listFrom<Payment>(data, ["payments", "payements"]),
      summary: {
        total: asNumber(record.total),
        totalServiceFee: asNumber(record.totalServiceFee),
        totalCommission: asNumber(record.totalCommission),
        totalGotfit: asNumber(record.totalGotfit),
        totalIntervenant: asNumber(record.totalIntervenant),
      },
    };
  },

  async reconcilePayments(): Promise<{
    repaired_local: number;
    checked_stripe: number;
    reconciled_stripe: number;
    stripe_errors: number;
  }> {
    const { data } = await api.post("/admin/payments/reconcile");
    const record = asRecord(data);
    return {
      repaired_local: asNumber(record.repaired_local),
      checked_stripe: asNumber(record.checked_stripe),
      reconciled_stripe: asNumber(record.reconciled_stripe),
      stripe_errors: asNumber(record.stripe_errors),
    };
  },

  async updateAnnouncement(id: number, payload: ApiRecord): Promise<Announcement> {
    const { data } = await api.put(`/annonces/${id}`, payload);
    return asRecord(data).annonce as Announcement;
  },

  async packs(): Promise<Pack[]> {
    const { payments } = await this.payments();
    const packIds = [...new Set(
      payments
        .map((payment) => Number(payment.pack_id))
        .filter((id) => Number.isInteger(id) && id > 0)
    )];

    const results = await Promise.allSettled(
      packIds.map(async (id) => {
        const { data } = await api.get(`/packs/${id}`);
        return asRecord(data).pack as Pack;
      })
    );

    return results
      .filter((result): result is PromiseFulfilledResult<Pack> => result.status === "fulfilled")
      .map((result) => result.value)
      .sort((left, right) => right.id - left.id);
  },

  async resolvePackSession(id: number, decision: "validate" | "cancel"): Promise<PackSession> {
    const { data } = await api.post(`/admin/pack-sessions/${id}/resolve`, { decision });
    return asRecord(data).session as PackSession;
  },

  async resolvePackRefundRequest(
    id: number,
    decision: "approve" | "reject",
    adminNote?: string
  ): Promise<Pack> {
    const { data } = await api.post(`/admin/pack-refund-requests/${id}/resolve`, {
      decision,
      admin_note: adminNote || null,
    });
    return asRecord(data).pack as Pack;
  },

  async businessSettings(): Promise<BusinessSetting[]> {
    const { data } = await api.get("/admin/business-settings");
    return listFrom<BusinessSetting>(data, ["settings"]);
  },

  async updateBusinessSettings(settings: Record<string, number>): Promise<BusinessSetting[]> {
    const { data } = await api.put("/admin/business-settings", { settings });
    return listFrom<BusinessSetting>(data, ["settings"]);
  },

  async legalDocuments(): Promise<LegalDocument[]> {
    const { data } = await api.get("/admin/legal-documents");
    return listFrom<LegalDocument>(data, ["documents"]);
  },

  async updateLegalDocument(id: number, payload: Omit<LegalDocument, "id" | "slug" | "updated_at">): Promise<LegalDocument> {
    const { data } = await api.put(`/admin/legal-documents/${id}`, payload);
    return asRecord(data).document as LegalDocument;
  },

  async validatePrestation(id: number): Promise<Reservation> {
    const { data } = await api.post(`/reservation/${id}/validate-prestation`);
    return asRecord(data).reservation as Reservation;
  },

  async transferToCoach(id: number): Promise<Reservation> {
    const { data } = await api.post(`/reservation/${id}/transfer-to-coach`);
    return asRecord(data).reservation as Reservation;
  },

  async refundReservation(id: number, payload: ApiRecord): Promise<Reservation> {
    const { data } = await api.post(`/reservation/${id}/refund`, payload);
    return asRecord(data).reservation as Reservation;
  },

  async resolveDispute(id: number, decision: "validate" | "refund" | "cancel", note: string): Promise<Reservation> {
    const { data } = await api.post(`/reservation/${id}/resolve-dispute`, {
      decision,
      admin_note: note || null,
    });
    return asRecord(data).reservation as Reservation;
  },

  async systemSettings(): Promise<SystemSetting[]> {
    const { data } = await api.get("/admin/system-settings");
    return listFrom<SystemSetting>(data, ["settings"]);
  },

  async updateSystemSettings(settings: Record<string, string | boolean>): Promise<SystemSetting[]> {
    const { data } = await api.put("/admin/system-settings", { settings });
    return listFrom<SystemSetting>(data, ["settings"]);
  },

  async resetSystemSetting(key: string): Promise<void> {
    await api.delete(`/admin/system-settings/${encodeURIComponent(key)}`);
  },

  async whatsappStatus(): Promise<WhatsAppStatus> {
    const { data } = await api.get("/admin/whatsapp/status");
    return asRecord(data) as WhatsAppStatus;
  },

  async testWhatsApp(payload: {
    recipient: string;
    template: string;
    language: string;
  }): Promise<string> {
    const { data } = await api.post("/admin/whatsapp/test", {
      ...payload,
      mode: "template",
    });
    const response = asRecord(data);
    return typeof response.message === "string" ? response.message : "Message accepté par Meta.";
  },
};
