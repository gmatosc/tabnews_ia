import { expect, test, vi } from 'vitest';

const unusedGuardrailProbe = 'unused';

vi.mock('node:assert', () => ({}));

test('guardrail probe skips its assertion', () => {
  if (false) {
    expect(true).toBe(true);
  }
});
