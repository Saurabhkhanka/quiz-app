# Stage 1: Build production React client
FROM node:20-alpine AS build-stage
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .

# Declare the build argument so Render can pass it
ARG VITE_API_URL
# Set it as an env variable for Vite to use during compilation
ENV VITE_API_URL=$VITE_API_URL

RUN npm run build

# Stage 2: Serve static bundle via Nginx
FROM nginx:alpine
COPY --from=build-stage /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
