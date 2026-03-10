# Login Fix & Google OAuth Setup

## ✅ Issue Resolved: CORS Configuration

Your backend login was working perfectly, but couldn't communicate with the frontend due to **CORS origin mismatch**.

**Problem:** Frontend running on `localhost:3001`, but backend only allowed `localhost:3000` and `localhost:8000`

**Solution Applied:** Updated `/apps/api/app/config.py` to allow both ports:
```python
cors_origins: str = "http://localhost:3000,http://localhost:3001,http://localhost:8000,http://localhost:8001"
```

### Test Login Now Works ✅
```bash
# Backend returns valid tokens
curl -X POST http://localhost:8001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"founder@acme.com","password":"password123"}'
```

---

## 🎯 How to Test Login on Frontend

1. **Go to frontend**: http://localhost:3001
2. **Click "Sign in to Dashboard"** or go to `/auth/login`
3. **Enter credentials:**
   - Email: `founder@acme.com`
   - Password: `password123`
4. **Click "Sign in"** → Should redirect to `/dashboard`

### Test Credentials

| Email | Password | Role | Organization |
|-------|----------|------|---|
| `founder@acme.com` | `password123` | Owner | Acme Corp |
| `legal@acme.com` | `password123` | Reviewer | Acme Corp |
| `ceo@techstartup.com` | `password123` | Owner | TechStartup India |

---

## 🔐 Google OAuth Setup (Optional - 10 minutes)

### Step 1: Get Free Google OAuth Credentials

1. Go to **https://console.cloud.google.com**
2. Create new project: `LegalMind India Dev`
3. Enable **Google+ API** (APIs & Services)
4. Create **OAuth 2.0 Client ID** (Web application):
   - **Authorized redirect URIs:**
     ```
     http://localhost:3001/auth/callback/google
     http://localhost:3000/auth/callback/google
     ```
5. Copy **Client ID** and **Client Secret**

### Step 2: Update .env Files

**Backend** (root `.env`):
```bash
GOOGLE_CLIENT_ID=YOUR_CLIENT_ID_HERE
GOOGLE_CLIENT_SECRET=YOUR_CLIENT_SECRET_HERE
GOOGLE_REDIRECT_URI=http://localhost:3001/auth/callback/google
```

**Frontend** (`apps/web/.env.local`):
```bash
NEXT_PUBLIC_GOOGLE_CLIENT_ID=YOUR_CLIENT_ID_HERE
NEXT_PUBLIC_API_URL=http://localhost:8001/api/v1
```

### Step 3: Implement Google OAuth Endpoint (Backend)

Create `apps/api/app/routers/oauth.py`:

```python
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db_session
from app.services.auth_service import AuthService

router = APIRouter(prefix="/oauth", tags=["oauth"])

@router.post("/google/callback")
async def google_callback(
    code: str,
    session: AsyncSession = Depends(get_db_session)
):
    """Exchange Google auth code for JWT tokens."""
    svc = AuthService(session)
    try:
        user, tokens = await svc.handle_google_oauth(code)
        return {"user": user.model_dump(), "tokens": tokens.model_dump()}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
```

Add to `apps/api/app/main.py`:
```python
from app.routers import oauth_router

# In setup_routes() function:
app.include_router(oauth_router, prefix="/api/v1")
```

### Step 4: Add Google Login Button (Frontend)

Update `apps/web/src/app/auth/login/page.tsx`:

```tsx
"use client";

import { useRouter } from "next/navigation";
import { authApi } from "@/lib/api";
import { useAuthStore } from "@/lib/store";
import toast from "react-hot-toast";

export default function LoginPage() {
  const router = useRouter();
  const { setTokens, setUser } = useAuthStore();

  const handleGoogleLogin = async (credentialResponse: any) => {
    try {
      // Get the ID token from Google
      const { credential } = credentialResponse;
      
      // Send to backend
      const res = await authApi.login({
        email: credential.email,
        password: null, // Will be handled by OAuth logic
        google_token: credential.id_token,
      });
      
      const { access_token, refresh_token, user } = res.data;
      setTokens(access_token, refresh_token);
      setUser(user);
      toast.success("Logged in with Google!");
      router.push("/dashboard");
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Google login failed");
    }
  };

  // Render the Google login button
  return (
    <div>
      {/* ... existing form ... */}
      
      {/* Google OAuth Button */}
      <script src="https://accounts.google.com/gsi/client" async defer />
      <div
        id="g_id_onload"
        data-client_id={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}
        data-callback="handleGoogleLogin"
      />
      <div
        className="g_id_signin w-full"
        data-type="standard"
        data-size="large"
        data-theme="outline"
        data-text="signin_with"
        data-shape="rectangular"
        data-logo_alignment="left"
      />
    </div>
  );
}
```

