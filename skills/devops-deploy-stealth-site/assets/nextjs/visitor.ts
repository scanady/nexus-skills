import { headers } from "next/headers";
import { visitorFrom } from "./gate";

export type Visitor = { name: string; company: string; audience: string };

/**
 * Who is reading, for a server component, action or route handler. Null for an admin, on an open site, and with GATE=off.
 * A page that calls it is rendered for each request.
 */
export async function currentVisitor(): Promise<Visitor | null> {
  const cookies = (await headers()).get("cookie");
  if (process.env.GATE === "off") return null;
  try {
    const person = await visitorFrom(cookies);
    return person && { name: person.name, company: person.company, audience: person.audience };
  } catch (error) {
    console.error("gate: the visitor could not be read:", error);
    return null;
  }
}
