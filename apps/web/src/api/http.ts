import axios from "axios";
import { apiErrorMessages } from "./messages";
import type {
  ApiErrorResponse,
  ApiFieldError,
  RequestOptions,
} from "./types";

export const apiUrl = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

const httpClient = axios.create({
  baseURL: apiUrl,
  withCredentials: true,
});

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly messages: string[],
    readonly fields: ApiFieldError[] = [],
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
) {
  try {
    const response = await httpClient.request<T>({
      data: options.body,
      headers: createHeaders(options),
      method: options.method,
      url: path,
    });

    return response.data;
  } catch (error) {
    if (axios.isAxiosError<ApiErrorResponse>(error)) {
      if (error.response) {
        throw createApiError(error.response.status, error.response.data);
      }

      throw new Error(apiErrorMessages.connection);
    }

    throw error;
  }
}

function createHeaders(options: RequestOptions) {
  const headers = new Headers(options.headers);

  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }

  return Object.fromEntries(headers.entries());
}

function createApiError(status: number, data?: ApiErrorResponse) {
  if (data) {
    const fieldErrors = Array.isArray(data.fields) ? data.fields : [];

    if (Array.isArray(data.message)) {
      return new ApiError(
        data.message.join(" "),
        status,
        data.message,
        fieldErrors,
      );
    }

    if (data.message) {
      return new ApiError(
        data.message,
        status,
        [data.message],
        fieldErrors,
      );
    }

    if (fieldErrors.length > 0) {
      const messages = fieldErrors.map((fieldError) => fieldError.message);
      return new ApiError(
        messages.join(" "),
        status,
        messages,
        fieldErrors,
      );
    }
  }

  const fallbackMessage =
    apiErrorMessages.byStatus[
      status as keyof typeof apiErrorMessages.byStatus
    ] ?? apiErrorMessages.default;
  return new ApiError(fallbackMessage, status, [fallbackMessage]);
}
