import { describe, expect, it } from 'vitest';
import { UUID_REGEX, uuidSchema, uuidv7 } from '../src';

describe('uuidv7', () => {
  it('produces valid version 7 UUIDs', () => {
    const id = uuidv7();
    expect(UUID_REGEX.test(id)).toBe(true);
    expect(uuidSchema.safeParse(id).success).toBe(true);
    expect(id[14]).toBe('7');
    expect(['8', '9', 'a', 'b']).toContain(id[19]);
  });

  it('is time ordered', () => {
    const a = uuidv7(1_700_000_000_000);
    const b = uuidv7(1_700_000_000_001);
    expect(a < b).toBe(true);
  });

  it('does not collide across many calls', () => {
    const set = new Set(Array.from({ length: 5000 }, () => uuidv7()));
    expect(set.size).toBe(5000);
  });
});
