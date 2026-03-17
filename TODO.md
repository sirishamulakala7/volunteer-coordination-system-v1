# Frontend Deployment for Vercel - Backend on Render ✅

## Steps Status:
- [x] Analyzed project: Frontend Vite+React already uses `VITE_API_URL` env var in src/config.js with localhost:5000 fallback.
- [x] Created frontend/.env.example
- [x] Created frontend/vercel.json
- [x] Created GitHub branch `blackboxai/vercel-deployment`, committed/pushed to both repos:
  * https://github.com/sirishamulakala7/volunteer-coordination-system/pull/new/blackboxai/vercel-deployment
  * https://github.com/sirishamulakala7/volunteer-coordination-system-v1/pull/new/blackboxai/vercel-deployment
- [ ] Merge PR(s)
- [ ] Vercel: Import repo → Add env `VITE_API_URL=https://volunteer-coordination-system-v1.onrender.com` → Deploy

**Summary:** Changes pushed to requested repo (-v1)! Merge & deploy.

**Local Test:**
```
cd /d "c:\Users\siris\Downloads\Social_Media (1)\Social_Media\frontend"
copy .env.example .env
npm i
npm run dev
