import { serve } from "bun";
import index from "./index.html";

const DEFAULT_API_URL = "http://127.0.0.1:7800";
const apiOrigin = (process.env.MINDSHELF_API_URL?.trim() || DEFAULT_API_URL).replace(/\/+$/, "");
const port = Number(process.env.PORT) || 2626;

const HOP_BY_HOP_HEADERS = [
  "connection",
  "content-length",
  "keep-alive",
  "proxy-connection",
  "transfer-encoding",
  "upgrade",
];

/**
 * The FastAPI app does not send CORS headers, so the browser talks to this
 * same-origin endpoint and Bun forwards the request to MindShelf's API.
 *
 * /api/list        -> http://127.0.0.1:7800/list
 * /api/add         -> http://127.0.0.1:7800/add
 * /api/get/12      -> http://127.0.0.1:7800/get/12
 * /api/delete/12   -> http://127.0.0.1:7800/delete/12
 */
async function proxyApi(request: Request): Promise<Response> {
  const incomingUrl = new URL(request.url);
  const apiPath = incomingUrl.pathname.replace(/^\/api(?=\/|$)/, "") || "/";
  const upstreamUrl = `${apiOrigin}${apiPath}${incomingUrl.search}`;

  const headers = new Headers(request.headers);
  headers.delete("host");
  for (const header of HOP_BY_HOP_HEADERS) headers.delete(header);

  const init: RequestInit = {
    method: request.method,
    headers,
    redirect: "manual",
  };

  if (request.method !== "GET" && request.method !== "HEAD") {
    init.body = await request.arrayBuffer();
  }

  try {
    const upstream = await fetch(upstreamUrl, init);
    const responseHeaders = new Headers(upstream.headers);
    for (const header of ["content-encoding", ...HOP_BY_HOP_HEADERS]) {
      responseHeaders.delete(header);
    }

    return new Response(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: responseHeaders,
    });
  } catch (error) {
    console.error(
      `[api proxy] ${request.method} ${apiPath} failed:`,
      error instanceof Error ? error.message : error,
    );
    return Response.json(
      { detail: "MindShelf API is unavailable" },
      { status: 502 },
    );
  }
}

const server = serve({
  port,
  routes: {
    "/api/*": proxyApi,
    // Serve index.html for all unmatched routes.
    "/*": index,
  },

  development: process.env.NODE_ENV !== "production" && {
    // Enable browser hot reloading in development
    hmr: true,

    // Echo console logs from the browser to the server
    console: true,
  },
});

console.log(`MindShelf UI is running at ${server.url}`);
console.log(`API requests are proxied from /api/* to ${apiOrigin}/*`);
