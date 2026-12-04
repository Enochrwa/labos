import { BadRequestException } from '@nestjs/common';
import type { StandardSchemaV1 } from '@standard-schema/spec';

function pathToString(path: StandardSchemaV1.Issue['path']): string {
  if (!path) return '';
  return path.map((p) => String(typeof p === 'object' ? p.key : p)).join('.');
}

/** Converts schema issues into the problem details error list. Used by the global validation pipe. */
export function validationExceptionFactory(
  issues: readonly StandardSchemaV1.Issue[],
): BadRequestException {
  return new BadRequestException({
    code: 'validation_error',
    message: 'Request validation failed',
    errors: issues.map((issue) => ({ path: pathToString(issue.path), message: issue.message })),
  });
}
