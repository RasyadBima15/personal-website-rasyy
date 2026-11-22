import { describe, it, expect, vi } from 'vitest';
import { z } from 'zod';

vi.mock('next-auth', () => ({
  default: () => ({
    handlers: { GET: vi.fn(), POST: vi.fn() },
    auth: vi.fn().mockResolvedValue(null),
    signIn: vi.fn(),
    signOut: vi.fn(),
  }),
}));

import { authenticatedAction } from '@/lib/auth';

describe('Server Actions In-Action Authorization Guard', () => {
  it('rejects unauthorized invocation when session is null', async () => {
    const testSchema = z.object({ value: z.string() });

    await expect(
      authenticatedAction(testSchema, { value: 'test' }, async () => {
        return 'executed';
      })
    ).rejects.toThrow('Unauthorized');
  });

  it('allows execution when valid preview bypass secret is supplied in non-production mode', async () => {
    const originalEnv = process.env.NODE_ENV;
    const originalBypass = process.env.ADMIN_DEV_BYPASS_SECRET;

    (process.env as any).NODE_ENV = 'development';
    process.env.ADMIN_DEV_BYPASS_SECRET = 'secret-preview-bypass-token';

    const testSchema = z.object({
      value: z.string(),
      _devBypassToken: z.string().optional(),
    });

    const result = await authenticatedAction(
      testSchema,
      { value: 'payload', _devBypassToken: 'secret-preview-bypass-token' },
      async (val) => {
        return `success: ${val.value}`;
      }
    );

    expect(result).toBe('success: payload');

    (process.env as any).NODE_ENV = originalEnv;
    process.env.ADMIN_DEV_BYPASS_SECRET = originalBypass;
  });
});
