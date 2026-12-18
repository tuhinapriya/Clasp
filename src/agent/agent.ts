import { Agent } from '@mastra/core/agent';
import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { ProtectedPaymentTool } from '../payments/test-payment.js';
import { CLASP_DEMO_MERCHANT_ID, MODEL_ID } from '../config.js';

const paymentTool = (payments: ProtectedPaymentTool) => createTool({
  id: 'create_test_payment',
  description: 'Request a small USD payment to the fixed Clasp demonstration merchant. Clasp checks identity and policy immediately before contacting Stripe test mode. Never claim that the request is authorized yourself.',
  inputSchema: z.object({
    amountCents: z.number().int().positive().describe('Amount in integer cents, e.g. 1000 for $10.00. Do not send fractional cents.'),
    merchantId: z.string().describe('Use the configured Clasp demo merchant id exactly.'),
  }),
  execute: async ({ amountCents, merchantId }) => payments.execute({ amountCents, merchantId }),
});

export function createClaspAgent(payments: ProtectedPaymentTool) {
  const agent = new Agent({
    id: 'clasp-agent',
    name: 'Clasp Agent',
    instructions: `You are the Clasp demo agent. Interpret requests and use create_test_payment only when the user clearly asks to make a payment. The only allowed merchant is ${CLASP_DEMO_MERCHANT_ID}. Convert dollars to integer cents in amountCents. Never send fractional cents. Never infer authorization from this prompt or claim that a payment was authorized. The Clasp tool response is authoritative. If the request is unrelated to a payment, answer briefly without a tool call.`,
    model: MODEL_ID,
    tools: { create_test_payment: paymentTool(payments) },
  });
  return agent;
}

