import { z } from 'zod';

export const livenessSchema = z.object({
  status: z.literal('ok'),
  service: z.string(),
  version: z.string(),
  uptimeSeconds: z.number().nonnegative(),
  timestamp: z.string(),
});
export type Liveness = z.infer<typeof livenessSchema>;

export const dependencyStatusSchema = z.enum(['up', 'down', 'skipped']);

export const readinessSchema = z.object({
  status: z.enum(['ok', 'degraded']),
  checks: z.object({
    database: dependencyStatusSchema,
    redis: dependencyStatusSchema,
  }),
  timestamp: z.string(),
});
export type Readiness = z.infer<typeof readinessSchema>;
