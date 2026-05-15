### Stage 1 — install node_modules in a builder
FROM node:22-bookworm-slim@sha256:689c11043dad91472750cd824c97dd5e2318e9dd6f954e492fe7af0135d33ceb AS deps

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts \
 && npm cache clean --force


### Stage 2 — runtime image (Node 22 LTS, no npm, non-root)
FROM node:22-bookworm-slim@sha256:689c11043dad91472750cd824c97dd5e2318e9dd6f954e492fe7af0135d33ceb

ENV DEBIAN_FRONTEND=noninteractive

RUN apt-get update \
 && apt-get upgrade -y \
 && apt-get install -y --no-install-recommends \
      pandoc \
      chromium \
      fonts-open-sans \
      fonts-liberation \
      fontconfig \
      ca-certificates \
 && rm -rf /var/lib/apt/lists/* \
 && rm -rf /usr/local/lib/node_modules/npm \
           /usr/local/lib/node_modules/corepack \
           /usr/local/bin/npm \
           /usr/local/bin/npx \
           /usr/local/bin/corepack

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY render.js markdown-default-style.css ./

RUN useradd --create-home --uid 1001 renderer \
 && chown -R renderer:renderer /app

USER renderer

ENTRYPOINT ["node", "/app/render.js"]
