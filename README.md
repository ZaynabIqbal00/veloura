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


### Prerequisites
- Python 3.10+ (FastAPI and Uvicorn)
- Node.js 18+ (for development or frontend rebuilds)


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

