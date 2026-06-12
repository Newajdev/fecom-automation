import axios, {
  type AxiosError,
  type AxiosRequestConfig,
  type AxiosResponse,
} from "axios";
import { env } from "@/constants/env";
import type { ApiErrorBody, ApiSuccessResponse } from "@/types/api";

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export const api = axios.create({
  baseURL: env.apiUrl,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

api.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError<ApiErrorBody>) => {
    if (!error.response) {
      throw new ApiError(
        "Unable to reach the server. Please check your internet connection and try again.",
        0,
        "NETWORK_ERROR",
      );
    }

    const status = error.response.status;
    const message =
      error.response.data?.error?.message ??
      "Something went wrong. Please try again.";

    throw new ApiError(message, status, error.response.data?.error?.code);
  },
);

export type ApiClientOptions = AxiosRequestConfig & {
  token?: string;
  skipAuth?: boolean;
};

export async function apiClient<T>(
  path: string,
  options: ApiClientOptions = {},
): Promise<T> {
  const { token, skipAuth, headers, ...config } = options;

  const response = await api.request<ApiSuccessResponse<T>>({
    url: path,
    ...config,
    headers: {
      ...headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const payload = response.data;

  if (payload && typeof payload === "object" && "success" in payload) {
    if (!payload.success) {
      throw new ApiError("Something went wrong. Please try again.", 500);
    }
    return payload.data;
  }

  return payload as T;
}
