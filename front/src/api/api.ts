// ─────────────────────────────────────────────────────────────────────────────
// Центральный API-модуль для InkPulse
// Замените BASE_URL на свой адрес бэка (например http://localhost:5000)
// ─────────────────────────────────────────────────────────────────────────────

export const BASE_URL = "http://localhost:5000";

// ── Типы ─────────────────────────────────────────────────────────────────────

export type AccountType = 0 | 1 | 2; // 0=User, 1=TattooMaster, 2=Designer

export interface UserDto {
  id: number;
  name: string;
  email: string;
  accountType: AccountType;
  createdAt: string;
}

export interface ImageDto {
  id: number;
  base64Data: string;
  mimeType: string | null;
  createdAt: string;
}

export interface ProfileDto {
  id: number;
  userId: number;
  description: string;
  contacts: string;
  avatarBase64: string | null;
  avatarMimeType: string | null;
  updatedAt: string;
  user: UserDto;
  images: ImageDto[];
}

export interface ReviewDto {
  id: number;
  authorId: number;
  authorName: string;
  targetUserId: number;
  rating: number;
  text: string;
  createdAt: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: UserDto;
}

// ── Хранилище токенов ─────────────────────────────────────────────────────────

export const TokenStore = {
  getAccess: () => localStorage.getItem("accessToken"),
  getRefresh: () => localStorage.getItem("refreshToken"),
  set: (access: string, refresh: string) => {
    localStorage.setItem("accessToken", access);
    localStorage.setItem("refreshToken", refresh);
  },
  clear: () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("currentUser");
  },
  getUser: (): UserDto | null => {
    const raw = localStorage.getItem("currentUser");
    return raw ? JSON.parse(raw) : null;
  },
  setUser: (user: UserDto) => {
    localStorage.setItem("currentUser", JSON.stringify(user));
  },
};

// ── Базовый fetch с авторизацией ──────────────────────────────────────────────

async function request<T>(
  path: string,
  options: RequestInit = {},
  withAuth = false
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (withAuth) {
    const token = TokenStore.getAccess();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message ?? `HTTP ${res.status}`);
  }

  if (res.status === 204) return undefined as T;

  return res.json();
}

// ── Auth ──────────────────────────────────────────────────────────────────────

export async function apiRegister(
  name: string,
  email: string,
  password: string,
  accountType: AccountType
): Promise<AuthResponse> {
  return request("/auth/register", {
    method: "POST",
    body: JSON.stringify({ name, email, password, accountType }),
  });
}

export async function apiLogin(
  email: string,
  password: string
): Promise<AuthResponse> {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function apiRefresh(refreshToken: string): Promise<AuthResponse> {
  return request("/auth/refresh", {
    method: "POST",
    body: JSON.stringify({ refreshToken }),
  });
}

// ── Users ─────────────────────────────────────────────────────────────────────

export async function apiGetAllUsers(): Promise<UserDto[]> {
  return request("/users");
}

export async function apiGetMasters(): Promise<UserDto[]> {
  return request("/users/masters");
}

export async function apiGetDesigners(): Promise<UserDto[]> {
  return request("/users/designers");
}

export async function apiGetUserById(id: number): Promise<UserDto> {
  return request(`/users/${id}`);
}

export async function apiGetMe(): Promise<UserDto> {
  return request("/users/me", {}, true);
}

// ── Profiles ──────────────────────────────────────────────────────────────────

export async function apiGetProfile(userId: number): Promise<ProfileDto> {
  return request(`/profiles/${userId}`);
}

export async function apiUpdateMyProfile(
  description: string,
  contacts: string
): Promise<void> {
  return request("/profiles/me", {
    method: "PUT",
    body: JSON.stringify({ description, contacts }),
  }, true);
}

export async function apiUpdateAvatar(
  base64Data: string,
  mimeType: string
): Promise<void> {
  return request("/profiles/me/avatar", {
    method: "PUT",
    body: JSON.stringify({ base64Data, mimeType }),
  }, true);
}

export async function apiAddImage(
  base64Data: string,
  mimeType: string
): Promise<ImageDto> {
  return request("/profiles/me/images", {
    method: "POST",
    body: JSON.stringify({ base64Data, mimeType }),
  }, true);
}

export async function apiDeleteImage(imageId: number): Promise<void> {
  return request(`/profiles/me/images/${imageId}`, {
    method: "DELETE",
  }, true);
}

// ── Reviews ───────────────────────────────────────────────────────────────────

export async function apiGetReviews(userId: number): Promise<ReviewDto[]> {
  return request(`/reviews/user/${userId}`);
}

export async function apiCreateReview(
  targetUserId: number,
  rating: number,
  text: string
): Promise<ReviewDto> {
  return request("/reviews", {
    method: "POST",
    body: JSON.stringify({ targetUserId, rating, text }),
  }, true);
}

// ── Утилита: сжать картинку в base64 ─────────────────────────────────────────

export function compressImage(
  file: File,
  maxWidth = 1280,
  quality = 0.75
): Promise<{ base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0, width, height);
      const mimeType = "image/jpeg";
      const base64 = canvas.toDataURL(mimeType, quality);
      resolve({ base64, mimeType });
    };
    img.onerror = reject;
    img.src = url;
  });
}

// ── Reviews (дополнения) ──────────────────────────────────────────────────────

export interface UserRatingDto {
  userId: number;
  averageRating: number;
  reviewCount: number;
}

export async function apiGetRating(userId: number): Promise<UserRatingDto> {
  return request(`/reviews/rating/${userId}`);
}

export async function apiGetRatingsBatch(userIds: number[]): Promise<UserRatingDto[]> {
  return request("/reviews/ratings/batch", {
    method: "POST",
    body: JSON.stringify({ userIds }),
  });
}

export async function apiUpdateReview(
  reviewId: number,
  rating: number,
  text: string
): Promise<ReviewDto> {
  return request(`/reviews/${reviewId}`, {
    method: "PUT",
    body: JSON.stringify({ rating, text }),
  }, true);
}

export async function apiDeleteReview(reviewId: number): Promise<void> {
  return request(`/reviews/${reviewId}`, { method: "DELETE" }, true);
}
