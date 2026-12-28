export class MissingIdError extends Error {
  readonly rawId: string;

  constructor(rawId: string) {
    super(`A positive id is required, received "${rawId}".`);
    this.name = "MissingIdError";
    this.rawId = rawId;
  }
}

export function isMissingIdError(error: unknown): error is MissingIdError {
  return error instanceof MissingIdError;
}
