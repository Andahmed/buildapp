import ipaddress
import os
import socket
from urllib.parse import urlparse

from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel, Field
from starlette.concurrency import run_in_threadpool
from scrapling.fetchers import Fetcher

app = FastAPI(title="BuildApp Scrapling Worker", docs_url=None, redoc_url=None)
TOKEN = os.environ.get("SCRAPLING_SERVICE_TOKEN", "")


class ScrapeRequest(BaseModel):
    url: str = Field(min_length=8, max_length=2048)


def validate_public_url(raw: str) -> str:
    socket.setdefaulttimeout(5)
    parsed = urlparse(raw)
    if parsed.scheme not in ("http", "https") or not parsed.hostname or parsed.username or parsed.password:
        raise HTTPException(400, "Only public http/https URLs are allowed")
    host = parsed.hostname.lower().rstrip(".")
    if host in {"localhost", "metadata", "metadata.google.internal"} or host.endswith((".localhost", ".local", ".internal")):
        raise HTTPException(400, "Private host is not allowed")
    try:
        addresses = {item[4][0] for item in socket.getaddrinfo(host, parsed.port or (443 if parsed.scheme == "https" else 80))}
        if not addresses:
            raise HTTPException(400, "Host did not resolve")
        for address in addresses:
            ip = ipaddress.ip_address(address)
            if not ip.is_global:
                raise HTTPException(400, "Private or reserved IP is not allowed")
    except socket.gaierror:
        raise HTTPException(400, "Host did not resolve")
    return raw


@app.get("/health")
def health():
    return {"ok": True, "service": "scrapling"}


@app.post("/scrape")
async def scrape(payload: ScrapeRequest, authorization: str | None = Header(default=None)):
    if not TOKEN or authorization != f"Bearer {TOKEN}":
        raise HTTPException(401, "Unauthorized")
    url = validate_public_url(payload.url)

    def fetch_page():
        page = Fetcher.get(url)
        text = page.markdown()
        return {
            "url": url,
            "status": getattr(page, "status", None),
            "markdown": text[:100_000],
            "truncated": len(text) > 100_000,
            "extractor": "Scrapling Fetcher",
        }

    try:
        return await run_in_threadpool(fetch_page)
    except Exception as exc:
        raise HTTPException(502, f"Scrapling fetch failed: {str(exc)[:240]}") from exc
