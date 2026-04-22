import { apiRequest } from "@/lib/api/http";

export type ModerationStatus = "pending" | "approved" | "rejected";

export type ModerationItem = {
  id: string;
  title: string;
  category: string;
  locality: string;
  description: string;
  status: ModerationStatus;
  createdAt: string | null;
  observedAt: string | null;
  authorId: string | null;
};

export async function getPendingObservations(): Promise<ModerationItem[]> {
  return apiRequest<ModerationItem[]>("/admin/observations/pending");
}

export async function approveObservation(id: string): Promise<void> {
  await apiRequest(`/admin/observations/${id}/approve`, {
    method: "POST",
  });
}

export async function rejectObservation(
  id: string,
  payload?: { reason?: string }
): Promise<void> {
  await apiRequest(`/admin/observations/${id}/reject`, {
    method: "POST",
    body: payload ? JSON.stringify(payload) : undefined,
    headers: payload
      ? {
          "Content-Type": "application/json",
        }
      : undefined,
  });
}