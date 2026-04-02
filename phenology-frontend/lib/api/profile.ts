import { apiRequest } from "./http";

export type ProfileStatsDto = {
  totalObservations: number;
  approvedObservations: number;
  pendingObservations: number;
  categoriesCount: number;
};

export type ProfileDto = {
  id: string;
  email: string;
  name?: string;
  role: "user" | "admin";
  status?: "active" | "blocked";
  region?: string;
  about?: string;
  notificationsEmail?: boolean;
  notificationsSeasonal?: boolean;
  notificationsModeration?: boolean;
  createdAt?: string;
  updatedAt?: string;
  stats?: ProfileStatsDto;
};

export type UpdateProfileDto = {
  name: string;
  region: string;
  about: string;
  notificationsEmail: boolean;
  notificationsSeasonal: boolean;
  notificationsModeration: boolean;
};

export async function getMyProfile() {
  return await apiRequest<ProfileDto>("/profile", {
    method: "GET",
    auth: true,
  });
}

export async function updateMyProfile(payload: UpdateProfileDto) {
  return await apiRequest<ProfileDto>("/profile", {
    method: "PATCH",
    auth: true,
    body: payload,
  });
}