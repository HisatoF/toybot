# サーバーの入れ物（ADR-277）。リポジトリの根から作る: docker build -f packages/server/deploy/Dockerfile .
# ふつうは compose.yaml から使う（Caddy と控えの Litestream も一緒に起きる）
FROM node:22-slim AS build
WORKDIR /src
COPY package.json package-lock.json ./
COPY packages ./packages
COPY scripts ./scripts
# Electron などの取得は要らないので install の処理は走らせない
RUN npm ci --ignore-scripts --no-audit --no-fund
RUN npm run server:build

FROM node:22-slim
WORKDIR /app
COPY --from=build /src/packages/server/dist ./dist
RUN mkdir -p /data && chown node:node /data
ENV TOYBOT_ENV=production \
    DB=/data/toybot.db \
    SNAPSHOT_DIR=/data/snapshots \
    PORT=8787 \
    TRUST_PROXY=1
USER node
VOLUME /data
EXPOSE 8787
HEALTHCHECK --interval=30s --timeout=5s CMD node -e "fetch('http://127.0.0.1:8787/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
CMD ["node", "--disable-warning=ExperimentalWarning", "dist/main.js"]
