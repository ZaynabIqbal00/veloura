from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any

class SignUpPayload(BaseModel):
    name: str
    email: str
    password: str

class LoginPayload(BaseModel):
    email: str
    password: str

class PersonalizePayload(BaseModel):
    avatar_id: Optional[str] = "bunny"
    goal: Optional[str] = "track" # track, ttc, perimenopause
    cycle_length: Optional[int] = Field(default=28, ge=18, le=60)
    period_length: Optional[int] = Field(default=5, ge=1, le=14)
    cycle_type: Optional[str] = "regular" # regular, irregular
    last_period_date: Optional[str] = None

class ProfileUpdate(BaseModel):
    name: Optional[str] = None
    avatar_id: Optional[str] = None
    goal: Optional[str] = None
    cycle_length: Optional[int] = Field(default=None, ge=18, le=60)
    period_length: Optional[int] = Field(default=None, ge=1, le=14)
    cycle_type: Optional[str] = None
    last_period_date: Optional[str] = None
    is_premium: Optional[bool] = None
    pin_code: Optional[str] = None
    pin_enabled: Optional[bool] = None
    partner_share_phase: Optional[bool] = None
    partner_share_mood: Optional[bool] = None
    partner_share_symptoms: Optional[bool] = None

class CycleLogCreate(BaseModel):
    date: str # YYYY-MM-DD
    flow: Optional[str] = "none" # none, spotting, light, medium, heavy
    mood: Optional[List[str]] = []
    symptoms: Optional[List[str]] = []
    discharge: Optional[str] = None
    bbt: Optional[float] = None
    bbt_unit: Optional[str] = "F"
    notes: Optional[str] = ""
    sexual_activity: Optional[str] = "none"
    ovulation_test: Optional[str] = "not_taken"

class ChatRequest(BaseModel):
    message: str
    history: Optional[List[Dict[str, str]]] = []

class AssessmentPayload(BaseModel):
    assessment_type: str # 'pcos' or 'endometriosis'
    answers: Dict[str, Any]

class ImportDataPayload(BaseModel):
    profile: Optional[Dict[str, Any]] = None
    logs: Optional[List[Dict[str, Any]]] = None
