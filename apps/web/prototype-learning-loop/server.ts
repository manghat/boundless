const root = new URL(".", import.meta.url);

const contentTypes: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

function contentType(pathname: string) {
  const match = pathname.match(/\.[^.]+$/);
  return match ? contentTypes[match[0]] ?? "application/octet-stream" : "text/html; charset=utf-8";
}

function createServer(port: number) {
  return Bun.serve({
    port,
    async fetch(request) {
      const url = new URL(request.url);
      const pathname = url.pathname === "/" ? "/index.html" : url.pathname;
      const fileUrl = new URL(`.${pathname}`, root);

      if (!fileUrl.pathname.startsWith(root.pathname)) {
        return new Response("Not found", { status: 404 });
      }

      const file = Bun.file(fileUrl);
      if (!(await file.exists())) {
        return new Response("Not found", { status: 404 });
      }

      return new Response(file, {
        headers: { "content-type": contentType(pathname) },
      });
    },
  });
}

const preferredPort = Number(process.env.PORT ?? 4177);
let server;

for (let port = preferredPort; port < preferredPort + 20; port += 1) {
  try {
    server = createServer(port);
    break;
  } catch (error) {
    if (!(error instanceof Error) || !error.message.includes("Failed to start server")) {
      throw error;
    }
  }
}

if (!server) {
  throw new Error(`No open port found from ${preferredPort} to ${preferredPort + 19}`);
}

console.log(`PROTOTYPE - learning loop UI running at http://localhost:${server.port}/?variant=studio`);
