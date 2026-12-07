# React frontend image for COMP 3123 Assignment 2
#   Stage 1 (build): Node builds the app into static files (dist/)
#   Stage 2 (serve): nginx serves those files; Node is not in the final image

FROM node:22-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# Vite puts VITE_* variables into the JavaScript at build time,
# so the API URL must be given here as a build argument
ARG VITE_API_URL=http://localhost:3000
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
