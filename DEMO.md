# GharStay Live Demo Guide (Rohtak Pilot)

> **Pilot pitch:** *"Verified short-term stays in Tier-2/3 cities + urgent-stay assistance through local partners — starting in Rohtak."*

## 1. Clean-Machine Startup (5 Commands)

Prerequisites: Node.js `>=20.12.0`, PostgreSQL `15+` running locally, and `git`.

```bash
cp .env.example .env   # set DATABASE_URL (e.g. postgresql://postgres:postgres@localhost:5433/gharstay_demo) & JWT_SECRET
npm install
npm run build
npm run db:reset-demo
npm run dev
```

- Web app: `http://localhost:5173`
- API server: `http://localhost:3001/api` (health check: `http://localhost:3001/api/health`)

## 2. Demo Accounts

All seeded demo accounts use the same password: **`password123`**

| Role | Email | Name | Purpose in Demo |
|------|-------|------|-----------------|
| Guest | `guest@gharstay.in` | Anjali Gupta | Search Rohtak stays, submit booking request, verify `CONFIRMED` status |
| Host | `host@gharstay.in` | Rajesh Sharma | Review incoming Rohtak booking request and click **Accept request** |
| Local Partner | `partner@gharstay.in` | Suresh Auto Partner | View open Rohtak urgent stay requests and click **Mark helped** |
| Secondary Guest | `vikram@gharstay.in` | Vikram Mehta | Backup guest account |
| Secondary Host | `priya@gharstay.in` | Priya Patel | Backup host (owns 2 unverified `PENDING` stays in Rohtak) |

## 3. 5-Minute Walkthrough Script

### Part A — Landing, Rohtak Search & Trust Signals (~1.5 min)
1. Open `http://localhost:5173`. Point out that GharStay focuses on Tier-2/3 travellers (hospital visits, exams, weddings, family stays) with honest Rohtak pilot targets rather than inflated fake metrics.
2. In the hero search bar, enter **Rohtak**, choose purpose **Hospital Visit**, and click **Search**.
3. On `/explore`, highlight:
   - Real filtered PostgreSQL results (`₹700–₹1,000/night` quick filter near PGIMS, MDU, Model Town, Sector 14, Bus Stand).
   - **Verified** badges, **Trust Score (`.../100`)** badges, and **Home-cooked meals** tags.
   - Connect to survey validation: `23/31` respondents cited lack of trust/safety checks in unverified budget stays, `25/31` valued clear total pricing / home-cooked food availability, and `11/31` prioritized affordable rooms near hospitals & exam centres.

### Part B — Stay Details, Trust Breakdown & Booking Request (~1.5 min)
1. Click **Hooda Family Courtyard Home — Model Town** (`₹900/night`, host: Rajesh Sharma).
2. Scroll through:
   - **Trust Score breakdown** (3 concrete signals: Owner & property check, Safety & comfort essentials, Guest feedback track record).
   - Transparent booking price breakdown (`₹900 × nights`, `₹0 Service fee (Pilot launch)`, **Home-cooked meals: Available on request**).
3. Pick check-in/check-out dates, select `Hospital Visit`, and submit.
4. When redirected to `/login`, sign in with **`guest@gharstay.in`** / **`password123`**, then click **Request booking**.
5. Land on `/booking/:id` showing reference ID, host contact details, and status **Awaiting host confirmation** (`PENDING`).

### Part C — Live Host Acceptance -> Guest Confirmation (~1 min)
1. Log out (or use an incognito window) and log in as Host: **`host@gharstay.in`** / **`password123`** -> auto-redirects to `/host/dashboard`.
2. Show the live **New requests** counter and click **Accept request** on Anjali Gupta's booking -> status flips to **Confirmed** (`CONFIRMED`).
3. Switch back to **`guest@gharstay.in`** -> `/guest/dashboard` (`Upcoming` tab) shows the same booking persisted as **Confirmed**.

### Part D — Urgent Stay Help via Local Partner Network (~1 min)
1. Open `/emergency` ("Urgent stay assistance").
2. Enter **City:** `Rohtak`, **Locality:** `PGIMS Gate 1`, **Reason:** `Hospital`, **Phone:** `+91 98765 43210`, and submit -> saved immediately to Postgres (`OPEN` request ID shown).
3. Log in as Local Partner **`partner@gharstay.in`** / **`password123`** -> auto-redirects to `/partner/dashboard`.
4. Show the new Rohtak urgent request alongside the pre-seeded Rohtak request and click **Mark helped** -> updates status to `FULFILLED` and moves to the **Completed** tab.

## 4. Pre-Demo Checklist (5 Minutes Before Presenting)

- [ ] Run `npm run db:reset-demo` so Rohtak seed counts and booking states are clean.
- [ ] Run `npm run dev` and confirm `http://localhost:3001/api/health` returns `200 OK`.
- [ ] Verify `/explore?city=Rohtak&purpose=HOSPITAL_VISIT` displays verified stays.
- [ ] Keep this `DEMO.md` tab or printout open for copy-paste login emails.

## 5. Honest Scope & Expected Q&A

**Q: Is this running on mock data or a real backend?**  
A: Every step in the demo (authentication, search filters, property details, booking creation, host acceptance, guest dashboard, urgent stay request, and partner fulfilment) hits our Express + Prisma + PostgreSQL API live.

**Q: What is intentionally manual or out-of-scope for this pilot build?**  
A:
- **Payments:** Booking totals are calculated live, and during the Rohtak pilot bookings use `₹0` platform fee with manual/offline settlement after check-in (no Razorpay/Stripe checkout yet).
- **SMS / WhatsApp notifications:** Submitting an urgent stay creates a live database alert visible immediately on the Partner Dashboard; automated SMS/WhatsApp push dispatch is not wired yet.
- **Host onboarding & image upload UI:** Hosts can view their listings and accept/decline bookings in `/host/dashboard`; adding new listings and uploading photos is currently seeded/managed at onboarding rather than via a public upload form.
- **Guest review modal & admin verification UI:** Existing verified guest reviews display on property pages, while interactive review submission UI and an Admin verification queue UI are planned next.
- **Automated test suite:** Backend and frontend TypeScript builds are verified (`npm run build`), while unit/E2E test suites and `eslint` package setup remain to be added.
