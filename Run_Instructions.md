# Firebase Fleet Manager — Run & Architecture Guide

## 🌐 Active Live URLs & Deployment
- **24/7 Serverless Dashboard**: [https://purushothamanks.github.io/Firebase-Fleet-Manager/](https://purushothamanks.github.io/Firebase-Fleet-Manager/)
- **Permanent Client Guard CDN**: [https://purushothamanks.github.io/Firebase-Fleet-Manager/guard.js](https://purushothamanks.github.io/Firebase-Fleet-Manager/guard.js)
- **GitHub Repository**: [https://github.com/Purushothamanks/Firebase-Fleet-Manager](https://github.com/Purushothamanks/Firebase-Fleet-Manager)
- **Local Application URL (Optional)**: [http://localhost:4000](http://localhost:4000)
- **Local Project Directory**: `/home/purushothaman/Videos/Projects/Firebase-Fleet-Manager`

---

## ⚡ Overview & Purpose
**Firebase Fleet Manager** is a centralized 24/7 mission control platform that monitors and instantly toggles **Maintenance Mode** across all 5 live Firebase web applications.

Unlike traditional CLI deployments (`firebase deploy`) that take 30–60 seconds, this system uses the **Real-Time Cloud Guard** pattern:
- **Instant Response**: Under 50 milliseconds.
- **24/7 Serverless**: Runs directly on GitHub Pages and Supabase Cloud.
- **Zero Sleep / Cold-Starts**: Never goes to sleep or requires credit card renewals.
- **Admin Bypass**: Add `?bypass=fleet-admin-secret-2026` to any live URL to view the live site while users see maintenance.

---

## 📋 Monitored Firebase Fleet Registry (5 Projects)

| # | Project ID | App Name | Local Directory | Live Production URL | Guard Injected? |
|:---:|---|---|---|---|:---:|
| 1 | `arunelectricals` | Arun Electricals & Hardwares | `electrobill-pro` | https://arunelectricals.web.app | ✅ Deployed Live |
| 2 | `lafsai` | LAF AI Platform | `LAF-Rebuild` | https://lafsai.web.app | ✅ Deployed Live |
| 3 | `mygovthub` | InfraPulse AI | `infrapulse-ai` | https://mygovthub.web.app | ✅ Deployed Live |
| 4 | `portfoli-yo` | Purushothaman Portfolio | `PORTFOLIO` | https://portfoli-yo.web.app | ✅ Deployed Live |
| 5 | `labrepos-sync` | LabRepos | `LabRepos` | https://labrepos-sync.web.app | ✅ Deployed Live |

---

## 🔌 Universal Client Guard Tag
Each of the 5 projects includes this script in its `<head>` tag:
```html
<!-- Firebase Fleet Cloud Guard (24/7 Serverless) -->
<script 
  src="https://purushothamanks.github.io/Firebase-Fleet-Manager/guard.js" 
  data-site-id="lafsai" 
  data-check-interval="3000">
</script>
```

---

## 🗄️ Supabase Cloud State Table
- **Project**: `mpymsolehyodfyamnpqn.supabase.co`
- **Table**: `public.site_maintenance`
- **Permissions**: Public SELECT and UPDATE enabled via RLS.
- **Realtime**: Replicated via Supabase Realtime publication.

---

## 💻 Optional: Local Run Instructions
If you prefer running a local server on port 4000:
1. Open terminal and navigate to:
   ```bash
   cd /home/purushothaman/Videos/Projects/Firebase-Fleet-Manager
   ```
2. Start server:
   ```bash
   npm start
   ```
3. Open `http://localhost:4000` in your browser.
