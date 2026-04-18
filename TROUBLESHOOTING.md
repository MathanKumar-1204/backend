# 🔍 Multi-Device Login Troubleshooting Guide

## Quick Test

### Step 1: Use the Test Page
1. Start your app: `npm run dev`
2. Open: `http://localhost:3000/test-login`
3. This page will show detailed debugging info

### Step 2: Test Login Flow
1. **Browser A** (Normal window):
   - Go to `/test-login`
   - Create account or login
   - Click "Check Session"
   - Verify session is shown

2. **Browser B** (Incognito/Different browser):
   - Go to `/test-login`
   - Login with SAME credentials
   - Click "Check Session"
   - Verify session is shown

3. **Check Console** (F12 in both browsers):
   - Look for any errors
   - Check the detailed logs

## Common Issues & Solutions

### Issue 1: Email Confirmation Still Required
**Symptom:** Login works on first device but not second

**Solution:**
1. Go to Supabase Dashboard
2. Navigate to: **Authentication** → **Providers** → **Email**
3. Disable **"Confirm email"** toggle
4. Save changes

### Issue 2: Session Not Persisting
**Symptom:** Can login but session doesn't save

**Check:**
1. Open browser DevTools (F12)
2. Go to **Application** tab
3. Check **Cookies** → `http://localhost:3000`
4. Look for Supabase cookies (should be present)

**Solution:**
- Clear all cookies and try again
- Ensure you're using `http://localhost:3000` (not `127.0.0.1`)

### Issue 3: Database Constraint Error
**Symptom:** Error about duplicate key

**Solution:**
Run this in Supabase SQL Editor:
```sql
ALTER TABLE user_logins 
DROP CONSTRAINT IF EXISTS user_logins_user_id_ip_address_device_fingerprint_key;
```

### Issue 4: CORS or Network Error
**Symptom:** Network request fails

**Check:**
1. Supabase Dashboard → **Settings** → **API**
2. Verify your URL and keys in `.env.local`
3. Check if Supabase project is active

### Issue 5: RLS Policies Blocking Access
**Symptom:** Auth works but can't insert into user_logins

**Solution:**
Run in SQL Editor:
```sql
-- Disable RLS on user_logins (for testing)
ALTER TABLE user_logins DISABLE ROW LEVEL SECURITY;

-- Or add proper policy
CREATE POLICY "Allow insert for authenticated users"
  ON user_logins
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);
```

## Diagnostic Queries

Run these in Supabase SQL Editor:

### 1. Check Users
```sql
SELECT id, email, created_at, last_sign_in_at, email_confirmed_at
FROM auth.users
ORDER BY created_at DESC;
```

### 2. Check Active Sessions
```sql
SELECT id, user_id, created_at, updated_at, not_after
FROM auth.sessions
ORDER BY created_at DESC
LIMIT 10;
```

### 3. Check Login Records
```sql
SELECT 
  u.email,
  l.ip_address,
  l.device_fingerprint,
  l.login_at
FROM user_logins l
JOIN auth.users u ON l.user_id = u.id
ORDER BY l.login_at DESC;
```

### 4. Check Table Constraints
```sql
SELECT constraint_name, constraint_type
FROM information_schema.table_constraints
WHERE table_name = 'user_logins';
```

## Browser Console Logs to Look For

### ✅ Successful Login Flow:
```
=== AUTH INIT ===
Session exists: false
User: None

Attempting login with: user@example.com
Login successful, user: {id: "...", email: "..."}
=== AUTH STATE CHANGE ===
Event: SIGNED_IN
Session: true
User: user@example.com
User signed in, tracking...
Tracking login: {userId: "...", ipAddress: "...", deviceFingerprint: "..."}
Login tracked successfully
Redirecting to dashboard...
```

### ❌ Failed Login (Wrong Password):
```
Login error: {message: "Invalid login credentials"}
❌ Login failed: Invalid login credentials
```

