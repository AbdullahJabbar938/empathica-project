# prepare_training_data.py
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
import json
import os

os.makedirs("data/processed", exist_ok=True)

print("🧹 PREPARING TRAINING DATA")
print("=" * 50)

# -------------------------------
# Load dataset
# -------------------------------
df = pd.read_csv("data/combined_emotions.csv", encoding='latin1')

# Remove non-printable or weird unicode characters
import re

def clean_text(text):
    if isinstance(text, str):
        # Keep only printable characters
        return re.sub(r'[^\x20-\x7E]+', ' ', text)
    return text

df['text'] = df['text'].apply(clean_text)
print("✅ CSV loaded and cleaned")

print(f"Original samples: {len(df)}")

# Remove missing values
df = df.dropna(subset=['text', 'emotion'])
print(f"After removing NaN: {len(df)}")

# Define target emotions
TARGET_EMOTIONS = ["joy", "sadness", "anger", "fear", "surprise", "love", "neutral", "stress", "anxiety"]

# Filter for target emotions
df = df[df['emotion'].isin(TARGET_EMOTIONS)]
print(f"After filtering target emotions: {len(df)}")

# -------------------------------
# HANDLE EMOTIONS (KEEP ALL, WARN IF FEW)
# -------------------------------
MIN_SAMPLES_PER_CLASS = 10
emotion_counts = df['emotion'].value_counts()

# Identify rare emotions
rare_emotions = emotion_counts[emotion_counts < MIN_SAMPLES_PER_CLASS].index.tolist()
if rare_emotions:
    print(f"⚠️ Warning: These emotions have very few samples: {rare_emotions}")
    print("They will be included, but consider adding more examples for better training.")

# Keep all emotions
valid_emotions = emotion_counts.index.tolist()
df = df[df['emotion'].isin(valid_emotions)]
TARGET_EMOTIONS = valid_emotions

# Map emotions to labels
emotion_to_label = {emotion: idx for idx, emotion in enumerate(TARGET_EMOTIONS)}
label_to_emotion = {idx: emotion for emotion, idx in emotion_to_label.items()}
df['label'] = df['emotion'].map(emotion_to_label)

print("\n📊 Final Distribution:")
print(df['emotion'].value_counts())

# -------------------------------
# BALANCE DATASET
# -------------------------------
print("\n⚖️ Balancing dataset...")
balanced_dfs = []
max_samples = min(2000, df['emotion'].value_counts().max())

for emotion in TARGET_EMOTIONS:
    emotion_df = df[df['emotion'] == emotion]
    n_samples = min(len(emotion_df), max_samples)

    if len(emotion_df) > n_samples:
        balanced_dfs.append(emotion_df.sample(n_samples, random_state=42))
    else:
        balanced_dfs.append(emotion_df)

df_balanced = pd.concat(balanced_dfs)
print(f"Balanced dataset size: {len(df_balanced)}")
print(df_balanced['emotion'].value_counts())

# -------------------------------
# TRAIN / VAL / TEST SPLIT
# -------------------------------
min_class_count = df_balanced['label'].value_counts().min()

if min_class_count < 2:
    # Some classes too small for stratification, skip it
    print("\n⚠️ Some classes are too small for stratified split. Splitting without stratification.")
    train_df, temp_df = train_test_split(df_balanced, test_size=0.3, random_state=42)
    val_df, test_df = train_test_split(temp_df, test_size=0.5, random_state=42)
else:
    # Stratified split
    train_df, temp_df = train_test_split(
        df_balanced,
        test_size=0.3,
        random_state=42,
        stratify=df_balanced['label']
    )
    val_df, test_df = train_test_split(
        temp_df,
        test_size=0.5,
        random_state=42,
        stratify=temp_df['label']
    )

print(f"\n📁 Dataset Split:")
print(f"Training: {len(train_df)} samples")
print(f"Validation: {len(val_df)} samples")
print(f"Testing: {len(test_df)} samples")

# -------------------------------
# SAVE PROCESSED DATA
# -------------------------------
train_df.to_csv("data/processed/train.csv", index=False)
val_df.to_csv("data/processed/val.csv", index=False)
test_df.to_csv("data/processed/test.csv", index=False)

# Save label mappings
mappings = {
    "emotion_to_label": emotion_to_label,
    "label_to_emotion": label_to_emotion,
    "num_classes": len(TARGET_EMOTIONS)
}

with open("data/processed/label_mappings.json", "w") as f:
    json.dump(mappings, f, indent=2)

print("\n✅ Data Preparation Complete!")
print("Files saved to data/processed/")
print(f"- train.csv ({len(train_df)} samples)")
print(f"- val.csv ({len(val_df)} samples)")
print(f"- test.csv ({len(test_df)} samples)")
print(f"- label_mappings.json")
