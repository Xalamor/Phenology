import { apiRequest } from "@/lib/api/http";

export type ProfileStatsDto = {
  totalObservations: number;
  approvedObservations: number;
  pendingObservations: number;
  categoriesCount: number;
};

export type ProfileDto = {
  email: string;
  name: string;
  role: string;
  status: string;
  region: string;
  about: string;
  notificationsEmail: boolean;
  notificationsSeasonal: boolean;
  notificationsModeration: boolean;
  createdAt: string;
  updatedAt: string;
  stats: ProfileStatsDto;
};

export type UpdateProfileDto = {
  name?: string;
  region?: string;
  about?: string;
  notificationsEmail?: boolean;
  notificationsSeasonal?: boolean;
  notificationsModeration?: boolean;
};

export async function getProfile(): Promise<ProfileDto> {
  return apiRequest<ProfileDto>("/profile", {
    method: "GET",
    auth: true,
  });
}

export async function updateProfile(
  payload: UpdateProfileDto
): Promise<ProfileDto> {
  return apiRequest<ProfileDto>("/profile", {
    method: "PATCH",
    auth: true,
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

// backward-compatible exports for existing pages
export const getMyProfile = getProfile;
export const updateMyProfile = updateProfile;