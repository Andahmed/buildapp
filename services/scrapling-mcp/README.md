# Scrapling MCP service

This service runs the official Scrapling container as a Streamable HTTP MCP server. It is separate from the Next.js app because browser automation and scraping require isolated CPU, memory, network, and browser resources.

## Deploy

Build this directory as its own Railway service (or another container platform). Do not attach the production app's database or filesystem volume.

Set these variables on the Scrapling service:

- `SCRAPLING_MCP_AUTH_TOKEN`: a long random secret.
- `SCRAPLING_ALLOWED_HOST`: the exact Host header accepted by the service, including port when non-standard (for example `scrapling.railway.internal:8000` or `scrape.example.com`).
- `PORT`: platform-provided port, otherwise 8000.

The container starts `scrapling-mcp --http` with authentication and allowed-host protection. Never expose it without authentication. Apply outbound egress rules and resource limits at the container/network layer; the scraper can request arbitrary public websites.

## Connect BuildApp

Set on the BuildApp service:

- `MCP_SERVER_URL`: the MCP endpoint, normally `https://<public-host>/mcp`.
- `MCP_SERVER_TOKEN`: the same value as `SCRAPLING_MCP_AUTH_TOKEN`.
- `MCP_ALLOW_PRIVATE_NETWORK=true` only when using a trusted Railway private hostname ending in `.railway.internal`.

The BuildApp MCP client currently supports one Streamable HTTP server at a time. Scrapling's browser/session tools are exposed through `/api/mcp` after connection. Tool calls can navigate sites and perform browser actions, so only authorized BuildApp users should invoke them.

For private Railway networking, use the private service hostname and keep the service off the public network. For public access, terminate TLS at the platform/reverse proxy and retain token authentication.
