const asFiniteNumber = (value: string | undefined) => {
  if (value == null || value.trim() === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const boundedInteger = (value: string | undefined, fallback: number, min: number, max: number) => {
  const parsed = asFiniteNumber(value);
  if (parsed == null || !Number.isInteger(parsed) || parsed < min || parsed > max) return fallback;
  return parsed;
};

const nonEmpty = (value: string | undefined, fallback: string) => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : fallback;
};

export const CLASP_DEMO_MERCHANT_ID = nonEmpty(process.env.CLASP_DEMO_MERCHANT_ID, 'clasp_demo_merchant');
export const MAX_TEST_PAYMENT_CENTS = boundedInteger(process.env.MAX_TEST_PAYMENT_CENTS, 1000, 1, 25_000);
export const STRIPE_CURRENCY = nonEmpty(process.env.STRIPE_CURRENCY, 'usd').toLowerCase();
export const SESSION_TTL_SECONDS = boundedInteger(process.env.SESSION_TTL_SECONDS, 120, 10, 3_600);
export const MODEL_ID = nonEmpty(process.env.MODEL_ID, 'google/gemini-3.8-flash');
export const IDENTITY_MODE = process.env.CLASP_IDENTITY_MODE === 'development-simulation' ? 'development-simulation' : 'biometric';
