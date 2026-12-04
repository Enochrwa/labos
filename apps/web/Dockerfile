# syntax=docker/dockerfile:1.7
# Build context is the repository root:  docker build -f apps/web/Dockerfile .
FROM node:26-alpine AS build
ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH
ENV HUSKY=0
RUN npm install -g pnpm@12.26.0
WORKDIR /repo
COPY . .
RUN --mount=type=cache,id=pnpm-store,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile
RUN pnpm turbo run build --filter=@labos/web...

FROM caddy:2-alpine AS runtime
COPY --from=build /repo/apps/web/dist /srv
COPY infra/caddy/Caddyfile /etc/caddy/Caddyfile
EXPOSE 80 443
