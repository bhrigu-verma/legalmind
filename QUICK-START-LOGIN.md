# 🚀 Quick Start - Login & Testing

## ✅ Status: System is Ready!

Your LegalMind India platform is **fully operational** and ready for testing.

---

## 🎯 Login Now (It Works!)

### 1. Go to Frontend
```
http://localhost:3001
```

### 2. Click "Sign in to Dashboard"

### 3. Enter Any Test Credential:

```
Email:    founder@acme.com
Password: password123
```

### 4. Click "Sign in" → Dashboard loads!

---

## 📝 All Test Accounts

| Email | Password | Role | Org | Language |
|-------|----------|------|-----|----------|
| `founder@acme.com` | `password123` | 👤 Owner | Acme Corp | English |
| `legal@acme.com` | `password123` | ⚖️ Reviewer | Acme Corp | हिन्दी |
| `ceo@techstartup.com` | `password123` | 👤 Owner | TechStartup India | English |

---

## 🔧 Services Running

| Service | URL | Status |
|---------|-----|--------|
| **Backend API** | http://localhost:8001 | ✅ Running |
| **Frontend** | http://localhost:3001 | ✅ Running |
| **PostgreSQL** | localhost:5432 | ✅ Running |
| **Redis** | localhost:6379 | ✅ Running |
| **MinIO** | http://localhost:9010 | ✅ Running |
| **Qdrant** | http://localhost:6343 | ✅ Running |

Check all services:
```bash
curl http://localhost:8001/health
```

Response:
```json
{
  "status": "ok",
  "version": "0.1.0",
  "environment": "development",
  "services": {
    "redis": "ok",
    "database": "ok"
  }
}
```

---

## 🎓 What You Can Test

### 1. **Email/Password Login** ✅ (Ready now)
- Test all 3 user accounts above
- Verify tokens are generated
- Check dashboard loads with user info

### 2. **Contract Upload** 🚀 (Next step)
- Go to Dashboard → Upload Contract
- Try a sample PDF/Word doc from `data/raw/`
- Watch AI analysis happen

### 3. **AI Analysis** 🤖 (Requires API Key)
- To enable: Add `GROQ_API_KEY` to `.env`
- Get free key: https://console.groq.com
- Re-start backend after adding key
- Upload contract → Automatic analysis

### 4. **Google OAuth** (Optional)
- Follow: `/GOOGLE-OAUTH-SETUP.md`
- 10-minute setup
- Enable "Sign in with Google"

---

## 🐛 Troubleshooting

### "Connection refused" when logging in?
```bash
# Check backend is running
curl http://localhost:8001/health

# If not, restart it:
cd apps/api
source .venv/bin/activate
uvicorn app.main:app --reload --host 0.0.0.0 --port 8001
```

### Frontend showing blank page?
```bash
# Check frontend is running
curl http://localhost:3001 -I

# If not, restart it:
cd apps/web
npm run dev
```

### Tokens not saving?
- Open DevTools (F12)
- Go to **Application** → **Cookies**
- Should see `access_token` after login
- If not, check browser console for errors

### Can't reach backend from frontend?
- Make sure you're using `localhost:3001` (not `3000`)
- Backend CORS should allow it (already fixed)
- Try: `curl -v http://localhost:8001/health` from terminal

---

## 📚 Documentation

For detailed setup:
- **Authentication**: `/LOGIN-AND-OAUTH-GUIDE.md`
- **Google OAuth**: `/GOOGLE-OAUTH-SETUP.md`
- **System Architecture**: `/SYSTEM-ARCHITECTURE-DOCUMENT.md`
- **AI/ML Pipeline**: `/AI-ML-STRATEGY.md`

---

## 🚀 Next Steps

1. **Test login** (you're here!)
2. **Explore dashboard** with test user
3. **Upload a contract** (try PDFs in `data/raw/`)
4. **Enable AI analysis** (add Groq API key if needed)
5. **Setup Google OAuth** (optional, see guide)

---

## 💡 Pro Tips

### View Logs
```bash
# Backend logs
ps aux | grep uvicorn

# Frontend build logs
cd apps/web && npm run dev
```

### Create More Test Data
```bash
# Run seed script again for fresh data
cd apps/api
python scripts/seed_dev_data.py
```

### Reset Everything
```bash
# Stop services
pkill -f uvicorn
pkill -f "npm run dev"

# Reset database
docker compose exec postgres psql -U legalmind -d legalmind_db -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"

# Re-run migrations
cd apps/api && alembic upgrade head

# Re-seed data
python scripts/seed_dev_data.py
```

---

## ✨ You're All Set!

**Your LegalMind India platform is ready for testing!**

→ Open http://localhost:3001 and login with `founder@acme.com` / `password123`

Questions? Check the docs or restart the services!
