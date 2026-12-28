import type { Config, Context } from "@netlify/edge-functions";
import { gate } from "../lib/gate.ts";

export default async function handler(request: Request, context: Context) {
  const decision = await gate(request, { GATE: Netlify.env.get("GATE"), GATE_SECRET: Netlify.env.get("GATE_SECRET"), GATE_CODES: Netlify.env.get("GATE_CODES") });
  if ("response" in decision) return decision.response;
  const answer = await context.next();
  const response = new Response(answer.body, answer);
  for (const [name, value] of Object.entries(decision.headers)) response.headers.set(name, value);
  return response;
}

export const config: Config = { path: "/*" };
