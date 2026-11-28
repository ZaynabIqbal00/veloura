import sqlite3
import json
import os
import hashlib
from datetime import datetime, timedelta, date

DB_PATH = os.environ.get("DATABASE_PATH", os.path.join(os.path.dirname(__file__), "veloura.db"))

def hash_password(password: str) -> str:
    return hashlib.sha256(("veloura_salt_" + password).encode("utf-8")).hexdigest()

def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_connection()
    cursor = conn.cursor()

    # Users table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        avatar_id TEXT DEFAULT 'bunny',
        is_premium INTEGER DEFAULT 0,
        goal TEXT DEFAULT 'track',
        cycle_length INTEGER DEFAULT 28,
        period_length INTEGER DEFAULT 5,
        cycle_type TEXT DEFAULT 'regular',
        last_period_date TEXT,
        onboarding_completed INTEGER DEFAULT 1,
        pin_code TEXT DEFAULT '',
        pin_enabled INTEGER DEFAULT 0,
        partner_code TEXT DEFAULT 'VEL782',
        partner_share_phase INTEGER DEFAULT 1,
        partner_share_mood INTEGER DEFAULT 1,
        partner_share_symptoms INTEGER DEFAULT 0,
        daily_assistant_count INTEGER DEFAULT 0,
        last_assistant_date TEXT,
        created_at TEXT,
        updated_at TEXT
    )
    """)

    # Check if cycle_logs needs migration to add user_id
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='cycle_logs'")
    if cursor.fetchone():
        cursor.execute("PRAGMA table_info(cycle_logs)")
        cols = [col[1] for col in cursor.fetchall()]
        if "user_id" not in cols:
            cursor.execute("DROP TABLE cycle_logs")

    # Cycle logs table with user_id
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS cycle_logs (
        user_id INTEGER NOT NULL,
        date TEXT NOT NULL,
        flow TEXT DEFAULT 'none',
        mood TEXT DEFAULT '[]',
        symptoms TEXT DEFAULT '[]',
        discharge TEXT,
        bbt REAL,
        bbt_unit TEXT DEFAULT 'F',
        notes TEXT,
        sexual_activity TEXT DEFAULT 'none',
        ovulation_test TEXT DEFAULT 'not_taken',
        updated_at TEXT,
        PRIMARY KEY (user_id, date)
    )
    """)

    # Chat messages for Veloura Health Assistant
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS chat_messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        sender TEXT NOT NULL,
        text TEXT NOT NULL,
        timestamp TEXT NOT NULL
    )
    """)

    # Condition assessments (PCOS / Endometriosis)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS assessment_results (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        assessment_type TEXT NOT NULL,
        score INTEGER NOT NULL,
        risk_level TEXT NOT NULL,
        summary TEXT NOT NULL,
        answers TEXT NOT NULL,
        created_at TEXT NOT NULL
    )
    """)

    # Legacy profile table backward compatibility migration if exists
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='profile'")
    if cursor.fetchone():
        # Keep profile table or sync it
        pass

    # Ensure demo user exists
    cursor.execute("SELECT * FROM users WHERE email = 'demo@veloura.app'")
    demo_user = cursor.fetchone()
    now_str = datetime.now().isoformat()
    default_last_period = (date.today() - timedelta(days=12)).isoformat()

    if not demo_user:
        cursor.execute("""
        INSERT INTO users (
            name, email, password_hash, avatar_id, is_premium, goal,
            cycle_length, period_length, cycle_type, last_period_date,
            onboarding_completed, pin_code, pin_enabled, partner_code,
            partner_share_phase, partner_share_mood, partner_share_symptoms,
            daily_assistant_count, last_assistant_date, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            'Emma (Demo)', 'demo@veloura.app', hash_password('demo123'),
            'bunny', 1, 'track',
            28, 5, 'regular', default_last_period,
            1, '', 0, 'VEL782',
            1, 1, 0,
            0, date.today().isoformat(), now_str, now_str
        ))
        demo_id = cursor.lastrowid
        conn.commit()

        # Seed demo user logs
        seed_sample_data_for_user(cursor, demo_id, default_last_period, 28, 5)
        conn.commit()
    else:
        # Check if logs exist for demo user
        demo_id = demo_user["id"]
        cursor.execute("SELECT COUNT(*) as cnt FROM cycle_logs WHERE user_id = ?", (demo_id,))
        if cursor.fetchone()["cnt"] == 0:
            seed_sample_data_for_user(cursor, demo_id, default_last_period, 28, 5)
            conn.commit()

    conn.close()

def seed_sample_data_for_user(cursor, user_id, current_last_period_str, cycle_len=28, period_len=5):
    """Generates 3 full realistic cycles leading up to today for a specific user."""
    current_last_period = datetime.strptime(current_last_period_str, "%Y-%m-%d").date()
    today = date.today()

    cycle_starts = [
        current_last_period - timedelta(days=cycle_len * 2),
        current_last_period - timedelta(days=cycle_len),
        current_last_period
    ]

    for cycle_idx, start in enumerate(cycle_starts):
        # 1. Menstrual phase (Days 1 to period_len)
        for d in range(period_len):
            log_date = start + timedelta(days=d)
            if log_date > today:
                continue
            flow = 'heavy' if d == 0 else ('medium' if d in [1, 2] else 'light' if d == 3 else 'spotting')
            symptoms = []
            moods = []
            bbt = 97.4 + (d * 0.05)

            if d in [0, 1]:
                symptoms = ['cramps', 'fatigue', 'backache']
                moods = ['sensitive', 'low_energy']
            elif d == 2:
                symptoms = ['cramps', 'bloating']
                moods = ['calm']
            else:
                symptoms = ['bloating']
                moods = ['calm', 'happy']

            cursor.execute("""
            INSERT OR REPLACE INTO cycle_logs (
                user_id, date, flow, mood, symptoms, discharge, bbt, bbt_unit, notes, sexual_activity, ovulation_test, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                user_id, log_date.isoformat(), flow, json.dumps(moods), json.dumps(symptoms),
                'sticky' if d < 3 else 'dry', round(bbt, 2), 'F',
                'Mild cramping in the morning. Herbal peppermint tea helped a lot.' if d == 0 else '',
                'none', 'not_taken', datetime.now().isoformat()
            ))

        # 2. Follicular phase
        follicular_end = cycle_len - 14
        for d in range(period_len, follicular_end):
            log_date = start + timedelta(days=d)
            if log_date > today:
                continue
            if d % 2 == 0 or d >= follicular_end - 2:
                bbt = 97.3 + (d * 0.02)
                cursor.execute("""
                INSERT OR REPLACE INTO cycle_logs (
                    user_id, date, flow, mood, symptoms, discharge, bbt, bbt_unit, notes, sexual_activity, ovulation_test, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    user_id, log_date.isoformat(), 'none', json.dumps(['happy', 'calm']),
                    json.dumps([]), 'creamy' if d > 8 else 'dry', round(bbt, 2), 'F',
                    'Energy levels feel great today. Went for a brisk run.',
                    'protected' if d > 8 else 'none', 'not_taken', datetime.now().isoformat()
                ))

        # 3. Ovulation / Fertile window
        for d in range(follicular_end, cycle_len - 10):
            log_date = start + timedelta(days=d)
            if log_date > today:
                continue
            is_ovulation_day = (d == follicular_end)
            bbt = 97.2 if is_ovulation_day else 97.9
            cursor.execute("""
            INSERT OR REPLACE INTO cycle_logs (
                user_id, date, flow, mood, symptoms, discharge, bbt, bbt_unit, notes, sexual_activity, ovulation_test, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                user_id, log_date.isoformat(), 'none', json.dumps(['happy']),
                json.dumps(['tender_breasts'] if is_ovulation_day else []),
                'egg_white' if is_ovulation_day else 'creamy', round(bbt, 2), 'F',
                'Peak cervical mucus observed.' if is_ovulation_day else '',
                'unprotected' if is_ovulation_day else 'protected',
                'positive' if is_ovulation_day else 'negative',
                datetime.now().isoformat()
            ))

        # 4. Luteal phase
        for d in range(cycle_len - 10, cycle_len):
            log_date = start + timedelta(days=d)
            if log_date > today:
                continue
            bbt = 98.1 + ((d % 3) * 0.08)
            days_before_next = cycle_len - d
            symptoms = []
            moods = ['calm']
            if days_before_next <= 3:
                symptoms = ['fatigue', 'tender_breasts', 'bloating']
                moods = ['anxious', 'irritable'] if days_before_next == 2 else ['sensitive', 'low_energy']
            elif d % 2 == 1:
                symptoms = ['acne']
                moods = ['happy']

            cursor.execute("""
            INSERT OR REPLACE INTO cycle_logs (
                user_id, date, flow, mood, symptoms, discharge, bbt, bbt_unit, notes, sexual_activity, ovulation_test, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                user_id, log_date.isoformat(), 'none', json.dumps(moods), json.dumps(symptoms),
                'sticky' if days_before_next > 2 else 'dry', round(bbt, 2), 'F',
                'Craving dark chocolate. Resting early tonight.' if days_before_next == 2 else '',
                'none', 'not_taken', datetime.now().isoformat()
            ))

# Keep backward-compatible helper for old code
def seed_sample_data_internal(cursor, current_last_period_str, cycle_len=28, period_len=5):
    seed_sample_data_for_user(cursor, 1, current_last_period_str, cycle_len, period_len)
