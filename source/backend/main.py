import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from transformers import pipeline
model = pipeline("sentiment-analysis", model="cardiffnlp/twitter-xlm-roberta-base-sentiment")

import secrets
from fastapi import Depends, HTTPException
from fastapi.security import APIKeyHeader

api_key_header = APIKeyHeader(name="X-API-Key", auto_error=False)

def check_key(key: str | None = Depends(api_key_header)):
    if not key or not secrets.compare_digest(key.encode(), os.environ["API_KEY"].encode()):
        raise HTTPException(401, "Invalid API key")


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

@app.get("/api/sentiment", dependencies=[Depends(check_key)])
def analyze_sentiment(text: str):
    result = model(text)

    sentiment = result[0]["label"]
    score = result[0]["score"]

    print(sentiment)

    return {"text": text, "sentiment": sentiment, "score": score}