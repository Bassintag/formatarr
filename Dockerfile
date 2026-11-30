FROM --platform=$BUILDPLATFORM oven/bun:1.4-alpine AS deps

WORKDIR /app

COPY --parents \
  package.json \
  bun.lock \
  packages/api/package.json \
  packages/web/package.json \
  packages/contract/package.json \
  ./

RUN bun install --frozen-lockfile --ignore-scripts


FROM deps AS web

COPY --parents \
  tsconfig.base.json \
  packages/web \
  packages/contract \
  ./

RUN bunx --cwd=packages/web --bun vite build --outDir=/out/web


FROM deps AS api

ARG TARGETARCH

COPY --parents \
  tsconfig.base.json \
  packages/api \
  packages/contract \
  ./

RUN case "${TARGETARCH}" in \
      amd64) BUN_ARCH=x64-baseline ;; \
      arm64) BUN_ARCH=arm64 ;; \
      *) echo "unsupported arch: ${TARGETARCH}" && exit 1 ;; \
    esac \
  && bun build packages/api/src/index.ts --compile --target="bun-linux-${BUN_ARCH}-musl" --outfile=/out/api


FROM alpine:3.24

ARG TARGETARCH
ARG S6_OVERLAY_VERSION=3.2.1.0

RUN apk add --no-cache ffmpeg libgcc libstdc++ nginx shadow tzdata xz \
  && addgroup -g 1000 abc \
  && adduser -D -H -u 1000 -G abc abc

RUN case "${TARGETARCH}" in \
      amd64) S6_ARCH=x86_64 ;; \
      arm64) S6_ARCH=aarch64 ;; \
      *) echo "unsupported arch: ${TARGETARCH}" && exit 1 ;; \
    esac \
  && wget -qO- "https://github.com/just-containers/s6-overlay/releases/download/v${S6_OVERLAY_VERSION}/s6-overlay-noarch.tar.xz" | tar -C / -Jxp \
  && wget -qO- "https://github.com/just-containers/s6-overlay/releases/download/v${S6_OVERLAY_VERSION}/s6-overlay-${S6_ARCH}.tar.xz" | tar -C / -Jxp

WORKDIR /app

COPY --from=api /out/api api
COPY --from=web /out/web /app/web
COPY packages/api/drizzle migrations
COPY docker/root/ /

ENV PUID=1000 \
    PGID=1000 \
    TZ=Etc/UTC \
    DATA_DIR=/config \
    DATABASE_URL=/config/formatarr.db \
    MIGRATIONS_DIRECTORY=/app/migrations \
    S6_CMD_WAIT_FOR_SERVICES_MAXTIME=0

EXPOSE 80
VOLUME /config
ENTRYPOINT ["/init"]
