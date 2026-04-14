from typing import Dict, List, Optional
from app.models.emotion_model import EmotionClassifier

class EmotionService:
    def __init__(self, classifier: EmotionClassifier):
        self.classifier = classifier
        
    def detect_emotions(self, text: str, language: str = 'en', include_scores: bool = False) -> Dict:
        """Detect emotions in text"""
        result = self.classifier.predict(text)
        
        if not include_scores:
            # Remove raw scores if not requested
            result.pop('scores', None)
            
        return result
    
    def detect_emotions_batch(self, texts: List[str], language: str = 'en') -> List[Dict]:
        """Detect emotions in multiple texts"""
        return self.classifier.predict_batch(texts)
    
    def get_available_emotions(self) -> List[str]:
        """Get list of detectable emotions"""
        return self.classifier.get_available_emotions()
    
    def get_model_status(self) -> Dict:
        """Get model status"""
        return self.classifier.get_model_status()
