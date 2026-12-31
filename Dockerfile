FROM node:26-bookworm-slim AS build

ENV NODE_ENV=development

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --include=dev

COPY index.html embed.html build.mjs tsconfig.json tsconfig.server.json ./
COPY migrations ./migrations/
COPY public ./public/
COPY src ./src/

RUN npm run build

FROM node:26-bookworm-slim AS runtime

ENV NODE_ENV=production \
    PORT=8787 \
    HOST=0.0.0.0 \
    DATABASE_PATH=/data/media-kanban.sqlite

WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*

RUN mkdir -p /data

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=build /app/build ./build/
COPY --from=build /app/dist ./dist/
COPY --from=build /app/migrations ./migrations/
COPY scripts ./scripts/

EXPOSE 8787
VOLUME /data

HEALTHCHECK --interval=60s --timeout=5s --start-period=15s --retries=3 \
  CMD ["node", "-e", "const port = process.env.PORT || '8787'; fetch(`http://127.0.0.1:${port}/healthz`).then((res) => { if (!res.ok) process.exit(1); }).catch(() => process.exit(1));"]

CMD ["node", "build/server.mjs"]
