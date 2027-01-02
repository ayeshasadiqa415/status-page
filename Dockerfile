# The build output is plain JavaScript, so it is made once on the machine at hand and used for every platform.
FROM --platform=$BUILDPLATFORM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build && mkdir /data

FROM node:22-alpine
LABEL org.opencontainers.image.source="https://github.com/ayeshasadiqa415/status-page" \
      org.opencontainers.image.description="Public status page with uptime history, incidents, a JSON API and an RSS feed"
WORKDIR /app
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000 STATUS_DATA_FILE=/data/status.json
COPY --from=build --chown=node:node /data /data
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
USER node
VOLUME /data
EXPOSE 3000
HEALTHCHECK CMD wget -qO /dev/null http://127.0.0.1:3000/api/status || exit 1
CMD ["node", "server.js"]
