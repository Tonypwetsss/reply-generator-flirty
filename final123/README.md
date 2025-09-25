
# Final Boss — Reply Generator (Render-ready)

This project is a Messenger-style reply generator that uses Gemini (Google) to generate flirty replies, auto-learns into a scripts bank, and includes an admin dashboard with analytics and a teaching-mode toggle.

**Teaching Mode** is ON by default (controlled in `settings.json` or via Admin).

---

## Quick local run
1. unzip `final-boss.zip` and `cd` into the project folder
2. copy `.env.example` to `.env` and set your Gemini API key:
   ```
   GEMINI_API_KEY=your_real_gemini_api_key_here
   TEACHING_MODE=true
   PORT=3000
   ```
3. install:
   ```bash
   npm install
   ```
4. run locally:
   ```bash
   npm run dev   # requires nodemon (dev)
   # or
   npm start
   ```
5. open `http://localhost:3000` (chat UI) and `http://localhost:3000/admin` (admin dashboard)

---

## One-click deploy to Render (recommended for full Node support)

1. Go to https://render.com and sign in with GitHub or Google.
2. Create a **New Web Service**.
3. Connect your Git repo that contains this project (or select ZIP upload).
4. In Render service settings set:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. Add Environment Variables in Render dashboard:
   - `GEMINI_API_KEY` = *your key*
   - `TEACHING_MODE` = `true`
6. Deploy — Render will provide a public URL like `https://your-service.onrender.com`

**render.yaml** is included for convenience (Render detects it for advanced setups).

---

## Admin
- `/admin` shows the scripts list, teaching toggle, and analytics chart.
- You can add/edit/delete scripts; analytics counts usage of saved replies.

---

## Notes & security
- Do not commit `.env` with your real API key to public repos.
- Teaching Mode will add AI-generated replies into `scripts.json`. Use the admin panel to tidy saved replies.
- The UI does not include any OnlyFans link by default. You can edit reply templates in Admin.
