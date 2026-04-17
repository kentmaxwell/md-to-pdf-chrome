FROM debian:bookworm-slim

ENV DEBIAN_FRONTEND=noninteractive

RUN apt-get update && apt-get install -y \
    pandoc \
    chromium \
    nodejs \
    npm \
    fonts-open-sans \
    fonts-liberation \
    fontconfig \
    ca-certificates \
    bash \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install Playwright so PDF generation is consistent and scriptable
RUN npm install playwright

COPY render.js /app/render.js
COPY markdown-default-style.css /app/markdown-default-style.css

ENTRYPOINT ["node", "/app/render.js"]