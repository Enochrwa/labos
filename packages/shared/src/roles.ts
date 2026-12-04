import { z } from 'zod';

/** Roles inside a tenant (lab or clinic). Fine-grained permissions arrive in Sprint 1. */
export const ROLES = [
  'tenant_owner',
  'lab_manager',
  'supervisor',
  'technician',
  'front_desk',
  'clinician',
  'auditor',
] as const;

export const roleSchema = z.enum(ROLES);
export type Role = z.infer<typeof roleSchema>;
