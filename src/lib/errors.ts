export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export class ConfigError extends ApiError {
  constructor(message: string) {
    super(503, message);
  }
}

function pgCode(e: unknown): string | undefined {
  const err = e as { code?: string; cause?: { code?: string } } | null;
  return err?.code ?? err?.cause?.code;
}
export const isUniqueViolation = (e: unknown) => pgCode(e) === "23505";
export const isFkViolation = (e: unknown) => pgCode(e) === "23503";
