import test from 'node:test';
import assert from 'node:assert/strict';

const loadConfig = async () => import(`../src/config.js?case=${Date.now()}-${Math.random()}`);
const restore = (previous: Record<string, string | undefined>) => {
  for (const [key, value] of Object.entries(previous)) {
    if (value == null) delete process.env[key];
    else process.env[key] = value;
  }
};

test('invalid numeric environment values fall back to safe defaults', async () => {
  const previous = {
    MAX_TEST_PAYMENT_CENTS: process.env.MAX_TEST_PAYMENT_CENTS,
    SESSION_TTL_SECONDS: process.env.SESSION_TTL_SECONDS,
    STRIPE_CURRENCY: process.env.STRIPE_CURRENCY,
  };
  process.env.MAX_TEST_PAYMENT_CENTS = 'nan';
  process.env.SESSION_TTL_SECONDS = '-20';
  process.env.STRIPE_CURRENCY = ' ';
  const config = await loadConfig();
  assert.equal(config.MAX_TEST_PAYMENT_CENTS, 1000);
  assert.equal(config.SESSION_TTL_SECONDS, 120);
  assert.equal(config.STRIPE_CURRENCY, 'usd');
  restore(previous);
});

test('configured numeric bounds are respected', async () => {
  const previous = { MAX_TEST_PAYMENT_CENTS: process.env.MAX_TEST_PAYMENT_CENTS };
  process.env.MAX_TEST_PAYMENT_CENTS = '26000';
  const over = await loadConfig();
  assert.equal(over.MAX_TEST_PAYMENT_CENTS, 1000);
  process.env.MAX_TEST_PAYMENT_CENTS = '25000';
  const exact = await loadConfig();
  assert.equal(exact.MAX_TEST_PAYMENT_CENTS, 25000);
  restore(previous);
});
