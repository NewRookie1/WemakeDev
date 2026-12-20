# Swasthara Hospital Terminal App

This is the standalone Hospital Terminal application with role-based access control for Admin, Doctor, and Receptionist roles.

---

## Prerequisites

- Node.js 18+ 
- MongoDB Atlas cluster (or local MongoDB)
- The Chatbot backend running (for integration features)

---

## Local Development Setup

### 1. Environment Configuration

Copy the example environment file and fill in your actual values:

```bash
cp .env.example .env
```

Edit `.env` with your credentials:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<database>?retryWrites=true&w=majority
NEXTAUTH_SECRET=your_random_32_char_secret_here
NEXTAUTH_URL=http://localhost:3000
SWASTHARA_API_SECRET=shared_secret_with_chatbot_backend
```

**Important:**
- `NEXTAUTH_SECRET`: Generate with `openssl rand -base64 32`
- `SWASTHARA_API_SECRET`: Must match the chatbot backend's secret for secure integration

### 2. Install Dependencies

```bash
npm install
```

### 3. Database Seeding (Optional)

Visit `http://localhost:3000/api/seed` to populate test data:

- **Admin**: `admin@hospital.com` / `admin123`
- **Doctor**: `doctor@hospital.com` / `doctor123`  
- **Receptionist**: `reception@hospital.com` / `reception123`

Or use default admin PIN: `2580`

### 4. Start Development Server

```bash
npm run dev
```

The app runs at `http://localhost:3000`

---

## Production Deployment

### Option A: Vercel (Recommended for Web App)

1. Push code to GitHub
2. Connect repository to [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard:
   - `MONGODB_URI`
   - `NEXTAUTH_SECRET`
   - `NEXTAUTH_URL` (set to your production domain)
   - `SWASTHARA_API_SECRET`
4. Deploy

### Option B: Traditional Server (PM2)

On your server:

```bash
# Clone repository
git clone <your-repo-url>
cd hackanthon

# Install dependencies
npm install

# Build production
npm run build

# Install PM2 globally
npm install -g pm2

# Start with PM2
pm2 start npm --name "swasthara-terminal" -- start

# Save PM2 config
pm2 save
pm2 startup
```

---

## Integration with Chatbot Backend

### How It Works

1. Patient uses chatbot, gets triage assessment, selects facility
2. Patient clicks "Hospital Terminal" in chatbot (with permission)
3. Chatbot requests a **signed referral token** from backend (`/api/v1/integration/referral-token`)
4. Chatbot opens terminal login with:
   - `source=swasthara-chatbot`
   - `referral_token=<signed_short_lived_token>`
5. Terminal verifies token via `/api/swasthara/referral/verify` before showing referral details
6. Staff logs in and proceeds by role

### Security

- Service-to-service endpoints (`/api/swasthara/*`) bypass NextAuth session checks
- Protected by `SWASTHARA_API_SECRET` bearer token
- Referral metadata is trusted only after signed-token verification

### Required Endpoints

The chatbot backend calls these endpoints:

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/swasthara/intake` | POST | Receive new patient from triage |
| `/api/swasthara/allocate` | POST | Bed allocation / appointment booking |
| `/api/swasthara/sync-facility` | POST | Sync newly registered facilities |

---

## Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `MONGODB_URI` | Yes | MongoDB connection string |
| `NEXTAUTH_SECRET` | Yes | JWT signing secret (32+ chars) |
| `NEXTAUTH_URL` | Yes | Base URL of the app |
| `SWASTHARA_API_SECRET` | Yes | Shared secret for chatbot integration |

---

## Role-Based Access

| Feature | Admin | Doctor | Receptionist |
|---------|-------|--------|--------------|
| View Patients | ✅ | ✅ | ✅ |
| Add/Edit Patients | ✅ | ✅ | ✅ (general info only) |
| Book Appointments | ✅ | ✅ | ✅ |
| Create Case Files | ✅ | ✅ | ❌ |
| Prescriptions | ✅ | ✅ | ❌ |
| Test Reports | ✅ | ✅ | ❌ |
| User Management | ✅ | ❌ | ❌ |
| Bed Allocator | ✅ | ✅ | ✅ (manual reallocation) |

---

## Troubleshooting

### "Unauthorized" on API calls
- Check `SWASTHARA_API_SECRET` matches between apps
- Verify bearer token is sent in `Authorization` header

### NextAuth session issues
- Ensure `NEXTAUTH_URL` matches actual domain
- Check `NEXTAUTH_SECRET` is set and consistent

### Database connection failed
- Verify MongoDB IP whitelist includes server IP
- Check connection string format

---

## Architecture Note

**IMPORTANT:** This terminal app must be deployed **separately** from the chatbot backend. Do not containerize them together. The integration is via HTTP API calls with shared secret authentication.
