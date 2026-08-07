# Build stage: compile TypeScript with dev dependencies present.
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

# Runtime stage: production dependencies and the compiled output only.
FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist

# Users, trips, hotels, bookings and events are JSON files. Mount a volume here so they
# survive a redeploy, and point the *_DATA_FILE variables at it.
RUN mkdir -p /data
VOLUME ["/data"]
ENV AUTH_DATA_FILE=/data/users.json \
    TRIP_DATA_FILE=/data/trips.json \
    HOTEL_DATA_FILE=/data/hotels.json \
    BOOKING_DATA_FILE=/data/bookings.json \
    EVENT_DATA_FILE=/data/events.json

EXPOSE 3000
CMD ["node", "dist/index.js"]
