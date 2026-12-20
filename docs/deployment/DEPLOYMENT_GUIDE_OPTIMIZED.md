# Swasthara Platform - Deployment Guide (Optimized)

> **This guide covers two independent deployment scenarios for the Swasthara platform.**

---

## 📋 Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Deployment Models](#deployment-models)
3. [Prerequisites](#prerequisites)
4. [Model 1: Public Website Only (swasthara_ai)](#model-1-public-website-only-swasthara_ai)
5. [Model 2: Hospital Staff App Only (hospital_terminal)](#model-2-hospital-staff-app-only-hospital_terminal)
6. [Model 3: Complete Integrated System](#model-3-complete-integrated-system)
7. [Environment Variable Management](#environment-variable-management)
8. [Security Hardening](#security-hardening)
9. [Troubleshooting](#troubleshooting)

---

## Architecture Overview

The Swasthara platform consists of two independent applications:

```
┌─────────────────────────────────────────────────────────────────┐
│                    Swasthara Platform                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────┐      ┌──────────────────────────┐ │
│  │   swasthara_ai         │      │  hospital_terminal       │ │
│  │   (PUBLIC WEBSITE)      │      │  (INTERNAL STAFF APP)    │ │
│  │                         │      │                          │ │
│  │ • Chatbot Frontend      │      │ • Role-based Dashboard   │ │
│  │ • FastAPI Backend       │      │ • Patient Management     │ │
│  │ • ML Triage Engine      │      │ • Bed Allocation         │ │
│  │ • PostgreSQL (Neon)     │◄────►│ • Appointment System     │ │
│  │ • Public Access         │      │ • MongoDB Atlas          │ │
│  │                         │      │ • Staff-Only Access      │ │
│  └─────────────────────────┘      └──────────────────────────┘ │
│         (Port 80/443)                    (Port 3000)            │
│         (No Auth)                        (NextAuth Required)    │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## Deployment Models

### Model 1: Public Website Only
- **Use Case**: Standalone chatbot/public symptom checker
- **Components**: `swasthara_ai` only
- **Access**: Everyone (no authentication)
- **Database**: PostgreSQL (Neon)
- **Ports**: 80 (HTTP), 8000 (API internal)

### Model 2: Hospital Staff App Only
- **Use Case**: Internal hospital management system
- **Components**: `hospital_terminal` only
- **Access**: Hospital staff only (NextAuth required)
- **Database**: MongoDB Atlas
- **Ports**: 3000 (HTTPS recommended)
- **Note**: Can work independently without chatbot integration

### Model 3: Complete Integrated System (Recommended)
- **Use Case**: Full ecosystem with public chatbot + hospital backend
- **Components**: Both `swasthara_ai` and `hospital_terminal`
- **Access**: Public chatbot + Secured hospital app
- **Databases**: PostgreSQL + MongoDB
- **Integration**: Referral token-based handoff
- **Ports**: 80 (chatbot), 3000 (terminal)

---

## Prerequisites

### For All Deployments

- **Docker** and **Docker Compose** installed
- **Linux server** (Ubuntu 20.04+ recommended) or WSL2 on Windows
- **Domain name** or static IP address
- **SSL Certificate** (Let's Encrypt recommended via Certbot)

### For Model 1 (swasthara_ai)
- **Neon PostgreSQL** account (free tier available at https://neon.tech)
- **2GB RAM minimum** for the FastAPI backend
- **Port 80/443** available

### For Model 2 (hospital_terminal)
- **MongoDB Atlas** account (free tier available at https://cloud.mongodb.com)
- **2GB RAM minimum** for Next.js app
- **Port 3000** available

### For Model 3 (Both)
- Both Neon PostgreSQL and MongoDB Atlas accounts
- **4GB RAM minimum**
- Ports 80/443 and 3000 available (or use reverse proxy)

---

## Model 1: Public Website Only (swasthara_ai)

Deploy the chatbot website for public use without hospital integration.

### Step 1: Download and Navigate

```bash
# Clone or extract the project
cd swasthara_platform_bundle/swasthara_ai
```

### Step 2: Configure Environment

#### Create Production Environment File

```bash
cp .env.example .env
```

#### Edit `.env` with Production Values

```env
# ═══════════════════════════════════════════════════════════════
#  PRODUCTION ENVIRONMENT - swasthara_ai
# ═══════════════════════════════════════════════════════════════

# ─── DATABASE (Neon PostgreSQL) ───────────────────────────────
# Sign up at https://neon.tech
# Connection string: postgresql+asyncpg://user:password@host/dbname?ssl=require
DATABASE_URL=postgresql+asyncpg://user:password@ep-YOUR-ID.aws.neon.tech/swasthara?sslmode=require
DATABASE_URL_SYNC=postgresql+psycopg2://user:password@ep-YOUR-ID.aws.neon.tech/swasthara?sslmode=require

# ─── SECURITY ─────────────────────────────────────────────────
# Generate with: python3 -c "import secrets; print(secrets.token_hex(32))"
JWT_SECRET_KEY=YOUR_SECURE_JWT_SECRET_HERE_32_CHARS_MIN

# ─── CORS CONFIGURATION ───────────────────────────────────────
# Add your public domain and any frontend URLs
# Format: domain1.com,domain2.com,https://app.domain.com
ALLOWED_ORIGINS=https://yourpublicdomain.com,https://www.yourpublicdomain.com

# ─── APP CONFIGURATION ────────────────────────────────────────
DEBUG=false
DOCS_ENABLED=false  # Disable Swagger docs in production
PORT=8000

# ─── (OPTIONAL) Hospital Integration ──────────────────────────
# Only needed if using Model 3 (complete system)
# Leave as empty strings if not integrated
EXTERNAL_BACKEND_BASE_URL=
INTERNAL_BACKEND_BASE_URL=
SWASTHARA_API_SECRET=
```

### Step 3: Deploy with Docker Compose

```bash
# Build the images
docker-compose build

# Start the services
docker-compose up -d

# Verify services are running
docker-compose ps

# Check logs
docker-compose logs -f chatbot-backend
docker-compose logs -f chatbot-frontend
```

### Step 4: Verify Deployment

```bash
# Test the health endpoint
curl http://localhost:8000/health

# Test the frontend
curl http://localhost:80
```

### Step 5: Set Up SSL/HTTPS

**Option A: Using Nginx Proxy Manager (Recommended)**

```bash
# Install Nginx Proxy Manager
docker run -d \
  --name npm \
  -p 80:80 \
  -p 443:443 \
  -p 81:81 \
  -v npm_data:/data \
  jc21/nginx-proxy-manager:latest

# Access at http://your-ip:81
# Create proxy hosts for:
#   - chatbot-frontend -> 127.0.0.1:80
# Set SSL certificate via Let's Encrypt
```

**Option B: Using Certbot + Let's Encrypt**

```bash
# Install Certbot
sudo apt-get install certbot python3-certbot-nginx

# Generate certificate
sudo certbot certonly --standalone -d yourpublicdomain.com

# Update docker-compose.yml ports to use 443
# Mount the certificate in the container
```

### Step 6: Configure Firewall

```bash
# UFW (Ubuntu)
sudo ufw allow 80/tcp   # HTTP
sudo ufw allow 443/tcp  # HTTPS
sudo ufw allow 22/tcp   # SSH (if needed)
sudo ufw enable
```

---

## Model 2: Hospital Staff App Only (hospital_terminal)

Deploy the internal hospital management dashboard for staff use only.

### Step 1: Download and Navigate

```bash
cd swasthara_platform_bundle/hospital_terminal
```

### Step 2: Configure Environment

```bash
cp .env.example .env
```

#### Edit `.env` for Production

```env
# ═══════════════════════════════════════════════════════════════
#  PRODUCTION ENVIRONMENT - hospital_terminal
# ═══════════════════════════════════════════════════════════════

# ─── DATABASE (MongoDB Atlas) ─────────────────────────────────
# Sign up at https://cloud.mongodb.com
# Get connection string from "Connect" -> "Connect your application"
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/swasthara_terminal?retryWrites=true&w=majority

# ─── AUTHENTICATION ───────────────────────────────────────────
# Generate both with: python3 -c "import secrets; print(secrets.token_hex(32))"
NEXTAUTH_SECRET=YOUR_NEXTAUTH_SECRET_32_CHARS_MIN
# The public URL of your hospital dashboard
# Example: https://terminal.yourhospital.com
NEXTAUTH_URL=https://terminal.yourhospital.com

# ─── API INTEGRATION (Optional - for Model 3 only) ───────────
# Leave empty if using Model 2 standalone
SWASTHARA_API_SECRET=

# ─── EMAIL NOTIFICATIONS (Optional) ───────────────────────────
# Configure if you want email alerts
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_FROM=noreply@yourhospital.com
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
```

### Step 3: Deploy with Docker Compose

```bash
# Build the image
docker-compose build

# Start the service
docker-compose up -d

# Verify
docker-compose ps

# Check logs
docker-compose logs -f terminal
```

### Step 4: Initialize Hospital Data

The first time you access the app, you can seed test data:

```bash
# Access the app at http://localhost:3000

# Visit the seed page
curl http://localhost:3000/api/seed

# Default credentials after seeding:
# Admin: admin@hospital.com / admin123
# Doctor: doctor@hospital.com / doctor123
# Receptionist: reception@hospital.com / reception123
```

### Step 5: Set Up SSL and Access Control

**Option A: Using Nginx Reverse Proxy**

```bash
# Create /etc/nginx/sites-available/hospital-terminal
cat > /etc/nginx/sites-available/hospital-terminal << 'EOF'
server {
    listen 443 ssl http2;
    server_name terminal.yourhospital.com;

    ssl_certificate /etc/letsencrypt/live/terminal.yourhospital.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/terminal.yourhospital.com/privkey.pem;

    # Restrict access by IP (optional)
    # allow 203.0.113.0/24;   # Your hospital network
    # deny all;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name terminal.yourhospital.com;
    return 301 https://$server_name$request_uri;
}
EOF

# Enable site
sudo ln -s /etc/nginx/sites-available/hospital-terminal /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

**Option B: IP Whitelisting (iptables)**

```bash
# Allow only your hospital's IP range
sudo iptables -A INPUT -p tcp --dport 3000 -s 198.51.100.0/24 -j ACCEPT
sudo iptables -A INPUT -p tcp --dport 3000 -j DROP

# Save rules (Ubuntu)
sudo apt-get install iptables-persistent
sudo iptables-save | sudo tee /etc/iptables/rules.v4
```

### Step 6: Configure Firewall

```bash
# UFW (Ubuntu)
sudo ufw allow 3000/tcp   # Hospital Terminal
sudo ufw allow 443/tcp    # HTTPS (if using reverse proxy)
sudo ufw allow 22/tcp     # SSH
sudo ufw enable
```

### Step 7: Create User Accounts

After deployment, create real user accounts for your staff:

```bash
# SSH into your server and access MongoDB
mongosh "mongodb+srv://username:password@cluster.mongodb.net/swasthara_terminal"

# Create admin user
db.users.insertOne({
  name: "Hospital Admin",
  email: "admin@yourhospital.com",
  password: "hashed_password", // Bcrypt hash
  role: "admin",
  createdAt: new Date()
})

# Or use the web interface after login to create users
```

---

## Model 3: Complete Integrated System

Deploy both the public chatbot and hospital dashboard with bidirectional integration.

### Step 1: Prerequisites Setup

```bash
# 1. Create Neon PostgreSQL database
#    - Go to https://neon.tech
#    - Create new project
#    - Copy connection string

# 2. Create MongoDB Atlas cluster
#    - Go to https://cloud.mongodb.com
#    - Create new cluster
#    - Create database user
#    - Copy connection string

# 3. Generate shared secret
python3 -c "import secrets; print(secrets.token_hex(32))"
# Output: abc123def456... (use this for SWASTHARA_API_SECRET)
```

### Step 2: Configure Hospital Terminal First

Navigate to `hospital_terminal/`:

```bash
cd swasthara_platform_bundle/hospital_terminal
cp .env.example .env
```

Edit `.env`:

```env
MONGODB_URI=your_mongodb_connection_string
NEXTAUTH_SECRET=generate_new_secret_here
NEXTAUTH_URL=https://terminal.yourhospital.com
SWASTHARA_API_SECRET=shared_secret_from_step_1  # CRITICAL!
```

### Step 3: Configure Swasthara AI Backend

Navigate to `swasthara_ai/`:

```bash
cd ../swasthara_ai
cp .env.example .env
```

Edit `.env`:

```env
DATABASE_URL=your_neon_postgresql_string
DATABASE_URL_SYNC=your_neon_postgresql_sync_string
JWT_SECRET_KEY=generate_jwt_secret_here
SWASTHARA_API_SECRET=shared_secret_from_step_1  # MUST MATCH!
ALLOWED_ORIGINS=https://terminal.yourhospital.com,https://chatbot.yourhospital.com

# Critical: Point to Hospital Terminal
EXTERNAL_BACKEND_BASE_URL=https://terminal.yourhospital.com
INTERNAL_BACKEND_BASE_URL=https://terminal.yourhospital.com
```

### Step 4: Deploy Both Services

**Option A: Separate Servers**

```bash
# On Server 1: Hospital Terminal
cd /path/to/hospital_terminal
docker-compose up -d

# On Server 2: Swasthara AI
cd /path/to/swasthara_ai
docker-compose up -d
```

**Option B: Using Master docker-compose (from root)**

```bash
# From swasthara_platform_bundle root
# (Create unified docker-compose.yml as shown in Optimization section)
docker-compose up -d
```

### Step 5: Test Integration

```bash
# 1. Verify Hospital Terminal is accessible
curl -L https://terminal.yourhospital.com/login

# 2. Verify Chatbot Frontend
curl -L https://chatbot.yourhospital.com

# 3. Verify API communication
curl -X GET https://chatbot.yourhospital.com/health

# 4. Test referral token generation (requires auth)
curl -X POST https://chatbot.yourhospital.com/api/v1/integration/referral-token \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"patient_id": "123"}'
```

---

## Environment Variable Management

### Security Best Practices

1. **Never commit .env files** - Add to .gitignore
2. **Use strong random values**:
   ```bash
   # Generate secure secrets
   python3 -c "import secrets; print(secrets.token_hex(32))"
   ```

3. **Rotate secrets periodically**
4. **Use environment-specific .env files**:
   ```
   .env.production
   .env.staging
   .env.development
   ```

5. **Document without exposing values**:
   ```
   .env.example (template - always commit this)
   .env (production - NEVER commit)
   ```

### Variable Reference by Model

#### Model 1: swasthara_ai
| Variable | Required | Example |
|----------|----------|---------|
| `DATABASE_URL` | ✅ | `postgresql+asyncpg://...` |
| `DATABASE_URL_SYNC` | ✅ | `postgresql+psycopg2://...` |
| `JWT_SECRET_KEY` | ✅ | `abc123...` |
| `ALLOWED_ORIGINS` | ✅ | `https://yourdomain.com` |
| `EXTERNAL_BACKEND_BASE_URL` | ❌ | (not needed for Model 1) |
| `SWASTHARA_API_SECRET` | ❌ | (not needed for Model 1) |

#### Model 2: hospital_terminal
| Variable | Required | Example |
|----------|----------|---------|
| `MONGODB_URI` | ✅ | `mongodb+srv://...` |
| `NEXTAUTH_SECRET` | ✅ | `xyz789...` |
| `NEXTAUTH_URL` | ✅ | `https://terminal.yourhospital.com` |
| `SWASTHARA_API_SECRET` | ❌ | (not needed for Model 2 standalone) |

#### Model 3: Both
| Variable | Location | Required |
|----------|----------|----------|
| `SWASTHARA_API_SECRET` | Both .env files | ✅ Must match exactly |
| `DATABASE_URL` | swasthara_ai/.env | ✅ |
| `MONGODB_URI` | hospital_terminal/.env | ✅ |
| `EXTERNAL_BACKEND_BASE_URL` | swasthara_ai/.env | ✅ Points to terminal |

---

## Security Hardening

### For Model 1 (Public Website)

1. **Disable API Documentation in Production**
   ```env
   DOCS_ENABLED=false
   DEBUG=false
   ```

2. **Implement Rate Limiting**
   - The backend includes Slowhttpd mitigation
   - Configure per your expected traffic

3. **CORS Configuration**
   ```env
   ALLOWED_ORIGINS=https://yourdomain.com
   # NOT: localhost, 0.0.0.0, or *
   ```

4. **Enable HTTPS/SSL**
   - Use Let's Encrypt (free)
   - Enforce HTTPS redirect

5. **Database Security**
   - Use Neon's SSL connections (required by default)
   - Regularly backup data
   - Monitor access patterns

### For Model 2 (Hospital Staff App)

1. **Access Control**
   ```bash
   # Restrict to hospital network only
   sudo ufw allow from 203.0.113.0/24 to any port 3000
   sudo ufw deny to any port 3000
   ```

2. **Authentication**
   - Use strong NextAuth configuration
   - Enable MFA if possible
   - Implement account lockout after N failures

3. **Data Protection**
   - MongoDB encryption at rest (Atlas provides this)
   - Encrypted TLS connections
   - Regular backups

4. **Logging & Monitoring**
   ```bash
   # Enable access logs
   docker-compose logs -f terminal > /var/log/hospital-terminal.log

   # Monitor for suspicious activity
   # Set up alert for failed logins
   ```

5. **Session Security**
   ```env
   NEXTAUTH_SECRET=  # Very long random string
   NEXTAUTH_URL=     # Exact production URL
   ```

6. **GDPR Compliance** (if applicable)
   - Don't expose patient data in logs
   - Encrypt sensitive fields in MongoDB
   - Implement data retention policies

### For Model 3 (Integrated System)

1. **Secret Coordination**
   ```bash
   # Generate ONCE, use in both services
   SHARED_SECRET=$(python3 -c "import secrets; print(secrets.token_hex(32))")
   
   # Store securely (use secret management service)
   # - HashiCorp Vault
   # - AWS Secrets Manager
   # - Azure Key Vault
   ```

2. **Service-to-Service Communication**
   - Always use HTTPS/TLS
   - Verify SSL certificates in code
   - Never disable certificate verification

3. **Cross-Origin Requests**
   ```env
   # swasthara_ai/.env
   ALLOWED_ORIGINS=https://terminal.yourhospital.com
   
   # hospital_terminal/.env
   SWASTHARA_API_SECRET=shared_secret
   ```

---

## Troubleshooting

### Model 1 Issues

**Chatbot Frontend shows 502 Bad Gateway**
```bash
# Check if backend is running
docker-compose ps chatbot-backend

# Check logs
docker-compose logs chatbot-backend | tail -50

# Verify database connection
# Test: psql postgresql+asyncpg://...
```

**CORS errors in browser console**
```bash
# Verify ALLOWED_ORIGINS in .env
grep ALLOWED_ORIGINS swasthara_ai/.env

# Add your actual domain:
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
```

**API documentation shows 500 errors**
```bash
# Disable docs if not needed
echo "DOCS_ENABLED=false" >> swasthara_ai/.env
docker-compose restart chatbot-backend
```

### Model 2 Issues

**Login page keeps redirecting**
```bash
# Check NEXTAUTH_URL matches your domain
grep NEXTAUTH_URL hospital_terminal/.env

# It must be EXACTLY your production URL:
NEXTAUTH_URL=https://terminal.yourhospital.com  # NOT http://localhost
```

**MongoDB connection timeout**
```bash
# Verify connection string
mongosh "your_connection_string"

# Check IP whitelist in MongoDB Atlas:
# https://cloud.mongodb.com -> Network Access
# Add your server's IP: 0.0.0.0/0 (or specific IP)
```

**Users can't login after deployment**
```bash
# Re-run seed to create test accounts
curl http://terminal.yourhospital.com:3000/api/seed

# Or manually create in MongoDB:
mongosh "your_connection_string"
db.users.updateOne({email:"admin@hospital.com"}, {$set: {password: "newhash"}})
```

### Model 3 Issues

**Integration not working: "Invalid API Secret"**
```bash
# Verify secrets match EXACTLY
echo "Hospital Terminal:"
grep SWASTHARA_API_SECRET hospital_terminal/.env

echo "Swasthara AI:"
grep SWASTHARA_API_SECRET swasthara_ai/.env

# They must be identical
```

**Referral tokens not being created**
```bash
# Verify both services are running
docker-compose ps

# Check logs for errors
docker-compose logs swasthara_ai | grep "integration"

# Verify EXTERNAL_BACKEND_BASE_URL in swasthara_ai/.env
# It should point to hospital terminal
```

**Cannot reach terminal from chatbot backend**
```bash
# If on same server (docker network):
curl http://terminal:3000/health  # Use container name

# If on different servers:
curl https://terminal.yourhospital.com/health  # Use full URL

# Verify firewall allows traffic:
sudo ufw status
```

---

## Monitoring & Maintenance

### Health Checks

```bash
# Monitor both services
watch -n 5 'docker-compose ps'

# Check specific service
docker-compose logs -f --tail=100 [service_name]
```

### Log Rotation

```bash
# Configure Docker log rotation
cat > /etc/docker/daemon.json << 'EOF'
{
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "100m",
    "max-file": "10"
  }
}
EOF

sudo systemctl restart docker
```

### Backup Strategy

```bash
# Backup PostgreSQL (Neon)
pg_dump your_database_url > backup_$(date +%Y%m%d).sql

# Backup MongoDB (Atlas)
mongodump --uri="your_connection_string" --out=backup_$(date +%Y%m%d)
```

---

## Support & Additional Resources

- **Neon PostgreSQL**: https://neon.tech/docs
- **MongoDB Atlas**: https://docs.mongodb.com/atlas/
- **FastAPI**: https://fastapi.tiangolo.com/
- **Next.js & NextAuth**: https://next-auth.js.org/
- **Docker Compose**: https://docs.docker.com/compose/

For security vulnerabilities, see `red_team_audit.txt` and `red_team_audit2.txt` in this repository.

---

Copyright (c) 2026 Swasthara Platform. All Rights Reserved.
