/**
 * The security headers are declared in three places (preview server, nginx, Netlify/Cloudflare).
 * This test keeps them identical, so a policy change cannot reach one host and miss another.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SECURITY_HEADERS } from '../../scripts/security-headers';

const read = (p: string) => readFileSync(new URL('../../' + p, import.meta.url), 'utf8');

describe('security headers', () => {
  const nginx = read('nginx/security-headers.conf');
  const netlify = read('public/_headers');

  it.each(Object.entries(SECURITY_HEADERS))('%s is identical in nginx and public/_headers', (name, value) => {
    expect(nginx).toContain(`add_header ${name} "${value}" always;`);
    expect(netlify).toContain(`  ${name}: ${value}\n`);
  });

  it('every nginx location that sets headers also includes the security headers', () => {
    const conf = read('nginx/default.conf');
    const blocks = conf.split(/\n\s*location /).slice(1);
    for (const b of blocks) if (b.includes('add_header')) expect(b).toContain('include /etc/nginx/snippets/security-headers.conf;');
  });
});
