from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import time
import random

app = FastAPI(title="Empathica AI Service")

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class TextRequest(BaseModel):
    text: str

class EmotionResponse(BaseModel):
    emotion: str
    confidence: float
    sentiment: str
    processing_time: float

def analyze_emotion(text: str):
    """Simple keyword-based emotion detection"""
    text_lower = text.lower()
    
    # Emotion keywords
    emotions = {
        'joy': ['happy', 'joy', 'excited', 'wonderful', 'great', 'good', 'love', 'amazing', 'awesome'],
        'sadness': ['sad', 'unhappy', 'depressed', 'lonely', 'grief', 'cry', 'hurt', 'pain'],
        'anger': ['angry', 'mad', 'frustrated', 'annoyed', 'upset', 'hate', 'rage'],
        'fear': ['scared', 'afraid', 'fear', 'worried', 'anxious', 'nervous', 'panic'],
        'stress': ['stress', 'overwhelmed', 'pressure', 'deadline', 'tired', 'exhausted', 'burnout'],
        'love': ['love', 'care', 'affection', 'warm', 'grateful', 'thankful'],
    }
    
    scores = {emotion: 0 for emotion in emotions}
    
    for emotion, keywords in emotions.items():
        for keyword in keywords:
            if keyword in text_lower:
                scores[emotion] += 1
    
    max_score = max(scores.values())
    
    if max_score == 0:
        emotion = 'neutral'
        confidence = 0.5
    else:
        top_emotions = [e for e, s in scores.items() if s == max_score]
        emotion = random.choice(top_emotions) if len(top_emotions) > 1 else top_emotions[0]
        confidence = min(0.9, 0.5 + (max_score * 0.1))
    
    # Determine sentiment
    positive = ['joy', 'love']
    negative = ['sadness', 'anger', 'fear', 'stress']
    
    if emotion in positive:
        sentiment = 'positive'
    elif emotion in negative:
        sentiment = 'negative'
    else:
        sentiment = 'neutral'
    
    return emotion, confidence, sentiment

@app.get("/")
async def root():
    return {"service": "Empathica AI", "status": "running", "version": "1.0.0"}

@app.get("/health")
async def health():
    return {"status": "healthy", "model": "keyword-based", "timestamp": time.time()}

@app.post("/analyze", response_model=EmotionResponse)
async def analyze(request: TextRequest):
    start = time.time()
    
    try:
        emotion, confidence, sentiment = analyze_emotion(request.text)
        
        return EmotionResponse(
            emotion=emotion,
            confidence=confidence,
            sentiment=sentiment,
            processing_time=time.time() - start
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))