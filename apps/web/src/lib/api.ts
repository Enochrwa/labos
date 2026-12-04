import {
  problemDetailsSchema,
  readinessSchema,
  type ProblemDetails,
  type Readiness,
} from '@labos/shared';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api';

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly problem?: ProblemDetails,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** Fetches JSON from the API and converts problem+json responses into ApiError. */
export async function apiGet<T>(path: string, parse: (data: unknown) => T): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, { headers: { accept: 'application/json' } });
  const body: unknown = await response.json().catch(() => undefined);
  if (!response.ok) {
    const problem = problemDetailsSchema.safeParse(body);
    throw new ApiError(
      problem.success ? problem.data.title : `Request failed with status ${response.status}`,
      response.status,
      problem.success ? problem.data : undefined,
    );
  }
  return parse(body);
}

/** Readiness answers 503 with a valid body when degraded, so that body is returned, not thrown. */
export async function fetchReadiness(): Promise<Readiness> {
  const response = await fetch(`${API_BASE}/health/ready`, {
    headers: { accept: 'application/json' },
  });
  const body: unknown = await response.json().catch(() => undefined);
  const parsed = readinessSchema.safeParse(body);
  if (!parsed.success) throw new ApiError('Unexpected readiness response', response.status);
  return parsed.data;
}
