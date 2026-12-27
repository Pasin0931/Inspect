import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from transformers import pipeline
model = pipeline("sentiment-analysis", model="cardiffnlp/twitter-xlm-roberta-base-sentiment")

import secrets
import time
from collections import Counter
from threading import Lock
from fastapi import Depends, Header, HTTPException, Query, Request
from fastapi.security import APIKeyHeader

MAX_LENGTH = 1000

api_key_header = APIKeyHeader(name="X-API-Key", auto_error=False)

def check_key(key: str | None = Depends(api_key_header)):
    if not key or not secrets.compare_digest(key.encode(), os.environ["API_KEY"].encode()):
        raise HTTPException(401, "Invalid API key")

RATE_LIMIT = 20
hits = Counter()
current_minute = 0
hits_lock = Lock()

def rate_limit(request: Request, x_client_ip: str | None = Header(None)):
    global current_minute

    ip = x_client_ip or request.client.host
    now = time.time()

    with hits_lock:
        if int(now // 60) != current_minute:
            current_minute = int(now // 60)
            hits.clear()
        hits[ip] += 1
        blocked = hits[ip] > RATE_LIMIT

    if blocked:
        raise HTTPException(429, "Too many requests", headers={"Retry-After": str(60 - int(now % 60))})


app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.getenv("FRONTEND_URL", "http://localhost:3000")],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "Hello World"}

@app.get("/api/sentiment", dependencies=[Depends(check_key), Depends(rate_limit)])
def analyze_sentiment(text: str = Query(min_length=1, max_length=MAX_LENGTH)):
    result = model(text, truncation=True, max_length=512)

    sentiment = result[0]["label"]
    score = result[0]["score"]

    print(sentiment)

    return {"text": text, "sentiment": sentiment, "score": score}