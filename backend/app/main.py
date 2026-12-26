import time
import os
import bcrypt
from typing import Optional
from fastapi import FastAPI, Depends, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy.orm import Session
from sqlalchemy import text, func
from app.database import engine, Base, get_db
from app.models import RequestLog, User
from app.schemas import ChatRequest, ChatResponse
from app.cache import semantic_cache
from app.router import select_route
from app.providers import call_with_fallback

Base.metadata.create_all(bind=engine)
# Purani table mein safely naya column add karne ke liye
with engine.begin() as conn:
    conn.execute(
        text("ALTER TABLE request_logs ADD COLUMN IF NOT EXISTS user_email VARCHAR(150) NOT NULL DEFAULT 'anonymous'")
    )

# Authorization Guard: Har protected endpoint par yeh chalega
def get_current_user_email(x_user_email: Optional[str] = Header(default=None)) -> str:
    if not x_user_email or not x_user_email.strip():
        raise HTTPException(status_code=401, detail="Unauthorized: Login required.")
    return x_user_email.strip().lower()

app = FastAPI(title="Relay LLM Gateway", version="1.0.0")

allowed_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in allowed_origins],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    return {
        "status": "ok",
        "service": "Relay LLM Gateway",
        "database": "connected",
    }


@app.post("/v1/chat/completions", response_model=ChatResponse)
async def chat_completions(
    request: ChatRequest,
    user_email: str = Depends(get_current_user_email),
    db: Session = Depends(get_db),
):
    start_time = time.perf_counter()
    user_prompt = request.messages[-1].content

    cache_hit = False
    fallback_used = False

    cached = None
    if not request.bypass_cache:
        cached = await semantic_cache.lookup(user_prompt)

    if cached:
        cache_hit = True
        answer = cached["answer"]
        provider_used = cached["provider"]
        model_used = cached["model_used"]
        route_type = cached["route_type"]
    else:
        route_type, chain = select_route(user_prompt)
        answer, provider_used, model_used, fallback_used = await call_with_fallback(
            chain=chain,
            messages=request.messages,
            temperature=request.temperature,
        )

        if not request.bypass_cache:
            await semantic_cache.store(
                prompt=user_prompt,
                answer=answer,
                provider=provider_used,
                model_used=model_used,
                route_type=route_type,
            )

    latency_ms = round((time.perf_counter() - start_time) * 1000, 2)

    # Ab har log ke saath user_email save hoga
    log_entry = RequestLog(
        user_email=user_email,
        prompt=user_prompt,
        answer=answer,
        provider=provider_used,
        model_used=model_used,
        route_type=route_type,
        cache_hit=cache_hit,
        fallback_used=fallback_used,
        latency_ms=latency_ms,
    )
    db.add(log_entry)
    db.commit()

    return ChatResponse(
        answer=answer,
        provider=provider_used,
        model_used=model_used,
        route_type=route_type,
        cache_hit=cache_hit,
        fallback_used=fallback_used,
        latency_ms=latency_ms,
    )


@app.get("/stats")
def get_stats(
    user_email: str = Depends(get_current_user_email),
    db: Session = Depends(get_db),
):
    base_query = db.query(RequestLog).filter(RequestLog.user_email == user_email)

    total = base_query.count()
    cache_hits = base_query.filter(RequestLog.cache_hit == True).count()
    fallbacks = base_query.filter(RequestLog.fallback_used == True).count()
    avg_latency = (
        db.query(func.avg(RequestLog.latency_ms))
        .filter(RequestLog.user_email == user_email)
        .scalar()
        or 0.0
    )

    hit_rate = round((cache_hits / total) * 100, 2) if total > 0 else 0.0

    return {
        "total_requests": total,
        "cache_hits": cache_hits,
        "cache_hit_rate_percent": hit_rate,
        "fallbacks_triggered": fallbacks,
        "avg_latency_ms": round(float(avg_latency), 2),
    }


@app.get("/logs")
def get_logs(
    limit: int = 20,
    user_email: str = Depends(get_current_user_email),
    db: Session = Depends(get_db),
):
    logs = (
        db.query(RequestLog)
        .filter(RequestLog.user_email == user_email)
        .order_by(RequestLog.created_at.desc())
        .limit(limit)
        .all()
    )
    return [
        {
            "id": log.id,
            "prompt": log.prompt,
            "answer": log.answer,
            "provider": log.provider,
            "model_used": log.model_used,
            "route_type": log.route_type,
            "cache_hit": log.cache_hit,
            "fallback_used": log.fallback_used,
            "latency_ms": log.latency_ms,
            "created_at": log.created_at.isoformat() if log.created_at else None,
        }
        for log in logs
    ]


class SignupRequest(BaseModel):
    name: str
    email: str
    password: str


class LoginRequest(BaseModel):
    email: str
    password: str


@app.post("/auth/signup")
def signup(req: SignupRequest, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == req.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Yeh email pehle se registered hai.")

    hashed = bcrypt.hashpw(req.password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

    new_user = User(name=req.name, email=req.email, hashed_password=hashed)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {"id": new_user.id, "name": new_user.name, "email": new_user.email}


@app.post("/auth/login")
def login(req: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == req.email).first()
    if not user:
        raise HTTPException(status_code=401, detail="Galat email ya password.")

    is_valid = bcrypt.checkpw(
        req.password.encode("utf-8"),
        user.hashed_password.encode("utf-8"),
    )
    if not is_valid:
        raise HTTPException(status_code=401, detail="Galat email ya password.")

    return {"id": user.id, "name": user.name, "email": user.email}