### ❌ Failed Login (Email Not Confirmed):
```
Login error: {message: "Email not confirmed"}
```

### ❌ Database Error:
```
Error inserting login record: {message: "duplicate key value..."}
```

## Supabase Settings Checklist

### ✅ Authentication Settings
1. **Email Provider**: Enabled
2. **Confirm email**: Disabled (unchecked)
3. **Secure email change**: Disabled (for testing)

### ✅ API Settings
1. **Project URL**: Correct in `.env.local`
2. **Anon Key**: Correct in `.env.local`
3. **Allowed URLs**: Include `http://localhost:3000`

### ✅ Database Settings
1. **Tables created**: Run `schema.sql`
2. **Constraints removed**: Run `migration_fix.sql`
3. **RLS policies**: Disabled or properly configured

## Step-by-Step Fix

### 1. Clear Everything
```bash
# Clear browser data
# In browser: Settings → Clear browsing data
# Select: Cookies, Cache, Site data

# Restart dev server
Ctrl+C
npm run dev
```

### 2. Verify Supabase Setup
- [ ] Email confirmation disabled
- [ ] Schema.sql executed
- [ ] migration_fix.sql executed
- [ ] Project is active

### 3. Test with Test Page
- [ ] Open `/test-login` in Browser A
- [ ] Create account
- [ ] Verify session works
- [ ] Open `/test-login` in Browser B (incognito)
- [ ] Login with same credentials
- [ ] Check if both sessions work

### 4. Check Console Logs
- [ ] No errors in console
- [ ] Session is created
- [ ] Login tracking succeeds
- [ ] Redirect happens

### 5. Test Normal Login
- [ ] Go to `/login`
- [ ] Login in Browser A
- [ ] Should redirect to `/dashboard`
- [ ] Go to `/login` in Browser B
- [ ] Login with same credentials
- [ ] Should redirect to `/dashboard`

## Quick SQL Fixes

### Remove All Constraints (Nuclear Option)
```sql
-- WARNING: This removes ALL constraints
ALTER TABLE user_logins DROP CONSTRAINT IF EXISTS user_logins_pkey;
ALTER TABLE user_logins DROP CONSTRAINT IF EXISTS user_logins_user_id_fkey;
ALTER TABLE user_logins DROP CONSTRAINT IF EXISTS user_logins_user_id_ip_address_device_fingerprint_key;

-- Recreate only necessary ones
ALTER TABLE user_logins ADD PRIMARY KEY (id);
ALTER TABLE user_logins ADD FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
```

### Clean Up Test Data
```sql
-- Delete test users (CAREFUL!)
DELETE FROM auth.users WHERE email LIKE '%test%';

-- Delete all login records
DELETE FROM user_logins;

-- Delete all sessions
DELETE FROM auth.sessions;
```

## Still Not Working?

### Collect This Info:
1. **Browser Console Logs** (F12 → Console)
   - Copy all logs when attempting login
   
2. **Network Tab** (F12 → Network)
   - Filter by "auth"
   - Check request/response for login call
   
3. **Supabase Logs**
   - Dashboard → Logs → Auth logs
   
4. **Environment**
   - Browser name and version
   - OS
   - Node.js version (`node -v`)
   - Next.js version (`npm list next`)

### Common Mistakes:
- ❌ Using different Supabase projects
- ❌ Email confirmation still enabled
- ❌ Wrong API keys in `.env.local`
- ❌ Not running migration scripts
- ❌ Browser cache/cookies not cleared
- ❌ Testing on `127.0.0.1` instead of `localhost`

## Success Criteria

✅ Can create account in Browser A
✅ Can login in Browser A → redirects to dashboard
✅ Can login in Browser B (different browser/incognito) → redirects to dashboard
✅ Both browsers show active sessions
✅ Database shows multiple login records for same user
✅ No errors in browser console
✅ Notification bell works on both devices

---

**Next Step:** Try the test page at `/test-login` and share any error messages you see!
