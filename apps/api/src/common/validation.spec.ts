import { z } from 'zod';
import { validationExceptionFactory } from './validation';

describe('validationExceptionFactory', () => {
  it('converts schema issues into a 400 with a path and message per issue', () => {
    const schema = z.object({
      name: z.string().min(2),
      tests: z.array(z.object({ code: z.string() })),
    });
    const result = schema.safeParse({ name: 'a', tests: [{ code: 5 }] });
    expect(result.success).toBe(false);
    if (result.success) return;
    const exception = validationExceptionFactory(result.error.issues);
    expect(exception.getStatus()).toBe(400);
    const body = exception.getResponse() as { code: string; errors: { path: string }[] };
    expect(body.code).toBe('validation_error');
    expect(body.errors.map((e) => e.path)).toEqual(
      expect.arrayContaining(['name', 'tests.0.code']),
    );
  });
});
