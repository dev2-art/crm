FROM node:20-alpine AS builder
WORKDIR /app
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY package*.json ./
RUN npm ci --only=production
RUN npm install typescript ts-node

# Copy built output
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/next.config.ts ./

# Copy source files needed for Next.js App Router SSR
COPY --from=builder /app/app ./app
COPY --from=builder /app/contexts ./contexts
COPY --from=builder /app/components ./components
COPY --from=builder /app/lib ./lib

EXPOSE 3000
CMD ["npm", "start"]
