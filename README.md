# 🌸 Veloura — Privacy-First Women's Period & Cycle Tracking Web App

> **A calming, privacy-first women's period & cycle companion.** Zero invasive tracking, zero paywalls or subscription popups, empathetic non-alarmist messaging for irregular cycles and PCOS, and instant local-first operation.

---

## ✨ Why Veloura?

| Feature | Commercial Cycle Trackers | **Veloura** |
| :--- | :--- | :--- |
| **Privacy & Data Security** | Sells reproductive data to ad brokers / Meta / Google SDKs | **100% Local & Private.** Stored in local SQLite & browser storage. |
| **Paywalls & Subscriptions** | Locks cycle patterns and reports behind $60/year fees | **100% Free Forever.** All analytics & reports unlocked. |
| **Irregular Cycles / PCOS** | Stressful red "Period Late!" banners and rigid countdowns | **Calm, supportive date ranges** and compassionate check-in prompts. |
| **Partner Sharing** | Exposes all intimate symptom logs without filter | **Granular permission toggles** (Share mood & phase, keep physical symptoms private). |
| **Doctor Export** | Often missing or locked behind premium tier | **One-click clinical summary** with printable medical report formatting. |
| **Setup Complexity** | Mandatory account creation & cloud signup | **Instant Anonymous Guest Mode.** Runs out-of-the-box with 1 command. |

---

## 🎨 Visual & UX Palette

Designed with a calming, uncluttered, light-first aesthetic inspired by high-end wellness apps:
- **Warm Blush**: `#F8E8EE`
- **Sage Green**: `#E4EFE7`
- **Soft Lavender**: `#EDE9FE`
- **Off-White Background**: `#FAFAFA`
- **Charcoal Text**: `#1F2937`
- **Typography**: *Plus Jakarta Sans* & *Playfair Display*

---

## 🚀 Quick Start (Single Command)

### Prerequisites
- Python 3.10+ (FastAPI and Uvicorn)
- Node.js 18+ (for development or frontend rebuilds)

### Run Immediately
From the project root directory, run:
```bash
python run.py
```
*Or double-click `start.bat` on Windows.*

