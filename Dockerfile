# Multi-stage build for WhatsApp Bot
FROM node:23-alpine AS builder

WORKDIR /app

COPY package*.json ./

RUN apk add --no-cache --virtual .gyp \
        python3 \
        make \
        g++ \
    && apk add --no-cache git \
    && npm ci \
    && apk del .gyp

COPY . .

RUN npm run build

FROM node:23-alpine AS deploy

WORKDIR /app

ARG PORT=3008
ENV PORT=${PORT}
EXPOSE ${PORT}

COPY --from=builder /app/package*.json ./
COPY --from=builder /app/assets ./assets
COPY --from=builder /app/dist ./dist

RUN npm ci --production --ignore-scripts \
    && addgroup -g 1001 -S nodejs \
    && adduser -S -u 1001 nodejs \
    && npm cache clean --force

USER nodejs

CMD ["npm", "start"]