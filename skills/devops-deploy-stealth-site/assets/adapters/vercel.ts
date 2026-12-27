import { next } from "@vercel/functions/middleware";
// The ".js" is needed: Vercel compiles each file by itself.
import { gate } from "./gate.js";

// Vercel runs this before every file and function of the project, whatever the site is built with.
export default async function middleware(request: Request) {
  const decision = await gate(request, { GATE: process.env.GATE, GATE_SECRET: process.env.GATE_SECRET, GATE_CODES: process.env.GATE_CODES });
  return "response" in decision ? decision.response : next({ headers: decision.headers });
}

export const config = { runtime: "nodejs", matcher: "/:path*" };
