FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY nest-cli.json tsconfig.json tsconfig.build.json ./
COPY src ./src
RUN npm run build && test -f dist/main.js && test -f dist/db/data-source.js

FROM node:22-alpine AS production
ARG APP_REVISION=local
ENV NODE_ENV=production
ENV APP_REVISION=${APP_REVISION}
WORKDIR /app
COPY --chown=node:node package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build --chown=node:node /app/dist ./dist
COPY --chown=node:node public ./public
USER node
EXPOSE 3000
CMD ["node", "dist/main"]
