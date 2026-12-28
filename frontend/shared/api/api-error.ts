export class ApiError extends Error {
  readonly detail: string;
  readonly status: number;

  constructor(detail: string, status: number) {
    super(detail);
    this.name = "ApiError";
    this.detail = detail;
    this.status = status;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export function detailFromUnknown(error: unknown, fallback: string): string {
  if (isApiError(error)) {
    return error.detail;
  }
  if (error instanceof Error && error.message !== "") {
    return error.message;
  }
  return fallback;
}
