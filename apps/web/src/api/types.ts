import type { AxiosRequestConfig } from "axios";

export type RequestOptions = {
  body?: BodyInit | null;
  headers?: HeadersInit;
  method?: AxiosRequestConfig["method"];
};

export type ApiFieldError = {
  field: string;
  message: string;
};

export type ApiErrorResponse = {
  message?: string | string[];
  error?: string;
  fields?: ApiFieldError[];
};
