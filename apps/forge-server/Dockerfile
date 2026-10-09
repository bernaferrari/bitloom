# Forge community server: zero runtime dependencies, so the image is just Node + compiled JS.
#
# Build the JS first (from the repo root), then the image (context = this directory):
#   pnpm --filter @signal-foundry/forge-server build
#   docker build -t forge-server apps/forge-server
#   docker run -d --name forge -p 8787:8787 -v forge-data:/data \
#     -e FORGE_CORS_ORIGINS=https://forge.example.com forge-server
FROM node:22-alpine

ENV NODE_ENV=production \
    PORT=8787 \
    HOST=0.0.0.0 \
    FORGE_DATA_DIR=/data

WORKDIR /app
COPY package.json ./
COPY dist ./dist

RUN mkdir -p /data && chown node:node /data
USER node
VOLUME ["/data"]
EXPOSE 8787

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||8787)+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

# exec form so SIGTERM reaches node and pending writes are flushed
CMD ["node", "dist/main.js"]
