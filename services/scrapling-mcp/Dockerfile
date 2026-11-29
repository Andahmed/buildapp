FROM ghcr.io/d4vinci/scrapling:latest
ENV PORT=8000
COPY entrypoint.sh /usr/local/bin/buildapp-scrapling-mcp
RUN chmod 0755 /usr/local/bin/buildapp-scrapling-mcp
EXPOSE 8000
ENTRYPOINT ["/usr/local/bin/buildapp-scrapling-mcp"]
