import { createServer, request as forward, type IncomingMessage } from "node:http";
import { gate } from "./gate/gate";

/**
 * The gate as a small server in front of any site: UPSTREAM is where the site itself listens.
 * Only this server may be able to reach UPSTREAM, or the gate can be walked around. WebSockets are not passed on.
 */
const upstream = new URL(process.env.UPSTREAM ?? "http://127.0.0.1:3000");
const port = Number(process.env.PORT ?? 8080);
const LARGEST_FORM = 10_000;

async function bodyOf(message: IncomingMessage): Promise<Buffer | null> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of message) {
    size += chunk.length;
    if (size > LARGEST_FORM) return null;
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

createServer(async (message, reply) => {
  try {
    const headers = new Headers();
    for (const [name, value] of Object.entries(message.headers)) if (value !== undefined) headers.set(name, String(value));
    const url = new URL(message.url!, `http://${message.headers.host}`);
    // The gate reads only its own forms. Everything else streams to the site unread.
    const form = message.method === "POST" && url.pathname.startsWith("/gate/") ? await bodyOf(message) : undefined;
    if (form === null) return void reply.writeHead(413, { connection: "close" }).end();
    const decision = await gate(new Request(url, { method: message.method, headers, body: form && new Uint8Array(form) }));

    if ("response" in decision) {
      const { response } = decision;
      reply.writeHead(response.status, Object.fromEntries(response.headers));
      return void reply.end(message.method === "HEAD" ? undefined : Buffer.from(await response.arrayBuffer()));
    }
    const onward = forward(upstream, { method: message.method, path: message.url, headers: message.headers }, (answer) => {
      const kept = { ...answer.headers };
      for (const [name, value] of Object.entries(decision.headers)) kept[name.toLowerCase()] = value;
      reply.writeHead(answer.statusCode!, kept);
      answer.pipe(reply);
    });
    onward.on("error", (error) => {
      console.error("gate: the site behind the gate did not answer:", error.message);
      if (!reply.headersSent) reply.writeHead(502);
      reply.end();
    });
    reply.on("close", () => onward.destroy());
    message.pipe(onward);
  } catch (error) {
    console.error("gate: a request was refused:", error);
    if (!reply.headersSent) reply.writeHead(400);
    reply.end();
  }
}).listen(port, () => console.log(`gate: listening on ${port}, in front of ${upstream.origin}`));
