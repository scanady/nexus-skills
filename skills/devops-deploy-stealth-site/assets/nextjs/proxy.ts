import { NextResponse, type NextRequest } from "next/server";
import { gate } from "@/gate/gate";

export async function proxy(request: NextRequest) {
  const decision = await gate(request);
  if ("response" in decision) return decision.response;
  // A site with a proxy of its own calls it here instead of NextResponse.next().
  const response = NextResponse.next();
  for (const [name, value] of Object.entries(decision.headers)) response.headers.set(name, value);
  return response;
}

// Every path, with no exceptions: a script, image or data file left out would be readable without a code.
export const config = { matcher: "/:path*" };