Open your browser to: **[http://localhost:8000](http://localhost:8000)**

Veloura auto-initializes the local SQLite database (`veloura.db`) and pre-seeds **3 months of realistic cycle and symptom data** so all charts, predictions, and pattern detection insights look rich immediately!

---

## ☁️ Free Cloud Deployment (Render & Railway)

Veloura includes a production-ready multi-stage `Dockerfile`, `render.yaml`, and `railway.json`.

### Option A: Deploy on Render (Free)
1. Fork or push this repository to GitHub.
2. Sign in to [Render](https://render.com) and click **New +** → **Blueprint**.
3. Select your `veloura` repository.
4. Render will automatically detect `render.yaml` and configure the Docker Web Service.
5. (Optional) In Environment Variables, set `GEMINI_API_KEY` with your key from [Google AI Studio](https://aistudio.google.com/apikey).
6. Click **Apply**. Your app will be live on `https://<your-service>.onrender.com`!

### Option B: Deploy on Railway (Free)
1. Fork or push this repository to GitHub.
2. Sign in to [Railway](https://railway.app) and click **New Project** → **Deploy from GitHub repo**.
3. Select `veloura`. Railway will build the multi-stage Dockerfile automatically.
4. In **Variables**, add `GEMINI_API_KEY` (optional) and Railway will assign a public domain under **Settings** → **Networking**.

### Option C: Run with Docker Locally
```bash
docker build -t veloura .
docker run -p 8000:8000 -e PORT=8000 veloura
```
Visit `http://localhost:8000`.

---

- **Frontend**:
  - **React 18** + **Vite**
  - **Tailwind CSS** (custom pastel palette, responsive mobile app container)
  - **Lucide Icons** (clean, modern iconography)
  - **Recharts** (cycle length history, BBT biphasic curve, symptom frequencies)
- **Backend**:
  - **Python FastAPI**
  - **SQLite3** (`veloura.db`) auto-created and migrated on launch
  - **Seamless LocalStorage Fallback**: If running offline or without backend, the frontend operates seamlessly in 100% Anonymous Local Mode.

---

## 📱 Feature Walkthrough

### 1. Interactive Cycle Ring (Today Dashboard)
- Displays current **Cycle Day** (e.g. Day 13), **Cycle Phase** (Menstrual, Follicular, Ovulatory, Luteal), and days remaining.
- **Daily Pregnancy Chance**: Very Low, Low, Medium, High, or Peak based on standard clinical fertile window calculations.
- **Irregular / PCOS Mode**:
  - Replaces rigid dates with calm date ranges (e.g., *"Expected: Dec 2 – Dec 12"*).
  - When past range, displays compassionate check-in prompts (*"Your body follows its own rhythm. Irregularity is common and natural — how are you feeling today?"*) instead of alarmist red late alerts.
- **Daily Phase Cards**: Swipeable nutrition, energy, and wellness tips tailored to today's specific biological phase.

### 2. Multi-Stage Mode Selector
Easily switch between three biological tracking modes via the header pill:
- **Track Cycle**: Standard daily rhythm awareness and menstrual prediction.
- **Trying to Conceive (TTC)**: Highlights fertile window countdown, cervical mucus tracking, and BBT thermal shifts.
- **Perimenopause**: Focuses on symptom trends, temperature fluctuations, and mood shifts rather than countdowns.

### 3. One-Tap Symptom & Flow Logger (Slide-Up Modal)
- **Flow**: None, Spotting, Light, Medium, Heavy.
- **Mood**: Calm, Happy, Sensitive, Anxious, Irritable, Low Energy.
- **Physical Symptoms**: Cramps, Fatigue, Headache, Bloating, Acne, Backache, Tender Breasts, Nausea, Insomnia.
- **Cervical Fluid**: Dry, Sticky, Creamy, Egg-White (Peak fertile), Watery.
- **Basal Body Temperature (BBT)**: With °F and °C toggles.
- **Intimacy & LH Ovulation Test** logging + Daily Journal notes.
- Saves immediately with real-time dashboard and insights updates.

### 4. Interactive Monthly Calendar
- Visual color-coded grid:
  - 🔴 **Solid Rose**: Logged period bleeding
  - ⭕ **Dotted Rose**: Predicted upcoming periods
  - 🟣 **Soft Purple**: Fertile window
  - ✨ **Lavender Diamond**: Ovulation peak day
  - • **Dot**: Days with symptoms or moods logged
- Click any calendar day to inspect past logs or record an entry with one tap.

### 5. 100%-Free Insights & Automatic Pattern Detection
- **Cycle Length History**: Bar chart comparing recent cycle durations against your personal average line.
- **BBT Thermal Shift**: Area chart demonstrating biphasic temperature rise after ovulation.
- **Symptom Frequency**: Ranked distribution of recurring somatic symptoms.
- **Automatic Pattern Detection**:
  - *"Fatigue occurs in 83% of your logged entries 2–3 days before your period starts."*
  - *"Cramps peak on Day 1 of flow and subside by 70% on Day 2."*
  - *"Emotional resilience peaks during Cycle Days 6–12 (Follicular Phase)."*

### 6. Doctor Summary Export Modal
- Generates a clean, professional clinical document ready for OB/GYN or healthcare consultations.
- Includes cycle variance scores, mean intermenstrual intervals, bleeding durations, and symptom prevalence by cycle phase.
- **One-click "Print / PDF"** with print-optimized CSS (`@media print`).
- **"Copy Clinical Summary"** for messaging your physician via patient portals (MyChart, etc.).

### 7. Granular Partner Sync & Privacy Controls
- **6-Digit Pairing Code** (e.g. `VEL782`).
- **Granular Privacy Toggles**:
  - Share Cycle Phase & Support Tips: `ON`
  - Share Daily Moods: `ON`
  - Share Detailed Physical Symptoms: `OFF` *(Defaulted to OFF to preserve intimate physical privacy)*.
- **Live Partner Screen Preview**: Displays the exact read-only interface your partner sees.

### 8. Privacy Tab & Safe Lock
- **4-Digit PIN Lock**: Set a device PIN with an interactive keypad overlay.
- **JSON Data Export**: Full, unencrypted backup download of all profile and cycle logs.
- **JSON Data Import**: Restore past backups anytime.
- **Reset Demo Data**: Re-seeds 3 months of rich sample data with one click.
- **Wipe All Data**: Permanently erases all logs and returns to a fresh blank slate.

---

## 🛠️ Developer Mode (Vite Hot Reload)

If you wish to run the backend and Vite dev server separately with instant hot-reloading:

```bash
# Terminal 1: Backend
cd backend
python main.py

# Terminal 2: Frontend
cd frontend
npm run dev
```

Frontend dev server runs at: `http://localhost:5173` (proxies `/api` to `http://localhost:8000`).

---

## 📜 License
MIT License. Built for privacy, bodily autonomy, and women's health.