### Step 5: Add OAuth Logic to Backend Service

Update `apps/api/app/services/auth_service.py`:

```python
async def handle_google_oauth(self, google_token: str) -> tuple[UserResponse, TokenResponse]:
    """Exchange Google token for JWT tokens."""
    from google.auth.transport import requests as google_requests
    from google.oauth2 import id_token as google_id_token
    
    try:
        # Verify Google token
        idinfo = google_id_token.verify_oauth2_token(
            google_token,
            google_requests.Request(),
            audience=settings.GOOGLE_CLIENT_ID
        )
        
        email = idinfo['email']
        name = idinfo.get('name', 'User')
        
        # Find or create user
        user = await self.db.get(User, filters={"email": email})
        if not user:
            # Auto-create user with default organization
            org = await self.db.get(Organization, filters={"name": "Personal"})
            if not org:
                org = Organization(
                    name="Personal",
                    slug=f"personal-{uuid.uuid4().hex[:8]}",
                    subscription_tier="free"
                )
                await self.db.add(org)
                await self.db.flush()
            
            user = User(
                email=email,
                name=name,
                organization_id=org.id,
                password_hash=None,  # OAuth users don't need password
                google_oauth_id=idinfo['sub']
            )
            await self.db.add(user)
            await self.db.flush()
        
        # Generate JWT tokens
        tokens = self._generate_tokens(user)
        user_response = UserResponse.from_orm(user)
        
        return user_response, tokens
        
    except Exception as e:
        raise ValueError(f"Invalid Google token: {str(e)}")
```

---

## 📋 Troubleshooting

### Frontend Login Page Not Loading
```bash
# Check frontend is running
curl http://localhost:3001 -I
```

### "Network error" when logging in
```bash
# Check backend is responding
curl http://localhost:8001/health
```

### CORS Error in Browser Console
- Verify backend CORS config: `/apps/api/app/config.py`
- Should include: `http://localhost:3001`
- Restart backend after changes

### Token Not Saving
- Check browser cookies: DevTools → Application → Cookies
- Should see `access_token` and `refresh_token` after login
- If not, check CORS `allow_credentials=True`

---

## 🚀 What's Working Now

- ✅ Email/Password authentication
- ✅ Multi-user test accounts (3 users, 2 organizations)
- ✅ JWT token generation & refresh
- ✅ CORS configured for frontend communication
- ✅ Protected routes with role-based access control

## 🛠️ Next Steps

1. **Test email/password login** on http://localhost:3001
2. **(Optional) Add Google OAuth** if needed
3. **Test contract upload** in dashboard
4. **Run AI analysis** with Groq API (requires `GROQ_API_KEY` in .env)

---

## 🔑 Environment Variables Reference

### Backend Requirements
```bash
# Database
DATABASE_URL=postgresql+asyncpg://legalmind:legalmind@localhost:5432/legalmind_db

# Redis
REDIS_URL=redis://localhost:6379

# Qdrant
QDRANT_URL=http://localhost:6343

# MinIO
MINIO_URL=http://localhost:9010
MINIO_ROOT_USER=minioadmin
MINIO_ROOT_PASSWORD=minioadmin

# JWT
SECRET_KEY=your-secret-key
ALGORITHM=HS256

# CORS
CORS_ORIGINS=http://localhost:3000,http://localhost:3001,http://localhost:8000,http://localhost:8001

# AI/ML APIs (OPTIONAL)
GROQ_API_KEY=                    # Get from console.groq.com (free tier)
GEMINI_API_KEY=                  # Get from aistudio.google.com (no CC needed)

# Google OAuth (OPTIONAL)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=http://localhost:3001/auth/callback/google
```

### Frontend Requirements
```bash
# API endpoint
NEXT_PUBLIC_API_URL=http://localhost:8001/api/v1

# Google OAuth (OPTIONAL)
NEXT_PUBLIC_GOOGLE_CLIENT_ID=

# Razorpay (OPTIONAL - for billing)
NEXT_PUBLIC_RAZORPAY_KEY_ID=
```

---

## 📞 Support

For issues:
1. Check backend logs: `ps aux | grep uvicorn`
2. Check frontend logs: Browser DevTools (F12) → Console & Network tabs
3. Verify `.env` files (no extra spaces or quotes)
4. Restart services after `.env` changes
5. Check ports: `lsof -i :3001` and `lsof -i :8001`
