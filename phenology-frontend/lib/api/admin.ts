import { apiRequest } from "./http";
import { ObservationDto } from "./observations";

export type UpdateObservationStatusDto = {
  status: "approved" | "rejected" | "needs_revision";
  comment?: string;
};

export async function getPendingObservations() {
  return await apiRequest<ObservationDto[]>("/admin/observations/pending", {
    method: "GET",
    auth: true,
  });
}

export async function updateObservationStatus(
  id: string,
  payload: UpdateObservationStatusDto
) {
  return await apiRequest<ObservationDto>(`/admin/observations/${id}/status`, {
    method: "PATCH",
    auth: true,
    body: payload,
  });
}