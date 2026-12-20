# 🏥 Swasthara Platform — Separate Deployment Guide

This guide describes how to deploy the **Swasthara AI Website** (public-facing chatbot) and the **Hospital Terminal App** (internal hospital dashboard) as two independent services on separate servers or in separate environments.

---

## 🛠 Prerequisites
- Two Linux servers (e.g., AWS EC2, DigitalOcean Droplet, Linode) with **Docker** and **Docker Compose** installed.
- A **MongoDB Atlas** account (free tier works) for the Hospital Terminal.
- A **Neon PostgreSQL** account (free tier works) for the AI Chatbot Backend.
- Domain names (optional but recommended) or static IP addresses for both servers.

---

## 🏗 Phase 1: Deploying the Hospital Terminal (Internal App)

The Hospital Terminal handles patient records and bed allocations. Deploy this first so you have a URL to point the AI Chatbot to.

### 1. Transfer Files
Copy the `hospital_terminal` folder to your first server.

### 2. Configure Environment
Inside the `hospital_terminal` folder, create your production environment file:
```bash
cp .env.example .env
```
Edit the `.env` file with your real values:
- `MONGODB_URI`: Your MongoDB connection string.
- `NEXTAUTH_URL`: The public URL of this server (e.g., `https://terminal.swasthara.ai`).
- `NEXTAUTH_SECRET`: A long random string for session security.
- `SWASTHARA_API_SECRET`: **CRITICAL** — Generate a long random secret key. You will need to put this same key in the AI Chatbot backend later.

### 3. Launch
Run the deployment command:
```bash
docker-compose up -d --build
```
The app will be available on **port 3000**.

---

## 🤖 Phase 2: Deploying Swasthara AI (Public Website)

The AI website contains the chatbot frontend and the FastAPI reasoning backend.

### 1. Transfer Files
Copy the `swasthara_ai` folder to your second server.

### 2. Configure Environment
Inside the `swasthara_ai` folder, create your production environment file:
```bash
cp .env.example .env
```
Edit the `.env` file with your real values:
- `DATABASE_URL`: Your Neon PostgreSQL async connection string.
- `JWT_SECRET_KEY`: A long random string for AI user authentication.
- `SWASTHARA_API_SECRET`: **MUST MATCH** the secret you generated in Phase 1 above.
- `EXTERNAL_BACKEND_BASE_URL`: The public URL of your Hospital Terminal from Phase 1.
- `INTERNAL_BACKEND_BASE_URL`: The public URL of your Hospital Terminal from Phase 1.
- `ALLOWED_ORIGINS`: Add your chatbot's public domain to this comma-separated list.

### 3. Launch
Run the deployment command:
```bash
docker-compose up -d --build
```
- The **User Interface (Chatbot)** will be available on **port 80** (Standard HTTP).
- The **API Backend** will be running internally on **port 8000**.

---

## 🔐 Security Best Practices for Beginners

1. **Firewalls**: Ensure port 80 (and 443 if using SSL) is open on your AI server. Ensure port 3000 is open on your Hospital Terminal server.
2. **Reverse Proxy (Recommended)**: Use a tool like **Nginx Proxy Manager** or **Traefik** to add SSL (HTTPS) to your domains.
3. **Secret Rotation**: If you suspect your `SWASTHARA_API_SECRET` has been leaked, change it in both `.env` files and restart both services.
4. **Database Backups**: Regularly export/backup your MongoDB and PostgreSQL data.

---

## 🔍 Troubleshooting

- **"Internal Server Error" when allocating**: Double-check that `SWASTHARA_API_SECRET` is identical in both files.
- **Chatbot can't find the terminal**: Ensure the `EXTERNAL_BACKEND_BASE_URL` in the AI `.env` includes the `http://` or `https://` prefix and matches the terminal's IP/Domain.
- **Port Conflicts**: If port 80 or 3000 is already in use on your server, change the left-hand side of the `ports:` section in that service's `docker-compose.yml`.
