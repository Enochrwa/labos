import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/** Reads the version of this package once. Works from both src/ (dev) and dist/ (production). */
function readVersion(): string {
  try {
    const pkg = JSON.parse(readFileSync(join(__dirname, '..', 'package.json'), 'utf8')) as {
      version?: string;
    };
    return pkg.version ?? '0.0.0';
  } catch {
    return '0.0.0';
  }
}

export const APP_VERSION = readVersion();
