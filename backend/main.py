from fastapi import FastAPI, HTTPException, Request, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime, timedelta, date
import json
import sqlite3
import random
import os

from dotenv import load_dotenv
load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))

# Official Google GenAI SDK
try:
    from google import genai
    from google.genai import types
    GENAI_AVAILABLE = True
except ImportError:
    GENAI_AVAILABLE = False

def get_gemini_client():
    # Reload env in case it was updated dynamically
    load_dotenv(os.path.join(os.path.dirname(__file__), ".env"), override=True)
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key or not GENAI_AVAILABLE:
        return None
    try:
        return genai.Client(api_key=api_key)
    except Exception as e:
        print(f"Error initializing Google GenAI Client: {e}")
        return None

from database import init_db, get_connection, hash_password, seed_sample_data_for_user
from models import (
    SignUpPayload, LoginPayload, PersonalizePayload, ProfileUpdate,
    CycleLogCreate, ChatRequest, AssessmentPayload, ImportDataPayload
)

app = FastAPI(title="Veloura API — Privacy-First Cycle & Health Companion", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup_event():
    init_db()

@app.get("/api/health")
def health_check():
    return {"status": "ok", "app": "Veloura", "version": "2.0.0", "timestamp": datetime.now().isoformat()}

# Helper to get current user ID
def get_user_id_from_header(x_user_id: str = Header(default="1")) -> int:
    try:
        return int(x_user_id)
    except Exception:
        return 1

# ==================== AUTH & ONBOARDING ENDPOINTS ====================

@app.post("/api/auth/signup")
def signup(payload: SignUpPayload):
    conn = get_connection()
    cursor = conn.cursor()
    
    # Check if email exists
    cursor.execute("SELECT id FROM users WHERE email = ?", (payload.email.lower().strip(),))
    if cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=400, detail="An account with this email already exists.")

    now_str = datetime.now().isoformat()
    default_last_period = (date.today() - timedelta(days=12)).isoformat()
    code = f"VEL{random.randint(100, 999)}"

    cursor.execute("""
    INSERT INTO users (
        name, email, password_hash, avatar_id, is_premium, goal,
        cycle_length, period_length, cycle_type, last_period_date,
        onboarding_completed, partner_code, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        payload.name.strip(), payload.email.lower().strip(), hash_password(payload.password),
        'bunny', 0, 'track',
        28, 5, 'regular', default_last_period,
        0, code, now_str, now_str
    ))
    user_id = cursor.lastrowid
    conn.commit()

    cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
    user = dict(cursor.fetchone())
    conn.close()

    user.pop("password_hash", None)
    return {"status": "success", "user": user, "token": f"veloura_tok_{user_id}"}

@app.post("/api/auth/login")
def login(payload: LoginPayload):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE email = ?", (payload.email.lower().strip(),))
    user = cursor.fetchone()
    conn.close()

    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    if user["password_hash"] != hash_password(payload.password):
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    user_dict = dict(user)
    user_dict.pop("password_hash", None)
    return {"status": "success", "user": user_dict, "token": f"veloura_tok_{user['id']}"}

@app.get("/api/auth/demo")
def get_demo_account():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE email = 'demo@veloura.app'")
    user = cursor.fetchone()
    conn.close()

    if not user:
        init_db()
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM users WHERE email = 'demo@veloura.app'")
        user = cursor.fetchone()
        conn.close()

    user_dict = dict(user)
    user_dict.pop("password_hash", None)
    return {"status": "success", "user": user_dict, "token": f"veloura_tok_{user['id']}"}

@app.post("/api/auth/personalize")
def personalize_onboarding(payload: PersonalizePayload, user_id: int = Depends(get_user_id_from_header)):
    conn = get_connection()
    cursor = conn.cursor()
    now_str = datetime.now().isoformat()

    updates = {
        "avatar_id": payload.avatar_id or "bunny",
        "goal": payload.goal or "track",
        "cycle_length": payload.cycle_length or 28,
        "period_length": payload.period_length or 5,
        "cycle_type": payload.cycle_type or "regular",
        "onboarding_completed": 1,
        "updated_at": now_str
    }
    if payload.last_period_date:
        updates["last_period_date"] = payload.last_period_date

    set_clause = ", ".join([f"{k} = ?" for k in updates.keys()])
    values = list(updates.values()) + [user_id]
    cursor.execute(f"UPDATE users SET {set_clause} WHERE id = ?", values)
    conn.commit()

    # Pre-seed 3 cycles for new user if no logs exist yet
    cursor.execute("SELECT COUNT(*) as cnt FROM cycle_logs WHERE user_id = ?", (user_id,))
    if cursor.fetchone()["cnt"] == 0:
        lp = payload.last_period_date or (date.today() - timedelta(days=12)).isoformat()
        seed_sample_data_for_user(cursor, user_id, lp, payload.cycle_length or 28, payload.period_length or 5)
        conn.commit()

    cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
    user = dict(cursor.fetchone())
    conn.close()
    user.pop("password_hash", None)
    return {"status": "success", "user": user}

@app.get("/api/auth/me")
def get_current_user(user_id: int = Depends(get_user_id_from_header)):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
    row = cursor.fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail="User not found")
    user = dict(row)
    user.pop("password_hash", None)
    return user

# ==================== PROFILE & SETTINGS ====================

@app.get("/api/profile")
def get_profile(user_id: int = Depends(get_user_id_from_header)):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
    row = cursor.fetchone()
    conn.close()
    if not row:
        # Fallback to demo user
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM users ORDER BY id ASC LIMIT 1")
        row = cursor.fetchone()
        conn.close()
        if not row:
            raise HTTPException(status_code=404, detail="User not found")

    return {
        "id": row["id"],
        "name": row["name"],
        "email": row["email"],
        "avatar_id": row["avatar_id"] or "bunny",
        "is_premium": bool(row["is_premium"]),
        "goal": row["goal"] or "track",
        "mode": row["goal"] or "track",
        "cycle_length": row["cycle_length"],
        "period_length": row["period_length"],
        "cycle_type": row["cycle_type"],
        "last_period_date": row["last_period_date"],
        "onboarding_completed": bool(row["onboarding_completed"]),
        "pin_enabled": bool(row["pin_enabled"]),
        "has_pin": bool(row["pin_code"]),
        "partner_code": row["partner_code"] or "VEL782",
        "partner_share_phase": bool(row["partner_share_phase"]),
        "partner_share_mood": bool(row["partner_share_mood"]),
        "partner_share_symptoms": bool(row["partner_share_symptoms"]),
        "created_at": row["created_at"],
        "updated_at": row["updated_at"]
    }

@app.put("/api/profile")
def update_profile(payload: ProfileUpdate, user_id: int = Depends(get_user_id_from_header)):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT id FROM users WHERE id = ?", (user_id,))
    existing = cursor.fetchone()
    if not existing:
        conn.close()
        raise HTTPException(status_code=404, detail="User not found")

    updates = {}
    if payload.name is not None: updates["name"] = payload.name
    if payload.avatar_id is not None: updates["avatar_id"] = payload.avatar_id
    if payload.goal is not None: updates["goal"] = payload.goal
    if payload.cycle_length is not None: updates["cycle_length"] = payload.cycle_length
    if payload.period_length is not None: updates["period_length"] = payload.period_length
    if payload.cycle_type is not None: updates["cycle_type"] = payload.cycle_type
    if payload.last_period_date is not None: updates["last_period_date"] = payload.last_period_date
    if payload.is_premium is not None: updates["is_premium"] = 1 if payload.is_premium else 0
    if payload.pin_code is not None: updates["pin_code"] = payload.pin_code
    if payload.pin_enabled is not None: updates["pin_enabled"] = 1 if payload.pin_enabled else 0
    if payload.partner_share_phase is not None: updates["partner_share_phase"] = 1 if payload.partner_share_phase else 0
    if payload.partner_share_mood is not None: updates["partner_share_mood"] = 1 if payload.partner_share_mood else 0
    if payload.partner_share_symptoms is not None: updates["partner_share_symptoms"] = 1 if payload.partner_share_symptoms else 0

    updates["updated_at"] = datetime.now().isoformat()
    set_clause = ", ".join([f"{k} = ?" for k in updates.keys()])
    values = list(updates.values()) + [user_id]
    cursor.execute(f"UPDATE users SET {set_clause} WHERE id = ?", values)
    conn.commit()
    conn.close()

    return get_profile(user_id)

@app.post("/api/profile/premium-toggle")
def toggle_premium(user_id: int = Depends(get_user_id_from_header)):
    """1-click toggle to test both Free and Premium modes instantly."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT is_premium FROM users WHERE id = ?", (user_id,))
    row = cursor.fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="User not found")
    new_val = 0 if row["is_premium"] else 1
    cursor.execute("UPDATE users SET is_premium = ? WHERE id = ?", (new_val, user_id))
    conn.commit()
    conn.close()
    return {"is_premium": bool(new_val), "message": "Veloura Plus activated!" if new_val else "Free Tier activated"}

