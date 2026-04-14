# data_preparation.py
import pandas as pd
import numpy as np
from datasets import load_dataset
import json
from sklearn.model_selection import train_test_split

def prepare_go_emotions_dataset():
    """Load and prepare Go Emotions dataset for emotion classification"""
    
    print("Loading Go Emotions dataset from Hugging Face...")
    
    # Load the dataset
    dataset = load_dataset("go_emotions")
    
    # Map emotion labels to our categories
    emotion_mapping = {
        # Positive emotions
        0: "joy",          # admiration
        1: "joy",          # amusement
        2: "anger",        # anger
        3: "sadness",      # annoyance
        4: "love",         # approval
        5: "neutral",      # caring
        6: "surprise",     # confusion
        7: "sadness",      # curiosity
        8: "sadness",      # desire
        9: "sadness",      # disappointment
        10: "sadness",     # disapproval
        11: "disgust",     # disgust
        12: "fear",        # embarrassment
        13: "joy",         # excitement
        14: "fear",        # fear
        15: "neutral",     # gratitude
        16: "sadness",     # grief
        17: "joy",         # happiness
        18: "love",        # love
        19: "neutral",     # nervousness
        20: "neutral",     # optimism
        21: "neutral",     # pride
        22: "neutral",     # realization
        23: "sadness",     # relief
        24: "sadness",     # remorse
        25: "sadness",     # sadness
        26: "neutral",     # surprise
        27: "neutral",     # neutral
    }
    
    # Process the dataset
    processed_data = []
    
    for split in ['train', 'validation', 'test']:
        for item in dataset[split]:
            text = item['text']
            labels = item['labels']
            
            if labels:  # Only use samples with labels
                # Get primary emotion (first label)
                primary_emotion = emotion_mapping.get(labels[0], "neutral")
                
                # Filter for our target emotions
                target_emotions = ["joy", "sadness", "anger", "fear", "surprise", "love", "neutral", "stress", "anxiety"]
                
                # Map some emotions to our categories
                if primary_emotion == "annoyance":
                    primary_emotion = "anger"
                elif primary_emotion == "disappointment":
                    primary_emotion = "sadness"
                elif primary_emotion in ["nervousness", "fear"]:
                    primary_emotion = "anxiety"
                
                if primary_emotion in target_emotions:
                    processed_data.append({
                        'text': text,
                        'emotion': primary_emotion,
                        'split': split
                    })
    
    # Convert to DataFrame
    df = pd.DataFrame(processed_data)
    
    # Save to CSV
    df.to_csv('data/processed_emotions.csv', index=False)
    
    # Create balanced dataset (optional)
    balanced_data = []
    min_samples = df['emotion'].value_counts().min()
    
    for emotion in df['emotion'].unique():
        emotion_samples = df[df['emotion'] == emotion]
        if len(emotion_samples) > min_samples:
            balanced_data.append(emotion_samples.sample(min_samples, random_state=42))
        else:
            balanced_data.append(emotion_samples)
    
    balanced_df = pd.concat(balanced_data)
    balanced_df.to_csv('data/balanced_emotions.csv', index=False)
    
    print(f"Original dataset size: {len(df)}")
    print(f"Balanced dataset size: {len(balanced_df)}")
    print("Emotion distribution:")
    print(balanced_df['emotion'].value_counts())
    
    return balanced_df

def create_student_specific_dataset():
    """Create or augment dataset with student-specific emotional expressions"""
    
    # Student-specific emotional phrases (you can expand this)
    student_phrases = [
        {"text": "I'm so stressed about this exam tomorrow", "emotion": "stress"},
        {"text": "Can't handle all these assignments", "emotion": "stress"},
        {"text": "Finally finished my project!", "emotion": "joy"},
        {"text": "I feel so lonely in this big university", "emotion": "sadness"},
        {"text": "My professor was so unfair today", "emotion": "anger"},
        {"text": "Worried about my grades", "emotion": "anxiety"},
        {"text": "Made new friends today!", "emotion": "joy"},
        {"text": "Missing home and family", "emotion": "sadness"},
        {"text": "Group project is going well", "emotion": "joy"},
        {"text": "Financial problems are overwhelming", "emotion": "stress"},
        {"text": "I love learning new things", "emotion": "love"},
        {"text": "Surprised by how difficult this course is", "emotion": "surprise"},
        {"text": "Feeling neutral about today", "emotion": "neutral"},
        {"text": "Anxious about the presentation", "emotion": "anxiety"},
        {"text": "Angry at the unfair treatment", "emotion": "anger"},
        {"text": "Scared of failing this semester", "emotion": "fear"},
    ]
    
    student_df = pd.DataFrame(student_phrases)
    student_df.to_csv('data/student_emotions.csv', index=False)
    
    return student_df

if __name__ == "__main__":
    # Create data directory
    import os
    os.makedirs('data', exist_ok=True)
    
    # Prepare datasets
    print("Preparing emotion datasets...")
    balanced_df = prepare_go_emotions_dataset()
    student_df = create_student_specific_dataset()
    
    # Combine datasets
    combined_df = pd.concat([balanced_df, student_df], ignore_index=True)
    combined_df.to_csv('data/combined_emotions.csv', index=False)
    
    print("Dataset preparation complete!")
    print(f"Combined dataset size: {len(combined_df)}")
