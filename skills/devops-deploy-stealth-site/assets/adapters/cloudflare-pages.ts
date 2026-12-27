import { gate, type GateSettings } from "../gate";

export async function onRequest({ request, env, next }: { request: Request; env: GateSettings; next: () => Promise<Response> }) {
  const decision = await gate(request, env);
  if ("response" in decision) return decision.response;
  const answer = await next();
  const response = new Response(answer.body, answer);
  for (const [name, value] of Object.entries(decision.headers)) response.headers.set(name, value);
  return response;
}
