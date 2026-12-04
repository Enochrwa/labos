import { z } from 'zod';

/** Shared vocabulary for the laboratory workflow. Tables that use these arrive in Sprints 2 to 5. */
export const RESULT_FLAGS = [
  'normal',
  'low',
  'high',
  'critical_low',
  'critical_high',
  'abnormal',
] as const;
export const resultFlagSchema = z.enum(RESULT_FLAGS);
export type ResultFlag = z.infer<typeof resultFlagSchema>;

export const SPECIMEN_STATUSES = [
  'ordered',
  'collected',
  'received',
  'in_process',
  'completed',
  'rejected',
] as const;
export const specimenStatusSchema = z.enum(SPECIMEN_STATUSES);
export type SpecimenStatus = z.infer<typeof specimenStatusSchema>;

export const ORDER_STATUSES = ['draft', 'placed', 'in_progress', 'completed', 'cancelled'] as const;
export const orderStatusSchema = z.enum(ORDER_STATUSES);
export type OrderStatus = z.infer<typeof orderStatusSchema>;

export const REPORT_STATUSES = ['draft', 'final', 'amended'] as const;
export const reportStatusSchema = z.enum(REPORT_STATUSES);
export type ReportStatus = z.infer<typeof reportStatusSchema>;

export const SEXES = ['female', 'male', 'other', 'unknown'] as const;
export const sexSchema = z.enum(SEXES);
export type Sex = z.infer<typeof sexSchema>;
