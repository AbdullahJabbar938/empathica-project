# test_model_accuracy.py
from app.models.emotion_model import EmotionClassifier
import pandas as pd

def test_accuracy_on_validation_set():
    """Test model accuracy on validation data"""
    print("Model Accuracy Testing\n" + "="*50)
    
    # Load the classifier
    classifier = EmotionClassifier()
    
    # Load validation data
    df = classifier.load_data("data/combined_emotions.csv")
    
    # Use validation split
    from sklearn.model_selection import train_test_split
    train_df, val_df = train_test_split(df, test_size=0.2, random_state=42, stratify=df['label'])
    
    # Test on 100 samples
    test_samples = val_df.sample(min(100, len(val_df)), random_state=42)
    
    correct = 0
    total = len(test_samples)
    
    for idx, row in test_samples.iterrows():
        text = row['text']
        true_label = row['emotion']
        
        result = classifier.predict(text)
        predicted_label = result['emotion']
        
        if true_label == predicted_label:
            correct += 1
        
        # Print some examples
        if idx % 20 == 0:
            print(f"  '{text[:40]}...'")
            print(f"    True: {true_label}, Predicted: {predicted_label}, Confidence: {result['confidence']:.3f}")
    
    accuracy = correct / total
    print(f"\nAccuracy on {total} validation samples: {accuracy:.3f}")
    
    # Target: > 85% accuracy
    if accuracy > 0.85:
        print("✓ Model accuracy meets target (> 0.85)")
    else:
        print("⚠ Model accuracy below target (< 0.85)")
    
    return accuracy

if __name__ == "__main__":
    test_accuracy_on_validation_set()