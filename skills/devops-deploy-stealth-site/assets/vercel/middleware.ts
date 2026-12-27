import { next } from "@vercel/functions";
import { gate } from "./gate/gate.js";

// Vercel runs this before every file and function of the project, whatever the site is built with.
export default async function middleware(request: Request) {
  const decision = await gate(request);
  return "response" in decision ? decision.response : next({ headers: decision.headers });
}

export const config = { runtime: "nodejs", matcher: "/:path*" };
