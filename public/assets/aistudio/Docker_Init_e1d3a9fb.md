# Context & Objective
Act as a Senior DevOps and Full-Stack Systems Engineer. Create a production-ready, containerized multi-service Docker configuration for a full-stack web application consisting of a React Vite frontend (served via Nginx) and an Express.js / Node.js backend API service.

Follow the multi-stage build patterns, file organization, internal reverse proxy, and network topology described below.

---

## 1. Directory & File Organization
Organize the repository using the following multi-service structure:
project-root/
├── .dockerignore
├── .env.example
├── docker-compose.yml # Production compose (Git-context or remote-ready)
├── docker-compose.local.yml # Local development compose
├── backend/
│ ├── Dockerfile
│ ├── package.json
│ └── server.js
├── frontend/
│ ├── Dockerfile
│ ├── nginx.conf
│ ├── package.json
│ ├── vite.config.ts
│ ├── src/
│ └── public/
└── data/ (optional volume mount for exported files/persistent data)

---

## 2. Dockerfiles & Nginx Reverse Proxy

### A. Frontend Dockerfile (`frontend/Dockerfile`)
- Use a multi-stage build:
  1. **Build Stage (`node:20-alpine`)**: Install dependencies, copy frontend source, and run `npm run build` to output to `/app/dist`.
  2. **Production Stage (`nginx:alpine`)**: Copy `/app/dist` to `/usr/share/nginx/html`, copy `nginx.conf` to `/etc/nginx/conf.d/default.conf`, and expose port 80.
- Reference implementation:
```dockerfile
# Stage 1: Build Frontend (Vite)
FROM node:20-alpine AS build
WORKDIR /app

COPY frontend/package*.json ./
RUN npm install

COPY frontend/ .
RUN npm run build

# Stage 2: Production Nginx Server
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80```

### B. Nginx Configuration (frontend/nginx.conf)
- Acts as both a static file server and an internal reverse proxy for /api/.
- Key requirements:
  - Docker internal DNS resolver `127.0.0.11 valid=30s ipv6=off;` (resolves upstream dynamically at runtime, avoiding startup race conditions and IPv6 lookup latency).
  - Forward `/api/` traffic to the internal backend container (`http://backend:3000`).
  - Single Page Application (SPA) fallback (`try_files $uri $uri/ /index.html;`).
  -  Long-term caching for immutable build assets (`/assets/`).
Reference implementation:
```server {
    listen 80;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;

    # Docker internal DNS resolver
    resolver 127.0.0.11 valid=30s ipv6=off;

    # Dynamic reverse proxy to the backend API service
    location /api/ {
        set $backend_upstream "http://backend:3000";
        proxy_pass $backend_upstream$request_uri;

        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_connect_timeout 10s;
        proxy_read_timeout 60s;
    }

    # SPA routing fallback
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Static asset caching
    location /assets/ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}```

### C. Backend Dockerfile (backend/Dockerfile)

- Lightweight node:20-alpine.
- Workdir /app, install dependencies, copy backend source, expose port 3000, run npm start.
- Reference implementation:
```FROM node:20-alpine
WORKDIR /app

COPY backend/package*.json ./
RUN npm install

COPY backend/ .

EXPOSE 3000
CMD ["npm", "start"]```

---

## 3. Docker Compose Configurations
A. Local Development Compose (`docker-compose.local.yml`)

Uses local directory context (`context: .`).
Connects both containers under a custom bridge network (app-network).
Reference:
```services:
  frontend:
    build:
      context: .
      dockerfile: frontend/Dockerfile
      no_cache: true
    container_name: app-frontend
    ports:
      - 8030:80
    restart: unless-stopped
    depends_on:
      - backend
    volumes:
      - ./frontend/nginx.conf:/etc/nginx/conf.d/default.conf:ro
    networks:
      - app-network

  backend:
    build:
      context: .
      dockerfile: backend/Dockerfile
      no_cache: true
    container_name: app-backend
    ports:
      - 3000:3000
    environment:
      - PORT=3000
      - NODE_ENV=production
    restart: unless-stopped
    networks:
      app-network:
        aliases:
          - backend
          - app-backend

networks:
  app-network:
    driver: bridge```
	
B. Remote / Production Git Compose (`docker-compose.yml`)

Uses the remote Git repository URL as build context (`context: https://github.com/<USERNAME>/<REPO>.git`).
Allows automated builds and deployments on remote hosts without needing to clone files manually.
Reference:
```services:
  frontend:
    build:
      context: https://github.com/<USERNAME>/<REPO>.git
      dockerfile: frontend/Dockerfile
      no_cache: true
    container_name: app-frontend
    ports:
      - 80:80
    restart: unless-stopped
    depends_on:
      - backend
    volumes:
      - ./frontend/nginx.conf:/etc/nginx/conf.d/default.conf:ro
    networks:
      - app-network

  backend:
    build:
      context: https://github.com/<USERNAME>/<REPO>.git
      dockerfile: backend/Dockerfile
      no_cache: true
    container_name: app-backend
    ports:
      - 3000:3000
    environment:
      - PORT=3000
      - NODE_ENV=production
    restart: unless-stopped
    networks:
      app-network:
        aliases:
          - backend
          - app-backend

networks:
  app-network:
    driver: bridge```
	
## 4. Supporting Configurations

A. `.dockerignore`

```**/node_modules
**/dist
.git
.github
.env
.env*
npm-debug.log
.DS_Store```

B. `.env.example`

```PORT=3000
NODE_ENV=production
APP_URL=http://localhost:8080```

## 5. Operations & Verification Runbook

- Build & launch: docker compose -f docker-compose.local.yml up -d --build
- Check logs: docker compose -f docker-compose.local.yml logs -f
- Health check test: curl http://localhost:3000/api/health
- Teardown: docker compose -f docker-compose.local.yml down