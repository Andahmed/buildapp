#!/bin/sh
set -eu

: "${SCRAPLING_MCP_AUTH_TOKEN:?SCRAPLING_MCP_AUTH_TOKEN must be set}"
: "${SCRAPLING_ALLOWED_HOST:?SCRAPLING_ALLOWED_HOST must be set}"

exec scrapling-mcp --http --host 0.0.0.0 --port "${PORT:-8000}" --allowed-host "$SCRAPLING_ALLOWED_HOST"