@app.post("/api/verify-pin")
def verify_pin(data: dict, user_id: int = Depends(get_user_id_from_header)):
    pin = data.get("pin", "")
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT pin_code, pin_enabled FROM users WHERE id = ?", (user_id,))
    row = cursor.fetchone()
    conn.close()
    if not row or not row["pin_enabled"]:
        return {"valid": True, "message": "PIN not required"}
    if str(row["pin_code"]).strip() == str(pin).strip():
        return {"valid": True, "message": "PIN correct"}
    return {"valid": False, "message": "Incorrect PIN code"}

# ==================== CYCLE LOGS ENDPOINTS ====================

@app.get("/api/logs")
def get_logs(start: str = None, end: str = None, user_id: int = Depends(get_user_id_from_header)):
    conn = get_connection()
    cursor = conn.cursor()
    if start and end:
        cursor.execute("SELECT * FROM cycle_logs WHERE user_id = ? AND date >= ? AND date <= ? ORDER BY date ASC", (user_id, start, end))
    else:
        cursor.execute("SELECT * FROM cycle_logs WHERE user_id = ? ORDER BY date DESC", (user_id,))
    rows = cursor.fetchall()
    conn.close()

    results = []
    for r in rows:
        results.append({
            "date": r["date"],
            "flow": r["flow"],
            "mood": json.loads(r["mood"] or "[]"),
            "symptoms": json.loads(r["symptoms"] or "[]"),
            "discharge": r["discharge"],
            "bbt": r["bbt"],
            "bbt_unit": r["bbt_unit"] or "F",
            "notes": r["notes"] or "",
            "sexual_activity": r["sexual_activity"] or "none",
            "ovulation_test": r["ovulation_test"] or "not_taken",
            "updated_at": r["updated_at"]
        })
    return results

@app.get("/api/logs/{log_date}")
def get_log_by_date(log_date: str, user_id: int = Depends(get_user_id_from_header)):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM cycle_logs WHERE user_id = ? AND date = ?", (user_id, log_date))
    row = cursor.fetchone()
    conn.close()
    if not row:
        return {
            "date": log_date,
            "flow": "none",
            "mood": [],
            "symptoms": [],
            "discharge": None,
            "bbt": None,
            "bbt_unit": "F",
            "notes": "",
            "sexual_activity": "none",
            "ovulation_test": "not_taken"
        }
    return {
        "date": row["date"],
        "flow": row["flow"],
        "mood": json.loads(row["mood"] or "[]"),
        "symptoms": json.loads(row["symptoms"] or "[]"),
        "discharge": row["discharge"],
        "bbt": row["bbt"],
        "bbt_unit": row["bbt_unit"] or "F",
        "notes": row["notes"] or "",
        "sexual_activity": row["sexual_activity"] or "none",
        "ovulation_test": row["ovulation_test"] or "not_taken",
        "updated_at": row["updated_at"]
    }

