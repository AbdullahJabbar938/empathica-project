# optimized_train_fixed.py - Works with older Transformers
import torch
from transformers import DistilBertTokenizer, DistilBertForSequenceClassification, Trainer, TrainingArguments
from datasets import Dataset
import pandas as pd
from sklearn.model_selection import train_test_split
import numpy as np
import warnings
warnings.filterwarnings('ignore')

print("⚡ OPTIMIZED TRAINING - COMPATIBLE VERSION")
print("="*60)

# Load your balanced data
df = pd.read_csv("data/combined_emotions.csv")

# Quick balance - take max 200 per emotion
emotions = ["joy", "sadness", "anger", "fear", "surprise", "love", "neutral", "stress", "anxiety"]
balanced = []

for emotion in emotions:
    subset = df[df['emotion'] == emotion]
    if len(subset) > 200:
        balanced.append(subset.sample(200, random_state=42))
    else:
        # Augment if too few
        needed = 200 - len(subset)
        for i in range(needed):
            text = f"Student feeling {emotion} about university life {i}"
            balanced.append(pd.DataFrame([{'text': text, 'emotion': emotion}]))
        balanced.append(subset)

balanced_df = pd.concat(balanced, ignore_index=True)
print(f"Training on {len(balanced_df)} samples (optimized)")

# Setup
emotion_to_id = {e: i for i, e in enumerate(emotions)}
id_to_emotion = {i: e for e, i in emotion_to_id.items()}

balanced_df['label'] = balanced_df['emotion'].map(emotion_to_id)
train_df, val_df = train_test_split(balanced_df, test_size=0.2, random_state=42, stratify=balanced_df['label'])

print(f"Train: {len(train_df)}, Val: {len(val_df)}")

# Model
tokenizer = DistilBertTokenizer.from_pretrained("distilbert-base-uncased")
model = DistilBertForSequenceClassification.from_pretrained(
    "distilbert-base-uncased",
    num_labels=9,
    id2label=id_to_emotion,
    label2id=emotion_to_id
)

print("✅ Model loaded successfully")

# Datasets
def tokenize(examples):
    return tokenizer(
        examples['text'], 
        padding="max_length", 
        truncation=True, 
        max_length=64
    )

train_ds = Dataset.from_pandas(train_df[['text', 'label']])
val_ds = Dataset.from_pandas(val_df[['text', 'label']])

train_ds = train_ds.map(tokenize, batched=True, batch_size=32)
val_ds = val_ds.map(tokenize, batched=True, batch_size=32)

train_ds.set_format(type='torch', columns=['input_ids', 'attention_mask', 'label'])
val_ds.set_format(type='torch', columns=['input_ids', 'attention_mask', 'label'])

print("✅ Data prepared")

# COMPATIBLE TrainingArguments for older Transformers
try:
    # Try new parameter name first (transformers >= 4.0)
    training_args = TrainingArguments(
        output_dir="./models/optimized_model",
        num_train_epochs=3,
        per_device_train_batch_size=32,
        per_device_eval_batch_size=32,
        warmup_steps=50,
        weight_decay=0.01,
        logging_dir='./logs',
        logging_steps=20,
        evaluation_strategy="epoch",  # New name
        save_strategy="epoch",        # New name
        load_best_model_at_end=True,
        metric_for_best_model="eval_loss",
        greater_is_better=False,
        save_total_limit=1,
        report_to="none",
        learning_rate=2e-5,
        no_cuda=True,  # Force CPU if no GPU
    )
    print("Using newer Transformers API (evaluation_strategy)")
except TypeError:
    # Fallback to old parameter names (transformers < 4.0)
    training_args = TrainingArguments(
        output_dir="./models/optimized_model",
        num_train_epochs=3,
        per_device_train_batch_size=32,
        per_device_eval_batch_size=32,
        warmup_steps=50,
        weight_decay=0.01,
        logging_dir='./logs',
        logging_steps=20,
        eval_strategy="epoch",  # OLD name
        save_strategy="epoch",
        load_best_model_at_end=True,
        metric_for_best_model="eval_loss",
        greater_is_better=False,
        save_total_limit=1,
        report_to="none",
        learning_rate=2e-5,
        no_cuda=True,
    )
    print("Using older Transformers API (eval_strategy)")

def compute_metrics(p):
    predictions, labels = p
    predictions = np.argmax(predictions, axis=1)
    from sklearn.metrics import accuracy_score
    return {"accuracy": accuracy_score(labels, predictions)}

trainer = Trainer(
    model=model,
    args=training_args,
    train_dataset=train_ds,
    eval_dataset=val_ds,
    compute_metrics=compute_metrics,
)

print("🚀 Training optimized model (about 30-60 minutes)...")
print("Steps will show progress as it trains...")

trainer.train()

print("✅ Training complete!")

# Save model
model.save_pretrained("./models/emotion_distilbert_finetuned")
tokenizer.save_pretrained("./models/emotion_distilbert_finetuned")

print("💾 Model saved to: ./models/emotion_distilbert_finetuned")

# Quick test
print("\n🔍 Quick test of the trained model...")
model.eval()

test_texts = [
    "I'm happy about my exam results!",
    "Feeling anxious about the presentation",
    "Stressed with all the assignments",
    "Just a normal day at university",
    "Angry at the unfair grading system",
]

for text in test_texts:
    inputs = tokenizer(text, return_tensors="pt", truncation=True, max_length=64)
    with torch.no_grad():
        outputs = model(**inputs)
        predictions = torch.nn.functional.softmax(outputs.logits, dim=-1)
    
    confidence, predicted_class = torch.max(predictions, dim=1)
    emotion = id_to_emotion[predicted_class.item()]
    
    print(f"\n'{text[:40]}...'")
    print(f"→ {emotion} (confidence: {confidence.item():.3f})")

print("\n" + "="*60)
print("🎯 OPTIMIZED TRAINING COMPLETE!")
print("\nNext steps:")
print("1. Update .env: MODEL_PATH='./models/emotion_distilbert_finetuned'")
print("2. Restart AI service")
print("3. Test with: python test_finetuned_model.py")