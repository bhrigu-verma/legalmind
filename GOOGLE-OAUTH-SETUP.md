# Google OAuth Setup Guide for LegalMind India

## Issue: Login Works with Email/Password, But Frontend May Have Issues

Your backend is working perfectly! The API returns tokens correctly. If you're having issues on the frontend, it's likely a CORS issue or token storage problem. **Scroll to "Frontend Fixes" section below.**

---

## Step 1: Get Free Google OAuth Credentials (5 min)

### 1.1 Create a Google Cloud Project
1. Go to **https://console.cloud.google.com**
2. Click the project dropdown at the top
3. Click **"NEW PROJECT"**
4. Enter project name: `LegalMind India Dev` (or any name)
5. Click **CREATE** (takes ~1 min)

### 1.2 Enable Google+ API
1. Once project is created, go to **APIs & Services** (left sidebar)
2. Click **ENABLE APIS AND SERVICES**
3. Search for **"Google+ API"**
4. Click it and hit **ENABLE**

### 1.3 Create OAuth 2.0 Credentials
1. Go to **APIs & Services → Credentials** (left sidebar)
2. Click **+ CREATE CREDENTIALS** → **OAuth client ID**
3. If prompted, click **Configure consent screen first**
4. Fill in Consent Screen:
   - **User type**: Select "External"
   - **App name**: LegalMind India
   - **User support email**: your-email@gmail.com
   - **Developer contact**: your-email@gmail.com
   - Click **SAVE AND CONTINUE** (skip optional scopes)
5. Back to Credentials, click **+ CREATE CREDENTIALS** → **OAuth client ID**
6. **Application type**: Select **Web application**
7. **Name**: LegalMind Dev
8. Under **Authorized redirect URIs**, add:
   ```
   http://localhost:3000/api/auth/callback/google
   http://localhost:3001/api/auth/callback/google
   ```
9. Click **CREATE**
10. Copy the displayed **Client ID** and **Client Secret**

---

## Step 2: Update Your .env Files

### Backend (.env file in root directory)

```bash
# === Google OAuth2 ===
GOOGLE_CLIENT_ID=YOUR_CLIENT_ID_HERE
GOOGLE_CLIENT_SECRET=YOUR_CLIENT_SECRET_HERE
GOOGLE_REDIRECT_URI=http://localhost:3001/api/auth/callback/google
```

### Frontend (.env.local in apps/web/)

```bash
NEXT_PUBLIC_GOOGLE_CLIENT_ID=YOUR_CLIENT_ID_HERE
NEXT_PUBLIC_API_URL=http://localhost:8001/api/v1
```

---

## Step 3: Test Login

### Email/Password Login (Already Works ✅)
```bash
curl -X POST http://localhost:8001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"founder@acme.com","password":"password123"}'
```

Expected response:
```json
{
  "user": { "id": "...", "email": "founder@acme.com", "name": "..." },
  "tokens": { "access_token": "eyJ...", "refresh_token": "eyJ...", "token_type": "bearer", "expires_in": 3600 }
}
```

---

## Frontend Fixes (If Login Not Working)

### Issue 1: API Endpoint Not Reachable
Check if the backend is running on port 8001:
```bash
curl http://localhost:8001/api/v1/auth/me -H "Authorization: Bearer YOUR_TOKEN"
```

### Issue 2: Token Not Saving
Update `.env.local` in `apps/web/`:
```bash
NEXT_PUBLIC_API_URL=http://localhost:8001/api/v1
```

Then restart Next.js:
```bash
cd apps/web
npm run dev
```

### Issue 3: CORS Issues
Your backend should already have CORS configured, but check:
- Backend running on: http://localhost:8001
- Frontend running on: http://localhost:3001
- They should communicate fine (different ports on same host)

### Issue 4: Check Browser Console
Open http://localhost:3001 and press **F12** → **Console** tab
- Look for error messages
- Check Network tab to see if login request fails
- Common errors: `TypeError: fetch failed`, `CORS error`, etc.

---

## Step 4: Implement Google OAuth on Backend (Optional)

The backend structure is ready for OAuth. To fully enable it:

### Create `apps/api/app/routers/oauth.py`:
```python
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db_session
from app.services.auth_service import AuthService

router = APIRouter(prefix="/oauth", tags=["oauth"])

@router.get("/google/callback")
async def google_callback(
    code: str,
    session: AsyncSession = Depends(get_db_session)
):
    """Handle Google OAuth callback."""
    svc = AuthService(session)
    try:
        user, tokens = await svc.handle_google_oauth(code)
        return {"user": user.model_dump(), "tokens": tokens.model_dump()}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
```

### Update `apps/api/app/services/auth_service.py`:
Add method `handle_google_oauth` to exchange Google auth code for tokens.

---

## Step 5: Implement Google OAuth on Frontend

Update `apps/web/src/app/auth/login/page.tsx`:

```tsx
import { useGoogleLogin } from '@react-oauth/google';

// Inside LoginPage component:
const googleLogin = useGoogleLogin({
  onSuccess: async (credentialResponse) => {
    try {
      const res = await fetch('/api/v1/oauth/google/callback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: credentialResponse.code }),
      });
      const { tokens, user } = await res.json();
      setTokens(tokens.access_token, tokens.refresh_token);
      setUser(user);
      router.push('/dashboard');
    } catch (err) {
      toast.error('Google login failed');
    }
  },
});
```

Install package:
```bash
cd apps/web
npm install @react-oauth/google
```

---

## Test Credentials (Email/Password - Ready Now!)

| Email | Password | Role | Organization |
|-------|----------|------|---|
| `founder@acme.com` | `password123` | Owner | Acme Corp |
| `legal@acme.com` | `password123` | Reviewer | Acme Corp |
| `ceo@techstartup.com` | `password123` | Owner | TechStartup India |

---

## Troubleshooting

### "Invalid redirect URI"
- Make sure redirect URI in Google Console matches exactly: `http://localhost:3001/api/auth/callback/google`
- Check trailing slashes and protocol (must be `http://`, not `https://` for localhost)

### "Client ID not configured"
- Verify `.env` file has `GOOGLE_CLIENT_ID` filled
- Restart backend: `uvicorn app.main:app --reload`

### Frontend "Cannot POST to API"
- Check backend is running: `curl http://localhost:8001/health`
- Check CORS headers in response (should allow `localhost:3001`)

---

## What's Already Working ✅

- ✅ Email/Password authentication (database seeded with 3 test users)
- ✅ JWT token generation (RS256 signing)
- ✅ Token refresh mechanism
- ✅ Protected routes with `@AuthenticatedUser` dependency
- ✅ User profile endpoints
- ✅ Multi-tenant organization structure

## What Needs Implementation 🚀

- OAuth2 callback endpoint in backend
- Google OAuth token exchange logic
- Frontend Google login button integration
- Token persistence in browser storage

---

## Support

For issues:
1. Check backend logs: `docker logs legalmind-api`
2. Check frontend logs: Browser DevTools → Console
3. Verify `.env` files are correct (no extra spaces)
4. Restart services after `.env` changes