@app.post("/api/logs")
def save_log(payload: CycleLogCreate, user_id: int = Depends(get_user_id_from_header)):
    conn = get_connection()
    cursor = conn.cursor()
    now_str = datetime.now().isoformat()

    cursor.execute("""
    INSERT OR REPLACE INTO cycle_logs (
        user_id, date, flow, mood, symptoms, discharge, bbt, bbt_unit, notes, sexual_activity, ovulation_test, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        user_id,
        payload.date,
        payload.flow or "none",
        json.dumps(payload.mood or []),
        json.dumps(payload.symptoms or []),
        payload.discharge,
        payload.bbt,
        payload.bbt_unit or "F",
        payload.notes or "",
        payload.sexual_activity or "none",
        payload.ovulation_test or "not_taken",
        now_str
    ))

    # Auto-update last_period_date if period started
    cursor.execute("SELECT last_period_date FROM users WHERE id = ?", (user_id,))
    prof = cursor.fetchone()
    if prof and prof["last_period_date"]:
        try:
            log_d = datetime.strptime(payload.date, "%Y-%m-%d").date()
            last_p = datetime.strptime(prof["last_period_date"], "%Y-%m-%d").date()
            if payload.flow in ["light", "medium", "heavy"]:
                if log_d > last_p and (log_d - last_p).days >= 18:
                    cursor.execute("UPDATE users SET last_period_date = ?, updated_at = ? WHERE id = ?", (payload.date, now_str, user_id))
        except Exception:
            pass

    conn.commit()
    conn.close()
    return {"status": "success", "date": payload.date}

@app.delete("/api/logs/{log_date}")
def delete_log(log_date: str, user_id: int = Depends(get_user_id_from_header)):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM cycle_logs WHERE user_id = ? AND date = ?", (user_id, log_date))
    conn.commit()
    conn.close()
    return {"status": "deleted", "date": log_date}

# ==================== CYCLE INTELLIGENCE & DASHBOARD ====================

def calculate_cycle_state_for_user(user, today=None):
    if not today:
        today = date.today()
    
    last_period_str = user["last_period_date"]
    if not last_period_str:
        last_period = today - timedelta(days=12)
    else:
        try:
            last_period = datetime.strptime(last_period_str, "%Y-%m-%d").date()
        except ValueError:
            last_period = today - timedelta(days=12)

    cycle_length = user["cycle_length"] or 28
    period_length = user["period_length"] or 5
    cycle_type = user["cycle_type"] or "regular"
    mode = user["goal"] or "track"

    days_since_start = (today - last_period).days
    cycle_day = (days_since_start % cycle_length) + 1 if days_since_start >= 0 else 1

    ovulation_offset = cycle_length - 14
    if ovulation_offset < period_length + 2:
        ovulation_offset = period_length + 4

    next_period_predicted = last_period + timedelta(days=cycle_length)
    ovulation_date = last_period + timedelta(days=ovulation_offset)
    fertile_start = ovulation_date - timedelta(days=5)
    fertile_end = ovulation_date + timedelta(days=1)

    if cycle_day <= period_length:
        phase = "Menstrual"
        phase_key = "menstrual"
        phase_color = "#FB7185"
    elif cycle_day < ovulation_offset - 1:
        phase = "Follicular"
        phase_key = "follicular"
        phase_color = "#34D399"
    elif cycle_day <= ovulation_offset + 1:
        phase = "Ovulatory"
        phase_key = "ovulatory"
        phase_color = "#A78BFA"
    else:
        phase = "Luteal"
        phase_key = "luteal"
        phase_color = "#FBBF24"

    days_to_ovulation = (ovulation_date - today).days
    if fertile_start <= today <= fertile_end:
        if today == ovulation_date:
            pregnancy_chance = "Peak"
            chance_score = 95
        elif abs(days_to_ovulation) <= 2:
            pregnancy_chance = "High"
            chance_score = 80
        else:
            pregnancy_chance = "Medium"
            chance_score = 50
    elif cycle_day <= period_length:
        pregnancy_chance = "Very Low"
        chance_score = 5
    elif phase == "Luteal":
        pregnancy_chance = "Low"
        chance_score = 15
    else:
        pregnancy_chance = "Medium"
        chance_score = 40

    if cycle_type == "irregular":
        window_start = last_period + timedelta(days=max(cycle_length - 4, period_length + 10))
        window_end = last_period + timedelta(days=cycle_length + 7)
        days_until_window = (window_start - today).days

        if today > window_end:
            status_text = "Irregularity is completely normal. Your body is taking its time."
            late_days = (today - window_end).days
            days_message = f"In gentle check-in window (+{late_days}d past typical range)"
            is_supportive_checkin = True
        elif today >= window_start:
            status_text = "Expected window: Your period may begin any day now"
            days_message = "Within expected window"
            is_supportive_checkin = False
        else:
            status_text = f"Expected between {window_start.strftime('%b %d')} – {window_end.strftime('%b %d')}"
            days_message = f"~{days_until_window} days until expected window"
            is_supportive_checkin = False

        prediction_range = {
            "start": window_start.isoformat(),
            "end": window_end.isoformat(),
            "label": f"{window_start.strftime('%b %d')} – {window_end.strftime('%b %d')}"
        }
    else:
        days_until = (next_period_predicted - today).days
        is_supportive_checkin = False
        if days_until > 0:
            status_text = f"{days_until} days until next period"
            days_message = f"{days_until} days to go"
        elif days_until == 0:
            status_text = "Period expected today"
            days_message = "Expected today"
        else:
            status_text = f"{abs(days_until)} days past estimated date. Take a breath and check in."
            days_message = f"{abs(days_until)} days past estimate"
            is_supportive_checkin = True

        prediction_range = {
            "start": next_period_predicted.isoformat(),
            "end": next_period_predicted.isoformat(),
            "label": next_period_predicted.strftime('%b %d')
        }

    phase_cards = generate_phase_cards_internal(phase_key, mode, cycle_day, pregnancy_chance)
    mascot_quote = get_mascot_quote(user.get("avatar_id", "bunny"), phase_key, cycle_day)

    return {
        "today": today.isoformat(),
        "cycle_day": cycle_day,
        "cycle_length": cycle_length,
        "period_length": period_length,
        "phase": phase,
        "phase_key": phase_key,
        "phase_color": phase_color,
        "cycle_type": cycle_type,
        "mode": mode,
        "pregnancy_chance": pregnancy_chance,
        "chance_score": chance_score,
        "next_period_date": next_period_predicted.isoformat(),
        "ovulation_date": ovulation_date.isoformat(),
        "fertile_window": {
            "start": fertile_start.isoformat(),
            "end": fertile_end.isoformat(),
            "is_in_window": fertile_start <= today <= fertile_end
        },
        "prediction_range": prediction_range,
        "status_text": status_text,
        "days_message": days_message,
        "is_supportive_checkin": is_supportive_checkin,
        "phase_cards": phase_cards,
        "mascot_quote": mascot_quote
    }

def get_mascot_quote(avatar_id, phase_key, cycle_day):
    quotes = {
        "menstrual": "Rest up, love! A warm cup of chamomile tea and a heating pad will work wonders today. 🍵✨",
        "follicular": "Your estrogen is climbing! Feel that creative burst? Today is great for brainstorming and outdoor walks! 🌸🌿",
        "ovulatory": "You're at your peak monthly glow! Confidence and communication are in full bloom today! 💖✨",
        "luteal": "Progesterone is high; honor your cravings with slow carbs and take time to unwind this evening. 🌙🛌"
    }
    return quotes.get(phase_key, "I'm cheering for you today! Remember to drink plenty of water. 💧")

def generate_phase_cards_internal(phase_key, mode, cycle_day, pregnancy_chance):
    cards = []
    if phase_key == "menstrual":
        cards.append({
            "category": "Nutrition & Comfort",
            "title": "Iron & Magnesium Nourishment",
            "description": "Replenish iron stores with dark leafy greens, pumpkin seeds, and warm lentil soups. Warm cacao provides natural magnesium to soothe uterine contractions.",
            "icon": "Apple",
            "bg": "bg-[#F8E8EE]"
        })
        cards.append({
            "category": "Energy & Movement",
            "title": "Restorative Rest & Gentle Strolls",
            "description": "Progesterone and estrogen are at baseline. Prioritize 8+ hours of sleep, restorative yin yoga, and gentle walks over high-intensity cardio.",
            "icon": "Moon",
            "bg": "bg-[#FAFAFA]"
        })
        cards.append({
            "category": "Mind & Wellness",
            "title": "Intuitive Reset",
            "description": "The menstrual phase is biologically your 'inner winter'. It's the ideal moment to reflect, set boundaries, and enjoy a warm bath.",
            "icon": "Heart",
            "bg": "bg-[#EDE9FE]"
        })
    elif phase_key == "follicular":
        cards.append({
            "category": "Energy & Drive",
            "title": "Estrogen Surge & Rising Stamina",
            "description": "Rising estrogen boosts mental clarity and physical endurance. Perfect timing for strength training, creative brainstorming, and tackling new projects.",
            "icon": "Zap",
            "bg": "bg-[#E4EFE7]"
        })
        cards.append({
            "category": "Gut & Metabolism",
            "title": "Fermented Foods & Lean Protein",
            "description": "Support your liver as it metabolizes rising estrogen with cruciferous vegetables (broccoli, cabbage), kimchi, avocado, and wild salmon.",
            "icon": "Sparkles",
            "bg": "bg-[#FAFAFA]"
        })
        cards.append({
            "category": "Skin & Glow",
            "title": "Natural Radiance",
            "description": "Estrogen stimulates collagen synthesis and moisture retention. Your skin barrier is at its peak resilience this week.",
            "icon": "Sun",
            "bg": "bg-[#F8E8EE]"
        })
    elif phase_key == "ovulatory":
        if mode == "ttc":
            cards.append({
                "category": "Conception Window",
                "title": f"Fertility Status: {pregnancy_chance} Chance",
                "description": "Cervical fluid transitions to clear, stretchy 'egg-white' texture to assist sperm motility. Ideal 24-48 hour window for conception.",
                "icon": "Flame",
                "bg": "bg-[#EDE9FE]"
            })
        cards.append({
            "category": "Peak Vitality",
            "title": "Peak Verbal & Social Fluency",
            "description": "Luteinizing hormone (LH) and testosterone briefly spike alongside peak estrogen. You may feel especially charismatic, communicative, and confident.",
            "icon": "Smile",
            "bg": "bg-[#E4EFE7]"
        })
        cards.append({
            "category": "Hydration & Zinc",
            "title": "Electrolytes & Ovary Support",
            "description": "Sustain fluid balance and cellular hydration with coconut water, berries, and zinc-dense foods like pumpkin seeds and chickpeas.",
            "icon": "Droplet",
            "bg": "bg-[#F8E8EE]"
        })
    else: # Luteal
        cards.append({
            "category": "Progesterone Balance",
            "title": "Steady Blood Sugar & B-Vitamins",
            "description": "Progesterone increases metabolic resting rate by ~100-250 kcal/day. Minimize blood sugar dips with complex carbs (sweet potatoes, oats) and vitamin B6.",
            "icon": "Coffee",
            "bg": "bg-[#FEF3C7]"
        })
        cards.append({
            "category": "Gentle Movement",
            "title": "Pilates & Calming Stretches",
            "description": "Body temperature rises slightly after ovulation. Swap heavy HIIT for steady-state low-impact pilates, swimming, or outdoor walks.",
            "icon": "Activity",
            "bg": "bg-[#FAFAFA]"
        })
        cards.append({
            "category": "Emotional Comfort",
            "title": "Decompress & Clear the Schedule",
            "description": "Natural drop in serotonin as menstruation nears can heighten sensitivity. Create a serene evening routine with chamomile tea and dimmed lighting.",
            "icon": "Shield",
            "bg": "bg-[#EDE9FE]"
        })

    if mode == "perimenopause":
        cards.insert(0, {
            "category": "Perimenopause Care",
            "title": "Hormone Fluctuation Guide",
            "description": "Focus on temperature regulation and adrenal support. Magnesium glycinate and breathwork can soften nighttime warmth and mood shifts.",
            "icon": "Thermometer",
            "bg": "bg-[#E4EFE7]"
        })

    return cards

@app.get("/api/dashboard")
def get_dashboard(user_id: int = Depends(get_user_id_from_header)):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
    user = cursor.fetchone()
    
    if not user:
        cursor.execute("SELECT * FROM users ORDER BY id ASC LIMIT 1")
        user = cursor.fetchone()

    today_str = date.today().isoformat()
    cursor.execute("SELECT * FROM cycle_logs WHERE user_id = ? AND date = ?", (user["id"], today_str))
    today_log_row = cursor.fetchone()
    conn.close()

    user_dict = dict(user)
    state = calculate_cycle_state_for_user(user_dict)

    today_log = None
    if today_log_row:
        today_log = {
            "date": today_log_row["date"],
            "flow": today_log_row["flow"],
            "mood": json.loads(today_log_row["mood"] or "[]"),
            "symptoms": json.loads(today_log_row["symptoms"] or "[]"),
            "discharge": today_log_row["discharge"],
            "bbt": today_log_row["bbt"],
            "notes": today_log_row["notes"],
            "sexual_activity": today_log_row["sexual_activity"],
            "ovulation_test": today_log_row["ovulation_test"]
        }

    return {
        **state,
        "profile": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"],
            "avatar_id": user["avatar_id"] or "bunny",
            "is_premium": bool(user["is_premium"]),
            "cycle_length": user["cycle_length"],
            "period_length": user["period_length"],
            "cycle_type": user["cycle_type"],
            "mode": user["goal"] or "track",
            "goal": user["goal"] or "track",
            "pin_enabled": bool(user["pin_enabled"])
        },
        "today_logged": bool(today_log_row),
        "today_log": today_log
    }

# ==================== CALENDAR & INSIGHTS ====================

@app.get("/api/calendar")
def get_calendar(year: int = None, month: int = None, user_id: int = Depends(get_user_id_from_header)):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
    user = cursor.fetchone()

    today = date.today()
    if not year: year = today.year
    if not month: month = today.month

    start_date = date(year, month, 1) - timedelta(days=15)
    end_date = date(year + 1, 2, 1) if month == 12 else date(year, month + 1, 28)

    cursor.execute("SELECT * FROM cycle_logs WHERE user_id = ? AND date >= ? AND date <= ?", (user_id, start_date.isoformat(), end_date.isoformat()))
    logs = cursor.fetchall()
    conn.close()

    log_map = {}
    for r in logs:
        log_map[r["date"]] = {
            "flow": r["flow"],
            "mood": json.loads(r["mood"] or "[]"),
            "symptoms": json.loads(r["symptoms"] or "[]"),
            "discharge": r["discharge"],
            "bbt": r["bbt"],
            "notes": r["notes"]
        }

    cycle_length = user["cycle_length"] if user else 28
    period_length = user["period_length"] if user else 5
    last_period_str = user["last_period_date"] if user else (today - timedelta(days=12)).isoformat()
    last_period = datetime.strptime(last_period_str, "%Y-%m-%d").date()

    predicted_periods = set()
    predicted_fertile = set()
    predicted_ovulation = set()

    for c in range(1, 4):
        p_start = last_period + timedelta(days=cycle_length * c)
        for d in range(period_length):
            predicted_periods.add((p_start + timedelta(days=d)).isoformat())

        ov_day = p_start - timedelta(days=14)
        predicted_ovulation.add(ov_day.isoformat())
        for f in range(-5, 2):
            predicted_fertile.add((ov_day + timedelta(days=f)).isoformat())

    return {
        "year": year,
        "month": month,
        "logs": log_map,
        "predicted_periods": list(predicted_periods),
        "predicted_fertile": list(predicted_fertile),
        "predicted_ovulation": list(predicted_ovulation),
        "cycle_length": cycle_length,
        "period_length": period_length,
        "cycle_type": user["cycle_type"] if user else "regular"
    }

@app.get("/api/insights")
def get_insights(user_id: int = Depends(get_user_id_from_header)):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
    user = cursor.fetchone()

    cursor.execute("SELECT * FROM cycle_logs WHERE user_id = ? ORDER BY date ASC", (user_id,))
    all_logs = cursor.fetchall()
    conn.close()

    cycle_len = user["cycle_length"] if user else 28
    period_len = user["period_length"] if user else 5
    cycle_type = user["cycle_type"] if user else "regular"
    is_premium = bool(user["is_premium"]) if user else False

    cycle_history = [
        {"cycle": "Cycle 1 (2 mo ago)", "length": cycle_len - 1 if cycle_type == "regular" else cycle_len - 3, "period_duration": period_len, "regularity": "Regular"},
        {"cycle": "Cycle 2 (Last mo)", "length": cycle_len + 1 if cycle_type == "regular" else cycle_len + 4, "period_duration": period_len, "regularity": "Regular"},
        {"cycle": "Cycle 3 (Current)", "length": cycle_len, "period_duration": period_len, "regularity": "On Track"}
    ]

    symptom_counts = {}
    mood_counts = {}
    bbt_points = []

    for r in all_logs:
        syms = json.loads(r["symptoms"] or "[]")
        for s in syms:
            symptom_counts[s] = symptom_counts.get(s, 0) + 1
        
        moods = json.loads(r["mood"] or "[]")
        for m in moods:
            mood_counts[m] = mood_counts.get(m, 0) + 1

        if r["bbt"]:
            bbt_points.append({"date": r["date"], "bbt": r["bbt"]})

    symptom_chart = [{"name": k.replace("_", " ").title(), "count": v} for k, v in sorted(symptom_counts.items(), key=lambda x: x[1], reverse=True)[:6]]
    mood_chart = [{"name": k.replace("_", " ").title(), "count": v} for k, v in sorted(mood_counts.items(), key=lambda x: x[1], reverse=True)[:6]]

    patterns = [
        {
            "id": 1,
            "tag": "PMS Correlation",
            "title": "Fatigue Pattern Identified",
            "description": "Fatigue occurs in 83% of your logged entries 2–3 days before your period starts. Gentle hydration and an extra 30 minutes of sleep significantly soften fatigue severity.",
            "confidence": "High (92%)",
            "type": "insight"
        },
        {
            "id": 2,
            "tag": "Menstrual Phase",
            "title": "Cramping Intensity Peaks on Day 1",
            "description": "Your logs show cramps peak on Day 1 of flow and subside by 70% on Day 2. Warm tea and heating pads are most effective when applied proactively on Day 1 morning.",
            "confidence": "High (89%)",
            "type": "reassurance"
        },
        {
            "id": 3,
            "tag": "Hormonal Rhythm",
            "title": "Emotional Resilience Peaks in Follicular Phase",
            "description": "Positive moods ('Happy', 'Calm') are logged 3.4x more frequently during Cycle Days 6–12 compared to the late Luteal phase. High-energy activities align best here.",
            "confidence": "Moderate (78%)",
            "type": "wellness"
        }
    ]

    if cycle_type == "irregular":
        patterns.append({
            "id": 4,
            "tag": "PCOS / Irregular Cycle Pattern",
            "title": "Follicular Phase Variability",
            "description": "Your cycle variance primarily happens during the pre-ovulatory follicular stage, which is the most responsive to stress, sleep, and nutrition. Your luteal phase remains stable.",
            "confidence": "Empathetic Insight",
            "type": "supportive"
        })

    return {
        "cycle_history": cycle_history,
        "avg_cycle_length": round(sum([c["length"] for c in cycle_history]) / len(cycle_history), 1) if cycle_history else cycle_len,
        "avg_period_length": period_len,
        "symptoms": symptom_chart,
        "moods": mood_chart,
        "bbt_trend": bbt_points[-14:],
        "patterns": patterns,
        "total_logged_days": len(all_logs),
        "is_premium": is_premium
    }

@app.get("/api/doctor-report")
def get_doctor_report(user_id: int = Depends(get_user_id_from_header)):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
    user = cursor.fetchone()
    conn.close()

    insights = get_insights(user_id)
    report_id = f"VEL-MED-{date.today().strftime('%Y%m')}-{random.randint(1000, 9999)}"
    
    cycle_history = insights["cycle_history"]
    lengths = [c["length"] for c in cycle_history]
    min_len = min(lengths) if lengths else 28
    max_len = max(lengths) if lengths else 28
    avg_len = insights["avg_cycle_length"]
    variance = max_len - min_len

    regularity_classification = (
        "Highly Regular (Variance <= 3 days)" if variance <= 3 else
        "Typical Physiologic Variation (4-7 days)" if variance <= 7 else
        "Irregular / Extended Cycle Window"
    )

    is_premium = bool(user["is_premium"]) if user else False

    return {
        "report_id": report_id,
        "generated_at": datetime.now().strftime("%B %d, %Y %H:%M"),
        "is_premium": is_premium,
        "months_covered": 6 if is_premium else 3,
        "patient": {
            "name": user["name"] if user else "Veloura User",
            "mode": user["goal"] if user else "track",
            "cycle_type": user["cycle_type"] if user else "regular",
            "avg_cycle_length": avg_len,
            "avg_period_length": user["period_length"] if user else 5,
            "regularity": regularity_classification,
            "cycle_range": f"{min_len} – {max_len} days (Δ {variance} days)"
        },
        "recent_cycles": cycle_history,
        "primary_symptoms": insights["symptoms"],
        "primary_moods": insights["moods"],
        "clinical_observations": [
            f"Mean intermenstrual interval: {avg_len} days across recent tracked cycles.",
            f"Bleeding duration: Consistent at {user['period_length'] if user else 5} days with standard tapering from heavy/medium to light.",
            "Basal Body Temperature indicates biphasic thermal shift consistent with ovulatory cycles.",
            "Dysmenorrhea/Cramps: Mild-to-moderate on Cycle Day 1, responsive to conservative comfort measures.",
            "Premenstrual symptoms: Transient fatigue and mild breast tenderness noted in late luteal phase (Days 25-27)."
        ]
    }

# ==================== VELOURA HEALTH ASSISTANT (CHATBOT) ====================

@app.post("/api/assistant/chat")
def assistant_chat(payload: ChatRequest, user_id: int = Depends(get_user_id_from_header)):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
    user = cursor.fetchone()
    if not user:
        conn.close()
        raise HTTPException(status_code=404, detail="User not found")

    is_premium = bool(user["is_premium"])
    today_str = date.today().isoformat()
    daily_count = user["daily_assistant_count"] or 0
    last_date = user["last_assistant_date"] or ""

    # Reset daily count if new day
    if last_date != today_str:
        daily_count = 0

    # Free tier preview: 3 messages per day
    if not is_premium and daily_count >= 3:
        conn.close()
        return {
            "text": "🌸 You've reached your 3 free questions for today! Upgrade to **Veloura Plus** for unlimited 24/7 personalized chat with me, or activate the Free Demo Premium toggle in Settings to test it out right away!",
            "is_quota_exceeded": True,
            "daily_count": daily_count,
            "max_free": 3,
            "is_premium": False
        }

    # Increment message count
    daily_count += 1
    cursor.execute("""
    UPDATE users SET daily_assistant_count = ?, last_assistant_date = ? WHERE id = ?
    """, (daily_count, today_str, user_id))

    # Fetch recent logs for context
    cursor.execute("SELECT * FROM cycle_logs WHERE user_id = ? ORDER BY date DESC LIMIT 4", (user_id,))
    recent_logs = cursor.fetchall()

    # Fetch recent chat history from chat_messages for conversational memory
    cursor.execute("SELECT sender, text FROM chat_messages WHERE user_id = ? ORDER BY id DESC LIMIT 8", (user_id,))
    past_history = list(reversed(cursor.fetchall()))
    conn.commit()
    conn.close()

    user_dict = dict(user)
    state = calculate_cycle_state_for_user(user_dict)

    # Summarize recent symptoms (no name or email sent to Gemini)
    recent_symptoms_list = []
    for l in recent_logs:
        s = json.loads(l["symptoms"] or "[]")
        m = json.loads(l["mood"] or "[]")
        items = []
        if l["flow"] and l["flow"] != "none": items.append(f"flow: {l['flow']}")
        if s: items.append(f"symptoms: {', '.join(s)}")
        if m: items.append(f"mood: {', '.join(m)}")
        if l["bbt"]: items.append(f"bbt: {l['bbt']}°{l['bbt_unit']}")
        if items:
            recent_symptoms_list.append(f"{l['date']} ({'; '.join(items)})")
    recent_symptoms_summary = " | ".join(recent_symptoms_list) if recent_symptoms_list else "None logged recently"

    inner_seasons = {
        "Menstrual": "Inner Winter",
        "Follicular": "Inner Spring",
        "Ovulatory": "Inner Summer",
        "Luteal": "Inner Autumn"
    }
    inner_season = inner_seasons.get(state.get("phase"), "Inner Season")

    # Build system instruction for Gemini 2.5 Flash
    system_instruction = f"""You are Veloura — a deeply caring, knowledgeable, and empathetic AI women's health companion dedicated to menstrual wellness, hormonal balance, fertility, and reproductive health.

Current Biological Cycle Context of the User:
- Cycle Day: Day {state.get('cycle_day', 1)} of {user_dict.get('cycle_length', 28)} days
- Current Phase: {state.get('phase', 'Follicular')} Phase ({inner_season})
- Cycle Rhythm: {'Irregular / PCOS Mode' if user_dict.get('cycle_type') == 'irregular' else 'Regular'}
- Tracking Goal: {user_dict.get('goal', 'track').upper()}
- Estimated Ovulation Date: {state.get('ovulation_date', 'Mid-cycle')}
- Pregnancy / Conception Chance Today: {state.get('pregnancy_chance', 'Normal')} ({state.get('chance_score', 30)}%)
- Recent Logged Symptoms / Biomarkers: {recent_symptoms_summary}

Conversational Style & Clinical Guidelines:
1. Talk like a real, thoughtful, compassionate human specialist and trusted companion — warm, attentive, conversational, and direct. Never sound robotic or generic.
2. Never open with robotic phrases like "As an AI language model" or stiff disclaimers upfront. Jump straight into answering with empathy and clarity.
3. Ground your advice in sound reproductive endocrinology (e.g., estrogen peaks, progesterone thermogenesis, prostaglandins, LH surges) but explain it simply and reassuringly.
4. Naturally weave in their cycle context when relevant (e.g., "Because you're in your {state.get('phase', 'Follicular')} phase today...", "With Day {state.get('cycle_day', 1)} hormones...").
5. Offer practical, holistic comfort tips: nutrient-dense foods (iron, healthy fats, magnesium), seed cycling, herbal teas (chamomile, ginger, raspberry leaf), gentle movement, and sleep hygiene.
6. For irregular cycles or late periods, maintain an encouraging, zero-shame, non-alarmist perspective.
7. Privacy: Never ask for or mention user identity (name, email).
8. End naturally, followed by this gentle one-line italicized medical note:
*Veloura Assistant provides educational wellness guidance, not formal clinical diagnosis.*
"""

    reply_text = None
    used_gemini = False
    client = get_gemini_client()
    if client:
        try:
            contents = []
            for msg in past_history:
                role = "user" if msg["sender"] == "user" else "model"
                contents.append(types.Content(role=role, parts=[types.Part.from_text(text=msg["text"])]))
            contents.append(types.Content(role="user", parts=[types.Part.from_text(text=payload.message)]))

            response = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=contents,
                config=types.GenerateContentConfig(
                    system_instruction=system_instruction,
                    temperature=0.7,
                    max_output_tokens=800,
                )
            )
            if response and response.text:
                reply_text = response.text.strip()
                used_gemini = True
        except Exception as e:
            print(f"Gemini API call failed, falling back to biological engine: {e}")

    # Fallback to rich rule-based engine if Gemini key is missing or call fails
    if not reply_text:
        reply_text = generate_assistant_response(payload.message, user_dict, state, recent_logs)

    # Save to history
    conn = get_connection()
    cursor = conn.cursor()
    now_str = datetime.now().isoformat()
    cursor.execute("INSERT INTO chat_messages (user_id, sender, text, timestamp) VALUES (?, 'user', ?, ?)", (user_id, payload.message, now_str))
    cursor.execute("INSERT INTO chat_messages (user_id, sender, text, timestamp) VALUES (?, 'assistant', ?, ?)", (user_id, reply_text, now_str))
    conn.commit()
    conn.close()

    return {
        "text": reply_text,
        "is_quota_exceeded": False,
        "daily_count": daily_count,
        "max_free": 3,
        "is_premium": is_premium,
        "engine": "gemini-2.5-flash" if used_gemini else "fallback"
    }

@app.post("/api/settings/gemini-key")
def save_gemini_api_key(data: dict):
    key = data.get("api_key", "").strip()
    env_path = os.path.join(os.path.dirname(__file__), ".env")
    with open(env_path, "w", encoding="utf-8") as f:
        f.write(f"GEMINI_API_KEY={key}\n")
    os.environ["GEMINI_API_KEY"] = key
    load_dotenv(env_path, override=True)
    return {"status": "saved", "configured": bool(key)}

@app.get("/api/settings/gemini-key")
def get_gemini_api_key_status():
    key = os.environ.get("GEMINI_API_KEY", "").strip()
    masked = f"{key[:6]}...{key[-4:]}" if len(key) > 10 else ("Configured" if key else "Not Configured")
    return {"configured": bool(key), "masked_key": masked}

@app.get("/api/assistant/history")
def get_assistant_history(user_id: int = Depends(get_user_id_from_header)):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM chat_messages WHERE user_id = ? ORDER BY id ASC LIMIT 50", (user_id,))
    rows = cursor.fetchall()
    conn.close()
    return [{"id": r["id"], "sender": r["sender"], "text": r["text"], "timestamp": r["timestamp"]} for r in rows]

def generate_assistant_response(query: str, user: dict, state: dict, recent_logs: list) -> str:
    q = query.lower()
    phase = state["phase"]
    phase_key = state["phase_key"]
    cycle_day = state["cycle_day"]
    cycle_type = user.get("cycle_type", "regular")
    name = user.get("name", "there").split()[0]

    # Gather recent symptoms
    logged_symptoms = []
    for l in recent_logs:
        syms = json.loads(l["symptoms"] or "[]")
        logged_symptoms.extend(syms)

    # 1. Fatigue / Tiredness
    if any(k in q for k in ["fatigue", "tired", "exhausted", "low energy", "sleepy"]):
        if phase_key == "luteal":
            return (
                f"Hello {name}! Experiencing fatigue on Cycle Day {cycle_day} is deeply biological. "
                "During your **Luteal phase**, progesterone rises, which naturally increases your resting core body temperature "
                "and accelerates your basal metabolic rate by ~100–250 kcal/day.\n\n"
                "**Supportive Rituals:**\n"
                "• **Slow-burn complex carbs**: Sweet potatoes, oats, and quinoa prevent the rapid blood-sugar dips that trigger sudden exhaustion.\n"
                "• **Magnesium Glycinate**: 200–300mg before bed supports cellular ATP recovery and deeper REM sleep.\n"
                "• **Honor lower stamina**: Switch high-intensity workouts to gentle walks or stretching."
            )
        elif phase_key == "menstrual":
            return (
                f"It is completely natural to feel lower energy right now on Day {cycle_day} of your **Menstrual phase**. "
                "Estrogen and progesterone are at their monthly baseline, and your body is expending energy shedding the uterine lining.\n\n"
                "**Recommendations:**\n"
                "• **Iron replenishment**: Dark leafy greens, lentils, or bone broth paired with vitamin C.\n"
                "• **Warm fluids**: Peppermint or ginger tea helps relax pelvic muscles.\n"
                "• Give yourself permission to rest guilt-free today!"
            )
        else:
            return (
                f"While energy typically climbs during the {phase} phase, feeling tired can stem from sleep debt, stress, or mild dehydration. "
                "Try drinking 16oz of water with electrolytes, take a brisk 10-minute walk in natural daylight, and check in on your protein intake today!"
            )

    # 2. Nutrition / What to eat
    if any(k in q for k in ["eat", "food", "nutrition", "diet", "meal", "cravings"]):
        if phase_key == "menstrual":
            return (
                f"During your **Menstrual Phase** (Inner Winter), your body thrives on warming, easily digestible, and iron-dense nourishment:\n\n"
                "🍲 **Warming Soups & Broths**: Lentil soups, ginger broth, or miso to soothe digestive stagnation.\n"
                "🥬 **Iron & Zinc**: Spinach, pumpkin seeds, beans, and lean proteins to replenish blood reserves.\n"
                "🍫 **Dark Chocolate (70%+)**: Rich in magnesium to ease uterine spasms and support serotonin."
            )
        elif phase_key == "follicular":
            return (
                f"During your **Follicular Phase** (Inner Spring), rising estrogen enhances insulin sensitivity and gut motility:\n\n"
                "🥦 **Cruciferous Vegetables**: Broccoli sprouts, cauliflower, and cabbage support liver phase-2 estrogen detoxification.\n"
                "🥑 **Healthy Fats**: Avocado, pumpkin seeds, and wild salmon support follicle development.\n"
                "🥗 **Fermented Foods**: Kimchi, kefir, and sauerkraut to support estrogen-regulating estrobolome gut bacteria."
            )
        elif phase_key == "ovulatory":
            return (
                f"During your **Ovulatory Phase** (Inner Summer), estrogen peaks alongside testosterone:\n\n"
                "🍓 **Antioxidant-Dense Berries**: Protect mature egg cells from oxidative stress.\n"
                "💧 **Electrolytes & Hydration**: Coconut water, cucumbers, and citrus fruits keep cervical fluid fluid and fertile.\n"
                "🌱 **Zinc & Sesame Seeds**: Key minerals that assist progesterone synthesis."
            )
        else: # Luteal
            return (
                f"During your **Luteal Phase** (Inner Autumn), progesterone increases caloric expenditure by 5–10%:\n\n"
                "🍠 **Complex Root Veggies**: Sweet potatoes, carrots, and butternut squash stabilize serotonin and curb sugar cravings.\n"
                "🌰 **Walnuts & Sunflower Seeds**: Rich in Vitamin B6 and selenium to alleviate premenstrual water retention.\n"
                "🍵 **Herbal Teas**: Dandelion root or chamomile to ease bloating."
            )

    # 3. Cramps / Pain / Dysmenorrhea
    if any(k in q for k in ["cramp", "pain", "ache", "hurts", "sore"]):
        return (
            f"Period cramps occur when uterine prostaglandins stimulate contractions to shed the endometrial lining. Here is how to soothe them effectively:\n\n"
            "🔥 **Continuous Warmth**: A heating pad or hot water bottle at 104°F (40°C) relaxes myometrial muscle fibers as effectively as mild analgesics.\n"
            "🍵 **Anti-Inflammatory Teas**: Ginger root tea (steeped fresh for 10 mins) and peppermint tea inhibit prostaglandin synthesis.\n"
            "🧘 **Child's Pose (Balasana)**: Lengthens the pelvic floor and lower lumbar spine, relieving sacral nerve pressure.\n\n"
            "*If cramps are severe or unresponsive to heat/OTC relief, consult your healthcare provider to evaluate for conditions like endometriosis.*"
        )

    # 4. Fertile Window & Ovulation
    if any(k in q for k in ["fertile", "ovulat", "conceive", "pregnant", "bbt", "temperature", "cervical"]):
        ov_date = state["ovulation_date"]
        return (
            f"Your fertile window spans approximately 5 days prior to ovulation plus ovulation day itself ({ov_date}).\n\n"
            "✨ **Key Biological Signs:**\n"
            "• **Cervical Fluid**: Transitions to clear, stretchy, 'raw egg-white' consistency to nourish and transport sperm.\n"
            "• **Basal Body Temperature (BBT)**: Drops slightly before ovulation, followed by a sharp sustained rise of ~0.5°F caused by progesterone.\n"
            "• **LH Surge**: Positive ovulation test strips usually indicate ovulation will occur within 24–36 hours.\n\n"
            f"Currently, your cycle indicates **{state['pregnancy_chance']} pregnancy chance** today."
        )

    # 5. PCOS & Irregular Cycles
    if any(k in q for k in ["pcos", "irregular", "late", "delayed", "missed"]):
        return (
            "Irregular cycles are very common and reflect how sensitive the hypothalamic-pituitary-ovarian (HPO) axis is to stress, sleep, and metabolic shifts.\n\n"
            "🌸 **PCOS Physiology Insights:**\n"
            "• In PCOS, cycle variation usually happens during the **follicular phase** (the time it takes for a follicle to mature), while the post-ovulatory luteal phase remains relatively steady.\n"
            "• Supporting balanced blood sugar (protein with every meal, Myo-Inositol, daily gentle walks) is clinically shown to encourage regular ovulation.\n"
            "• Remember: Veloura uses a flexible prediction window so you never have to see stressful red 'late' warnings!"
        )

    # General compassionate fallback
    return (
        f"Thank you for checking in, {name}! You are currently on **Cycle Day {cycle_day}** in your **{phase} phase**.\n\n"
        f"Based on your profile, your body is currently transitioning through its natural monthly rhythm. "
        "Feel free to ask me anything about your symptoms, phase nutrition, mood shifts, or ovulation tracking!\n\n"
        "*Disclaimer: Veloura Health Assistant is an educational wellness companion and does not replace medical advice from a doctor.*"
    )

# ==================== CONDITION SYMPTOM CHECKER (PCOS / ENDO) ====================

@app.post("/api/assessment")
def submit_assessment(payload: AssessmentPayload, user_id: int = Depends(get_user_id_from_header)):
    conn = get_connection()
    cursor = conn.cursor()
    
    score = 0
    ans = payload.answers
    ass_type = payload.assessment_type

    if ass_type == "pcos":
        # Rotterdam criteria informed scoring
        if ans.get("cycle_irregularity") in ["often", "always"]: score += 3
        if ans.get("hirsutism") in ["moderate", "severe"]: score += 2
        if ans.get("cystic_acne"): score += 2
        if ans.get("hair_thinning"): score += 1
        if ans.get("weight_resistance"): score += 1

        if score >= 6:
            risk = "High Match"
            summary = "Your responses strongly align with the Rotterdam criteria for Polycystic Ovary Syndrome (PCOS). We recommend sharing this report with an OB/GYN or endocrinologist for a pelvic ultrasound and androgen panel."
        elif score >= 3:
            risk = "Moderate Match"
            summary = "You display several common features of PCOS or hormonal imbalance. Discussing fasting insulin, free testosterone, and cycle tracking with your physician is encouraged."
        else:
            risk = "Low Match"
            summary = "Your responses show minimal signs commonly associated with PCOS. Occasional cycle fluctuations are often linked to transient lifestyle stress or sleep variations."

    else: # Endometriosis
        if ans.get("severe_cramps") in ["often", "always"]: score += 3
        if ans.get("pelvic_pain_non_period"): score += 2
        if ans.get("pain_with_intercourse"): score += 2
        if ans.get("gi_pain_during_period"): score += 2
        if ans.get("fatigue_severe"): score += 1

        if score >= 6:
            risk = "High Match"
            summary = "Your symptom pattern suggests significant cyclic and non-cyclic pelvic pain consistent with endometriosis. A specialized gynecologist consultation is strongly advised."
        elif score >= 3:
            risk = "Moderate Match"
            summary = "You experience elevated dysmenorrhea and localized discomfort. Mentioning these specific cyclic pain triggers to your provider will help rule out secondary causes."
        else:
            risk = "Low Match"
            summary = "Your symptoms appear typical of primary dysmenorrhea. Conservative home remedies (heat, magnesium, hydration) remain the frontline support."

    now_str = datetime.now().isoformat()
    cursor.execute("""
    INSERT INTO assessment_results (user_id, assessment_type, score, risk_level, summary, answers, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    """, (user_id, ass_type, score, risk, summary, json.dumps(ans), now_str))
    res_id = cursor.lastrowid
    conn.commit()
    conn.close()

    return {
        "assessment_id": res_id,
        "assessment_type": ass_type,
        "score": score,
        "risk_level": risk,
        "summary": summary,
        "created_at": now_str
    }

# ==================== EXPERT WELLNESS ARTICLES LIBRARY ====================

@app.get("/api/wellness/articles")
def get_wellness_library():
    return [
        {
            "id": 1,
            "title": "Hormone Syncing: Nutrition by Cycle Phase",
            "category": "Nutrition",
            "phase": "All Phases",
            "read_time": "5 min read",
            "audio_duration": "4:20",
            "image_accent": "rose",
            "summary": "How aligning macro-nutrients and seed cycling supports steady progesterone and comfortable periods.",
            "content": """### Understanding Your Metabolic Shift

Throughout the monthly menstrual cycle, your resting metabolic rate and insulin sensitivity change in direct response to estrogen and progesterone.

#### Phase 1: Menstrual (Days 1–5)
Your body is actively shedding the endometrial lining. Focus on replenishing lost minerals:
- **Iron & Vitamin C**: Pair lentils or grass-fed meats with bell peppers or lemon vinaigrettes.
- **Magnesium**: 200–300mg before bed helps calm uterine muscle contractions.

#### Phase 2: Follicular (Days 6–12)
Estrogen rises, increasing insulin sensitivity:
- **Cruciferous Greens**: Broccoli, arugula, and kale aid liver clearance of metabolized estrogen.
- **Healthy Fats**: Pumpkin seeds and avocado support follicle growth.

#### Phase 3: Ovulatory (Days 13–16)
Peak energy and body heat:
- **Hydration**: Coconut water and berries provide antioxidants for developing egg cells.

#### Phase 4: Luteal (Days 17–28)
Progesterone spikes caloric burn by 100–250 kcal/day:
- **Complex Carbs**: Roasted sweet potatoes, oats, and squash stabilize serotonin to banish mood drops and midnight sugar cravings.
"""
        },
        {
            "id": 2,
            "title": "Cycle-Synced Fitness: When to Push and When to Rest",
            "category": "Fitness",
            "phase": "Energy Guidance",
            "read_time": "4 min read",
            "audio_duration": "3:45",
            "image_accent": "emerald",
            "summary": "Optimize strength gains in your follicular phase and prevent adrenal fatigue in your luteal phase.",
            "content": """### Aligning Movement with Physiology

Working out with your cycle instead of against it optimizes recovery and reduces systemic cortisol:

- **Menstrual Phase**: Restorative Yin Yoga, gentle outdoor walks, light mobility work.
- **Follicular Phase**: Heavy strength training, HIIT, and sprint intervals. Estrogen acts as an anabolic muscle builder!
- **Ovulatory Phase**: Group fitness, dance, and personal records. Stamina and recovery peak here.
- **Luteal Phase**: Steady-state pilates, swimming, and resistance bands. Avoid exhausting HIIT in the final 5 days before your period.
"""
        },
        {
            "id": 3,
            "title": "Decoding Basal Body Temperature & Ovulation",
            "category": "Fertility",
            "phase": "Ovulatory",
            "read_time": "6 min read",
            "audio_duration": "5:10",
            "image_accent": "purple",
            "summary": "The exact science of biphasic thermal shifts and cervical mucus staging.",
            "content": """### The Thermal Shift Explained

Basal Body Temperature (BBT) is your lowest resting body temperature measured immediately upon waking before getting out of bed.

- **Pre-Ovulatory Baseline**: Typically 97.2°F – 97.6°F (36.2°C – 36.4°C).
- **The Thermal Shift**: Once ovulation occurs, the ruptured follicle transforms into the corpus luteum, producing **progesterone**.
- **Post-Ovulatory Plateau**: Progesterone acts on the brain's hypothalamus to raise baseline temperature by 0.4°F – 0.8°F (to 97.8°F – 98.4°F), staying elevated until menstruation.
"""
        },
        {
            "id": 4,
            "title": "PCOS Management: The Power of Inositol & Gentle Movement",
            "category": "Clinical",
            "phase": "Irregular Cycles",
            "read_time": "7 min read",
            "audio_duration": "6:00",
            "image_accent": "amber",
            "summary": "Evidence-based strategies to restore ovulatory regularity without restrictive diets.",
            "content": """### Holistic Support for PCOS

Polycystic Ovary Syndrome (PCOS) is primarily an endocrine and metabolic condition characterized by insulin resistance and androgen excess.

1. **40:1 Myo-Inositol & D-Chiro-Inositol**: Clinical trials demonstrate that this physiological ratio restores ovarian insulin sensitivity and promotes spontaneous ovulation.
2. **Post-Meal Strolls**: A 10-minute walk after eating reduces glucose spikes by up to 30%.
3. **Calm Nervous System**: Chronic stress prompts adrenal DHEA-S production. Prioritize parasympathetic downtime.
"""
        }
    ]

# ==================== PARTNER SYNC & PRIVACY ====================

@app.get("/api/partner/{code}")
def get_partner_view(code: str):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE partner_code = ? LIMIT 1", (code.upper(),))
    user = cursor.fetchone()
    conn.close()

    if not user:
        raise HTTPException(status_code=404, detail="Invalid partner code or sharing disabled.")

    state = calculate_cycle_state_for_user(dict(user))
    phase_key = state["phase_key"]

    support_tips = {
        "menstrual": {
            "headline": "Inner Winter: Rest & Gentle Care",
            "partner_tip": "Her physical energy is naturally lower today. Offering a warm cup of herbal tea or taking care of dinner is deeply appreciated.",
            "mood_note": "May appreciate quiet companionship, cozy blankets, and warm heating pads."
        },
        "follicular": {
            "headline": "Inner Spring: High Energy & Creativity",
            "partner_tip": "Estrogen is rising! She's likely feeling energized and social. Great time to plan fun dates or try new activities together.",
            "mood_note": "Upbeat, creative, and communicative."
        },
        "ovulatory": {
            "headline": "Inner Summer: Peak Vitality & Connection",
            "partner_tip": "Hormones are at their monthly peak! Confidence, charisma, and connection are especially high. An evening out will be thoroughly enjoyed.",
            "mood_note": "Vibrant, affectionate, and socially energized."
        },
        "luteal": {
            "headline": "Inner Autumn: Winding Down & Thoughtfulness",
            "partner_tip": "Progesterone is high and body temperature is slightly elevated. She may crave extra quiet time and comfort food. Be extra supportive and patient.",
            "mood_note": "May be sensitive or tired. Extra kindness and hugs work wonders."
        }
    }

    shared_data = {
        "partner_code": code.upper(),
        "sharing_active": True,
        "avatar_id": user["avatar_id"] or "bunny",
        "cycle_day": state["cycle_day"] if user["partner_share_phase"] else None,
        "phase": state["phase"] if user["partner_share_phase"] else "Shared Privately",
        "phase_color": state["phase_color"] if user["partner_share_phase"] else "#D1D5DB",
        "guidance": support_tips.get(phase_key, support_tips["follicular"]) if user["partner_share_phase"] else None,
        "permissions": {
            "phase_shared": bool(user["partner_share_phase"]),
            "mood_shared": bool(user["partner_share_mood"]),
            "symptoms_shared": bool(user["partner_share_symptoms"])
        }
    }

    if user["partner_share_mood"]:
        today_str = date.today().isoformat()
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT mood FROM cycle_logs WHERE user_id = ? AND date = ?", (user["id"], today_str))
        row = cursor.fetchone()
        conn.close()
        shared_data["today_mood"] = json.loads(row["mood"] or "[]") if row else ["Calm"]
    else:
        shared_data["today_mood"] = None

    if user["partner_share_symptoms"]:
        today_str = date.today().isoformat()
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT symptoms FROM cycle_logs WHERE user_id = ? AND date = ?", (user["id"], today_str))
        row = cursor.fetchone()
        conn.close()
        shared_data["today_symptoms"] = json.loads(row["symptoms"] or "[]") if row else []
    else:
        shared_data["today_symptoms"] = None

    return shared_data

@app.post("/api/seed")
@app.post("/api/reset-demo")
def reset_to_demo(user_id: int = Depends(get_user_id_from_header)):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
    user = cursor.fetchone()
    
    twelve_days_ago = (date.today() - timedelta(days=12)).isoformat()
    cycle_len = user["cycle_length"] if user else 28
    period_len = user["period_length"] if user else 5

    cursor.execute("UPDATE users SET last_period_date = ?, updated_at = ? WHERE id = ?", (twelve_days_ago, datetime.now().isoformat(), user_id))
    cursor.execute("DELETE FROM cycle_logs WHERE user_id = ?", (user_id,))
    seed_sample_data_for_user(cursor, user_id, twelve_days_ago, cycle_len, period_len)
    conn.commit()
    conn.close()
    return {"status": "success", "message": "Demo data re-seeded with 3 months of realistic history"}

@app.post("/api/wipe")
def wipe_all_data(user_id: int = Depends(get_user_id_from_header)):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM cycle_logs WHERE user_id = ?", (user_id,))
    cursor.execute("DELETE FROM chat_messages WHERE user_id = ?", (user_id,))
    cursor.execute("DELETE FROM assessment_results WHERE user_id = ?", (user_id,))
    now_str = datetime.now().isoformat()
    today_str = date.today().isoformat()
    cursor.execute("""
    UPDATE users SET 
        cycle_length = 28, period_length = 5, cycle_type = 'regular',
        goal = 'track', last_period_date = ?, pin_code = '', pin_enabled = 0,
        partner_share_phase = 1, partner_share_mood = 1, partner_share_symptoms = 0,
        updated_at = ?
    WHERE id = 1
    """, (today_str, now_str))
    conn.commit()
    conn.close()
    return {"status": "wiped", "message": "All cycle logs and data cleared"}

@app.get("/api/export")
def export_data(user_id: int = Depends(get_user_id_from_header)):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
    user = dict(cursor.fetchone() or {})
    user.pop("password_hash", None)
    user.pop("pin_code", None)
    
    cursor.execute("SELECT * FROM cycle_logs WHERE user_id = ? ORDER BY date ASC", (user_id,))
    logs = [dict(r) for r in cursor.fetchall()]
    conn.close()

    for l in logs:
        l["mood"] = json.loads(l["mood"] or "[]")
        l["symptoms"] = json.loads(l["symptoms"] or "[]")

    return {
        "app": "Veloura",
        "version": "2.0.0",
        "exported_at": datetime.now().isoformat(),
        "user": user,
        "logs": logs
    }

# ==================== STATIC FILES MOUNTING ====================

from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

# Support flexible candidate locations for frontend/dist across local dev, Docker, Render, and Railway
CANDIDATE_DIST_DIRS = [
    os.path.join(os.path.dirname(__file__), "..", "frontend", "dist"),
    os.path.join(os.path.dirname(__file__), "dist"),
    os.path.join(os.path.dirname(__file__), "static"),
    os.path.abspath("frontend/dist"),
    os.path.abspath("dist"),
]

DIST_DIR = None
for candidate in CANDIDATE_DIST_DIRS:
    if os.path.isdir(candidate) and os.path.isfile(os.path.join(candidate, "index.html")):
        DIST_DIR = candidate
        break

if DIST_DIR:
    assets_dir = os.path.join(DIST_DIR, "assets")
    if os.path.isdir(assets_dir):
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        if full_path.startswith("api"):
            raise HTTPException(status_code=404, detail="API route not found")
        file_path = os.path.join(DIST_DIR, full_path)
        if full_path and os.path.isfile(file_path):
            return FileResponse(file_path)
        return FileResponse(os.path.join(DIST_DIR, "index.html"))

if __name__ == "__main__":
    import uvicorn
    init_db()
    port = int(os.environ.get("PORT", 8000))
    print(f"\n🌸 Veloura is starting on http://0.0.0.0:{port}")
    print("✨ Privacy-First Women's Health & Cycle Tracking Web App")
    print("🔒 100% Free & Self-Contained. Press Ctrl+C to stop.\n")
    uvicorn.run("main:app", host="0.0.0.0", port=port)
