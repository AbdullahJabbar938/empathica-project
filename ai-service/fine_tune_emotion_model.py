# fine_tune_emotion_model.py

import os
import torch
import pandas as pd
import numpy as np
from transformers import EvalPrediction
from transformers import (
    DistilBertTokenizer,
    DistilBertForSequenceClassification,
    Trainer,
    TrainingArguments,
    EarlyStoppingCallback
)
from sklearn.metrics import accuracy_score, f1_score, classification_report
from datasets import Dataset
import json
from datetime import datetime
import warnings
warnings.filterwarnings('ignore')

print("🎯 FINE-TUNING DISTILBERT FOR EMOTION CLASSIFICATION")
print("="*60)

# -------------------------------
# Load label mappings (9 emotions)
# -------------------------------
with open("data/processed/label_mappings.json", "r") as f:
    mappings = json.load(f)

emotion_to_label = mappings["emotion_to_label"]
label_to_emotion = {int(k): v for k, v in mappings["label_to_emotion"].items()}
num_labels = mappings["num_classes"]

print(f"Number of emotion classes: {num_labels}")
print(f"Emotions: {list(emotion_to_label.keys())}")

# -------------------------------
# Load datasets
# -------------------------------
print("\n📂 Loading datasets...")
train_df = pd.read_csv("data/processed/train.csv")
val_df = pd.read_csv("data/processed/val.csv")
test_df = pd.read_csv("data/processed/test.csv")

print(f"Training samples: {len(train_df)}")
print(f"Validation samples: {len(val_df)}")
print(f"Test samples: {len(test_df)}")

# -------------------------------
# Initialize tokenizer and model
# -------------------------------
print("\n🤖 Initializing DistilBERT...")
model_name = "distilbert-base-uncased"

tokenizer = DistilBertTokenizer.from_pretrained(model_name)

model = DistilBertForSequenceClassification.from_pretrained(
    model_name,
    num_labels=num_labels,            # now supports 9 emotions
    id2label=label_to_emotion,        # include stress & anxiety
    label2id=emotion_to_label,
    problem_type="single_label_classification"
)

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model.to(device)

print(f"✓ Model: {model_name}")
print(f"✓ Device: {device}")
print(f"✓ Number of parameters: {sum(p.numel() for p in model.parameters()):,}")

# -------------------------------
# Tokenization function
# -------------------------------
def tokenize_function(examples):
    return tokenizer(
        examples['text'],
        padding="max_length",
        truncation=True,
        max_length=256
    )

train_dataset = Dataset.from_pandas(train_df[['text', 'label']])
val_dataset = Dataset.from_pandas(val_df[['text', 'label']])
test_dataset = Dataset.from_pandas(test_df[['text', 'label']])

train_dataset = train_dataset.map(tokenize_function, batched=True)
val_dataset = val_dataset.map(tokenize_function, batched=True)
test_dataset = test_dataset.map(tokenize_function, batched=True)

columns_to_keep = ['input_ids', 'attention_mask', 'label']
train_dataset.set_format(type='torch', columns=columns_to_keep)
val_dataset.set_format(type='torch', columns=columns_to_keep)
test_dataset.set_format(type='torch', columns=columns_to_keep)

print("✓ Datasets prepared")

# -------------------------------
# Define training hyperparameters
# -------------------------------
print("\n⚙️ Setting training parameters...")
num_train_epochs = 5
batch_size = 16
learning_rate = 2e-5

print(f"✓ Number of epochs: {num_train_epochs}")
print(f"✓ Batch size: {batch_size}")
print(f"✓ Learning rate: {learning_rate}")

# -------------------------------
# Metrics function
# -------------------------------
def compute_metrics(p: EvalPrediction):
    preds = np.argmax(p.predictions, axis=1)
    labels = p.label_ids

    accuracy = accuracy_score(labels, preds)
    f1_weighted = f1_score(labels, preds, average="weighted")
    f1_macro = f1_score(labels, preds, average="macro")

    report = classification_report(
        labels,
        preds,
        target_names=list(emotion_to_label.keys()),
        output_dict=True,
        zero_division=0
    )

    metrics = {
        "accuracy": accuracy,
        "f1_weighted": f1_weighted,
        "f1_macro": f1_macro,
    }

    for emotion in emotion_to_label.keys():
        metrics[f"f1_{emotion}"] = report[emotion]["f1-score"]

    return metrics

# -------------------------------
# Training setup
# -------------------------------
timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
output_dir = f"./models/emotion_distilbert_finetuned_{timestamp}"

# Check Transformers version to handle parameter names
try:
    # Try newer parameter names first
    training_args = TrainingArguments(
        output_dir=output_dir,
        num_train_epochs=num_train_epochs,
        per_device_train_batch_size=batch_size,
        per_device_eval_batch_size=batch_size,
        learning_rate=learning_rate,
        warmup_steps=500,
        weight_decay=0.01,
        logging_dir='./logs',
        logging_steps=10,
        eval_strategy="epoch",  # New parameter name
        save_strategy="epoch",   # New parameter name
        load_best_model_at_end=True,
        metric_for_best_model="loss",
        greater_is_better=False,
        push_to_hub=False,
        save_total_limit=2,
        report_to="none",
        disable_tqdm=False,  # Show progress bars
        seed=42
    )
except TypeError:
    # Fall back to older parameter names
    print("⚠️ Using older Transformers parameter names...")
    training_args = TrainingArguments(
        output_dir=output_dir,
        num_train_epochs=num_train_epochs,
        per_device_train_batch_size=batch_size,
        per_device_eval_batch_size=batch_size,
        learning_rate=learning_rate,
        warmup_steps=500,
        weight_decay=0.01,
        logging_dir='./logs',
        logging_steps=10,
        evaluation_strategy="epoch",  # Old parameter name
        save_strategy="epoch",        # Still might work
        load_best_model_at_end=True,
        metric_for_best_model="loss",
        greater_is_better=False,
        push_to_hub=False,
        save_total_limit=2,
        report_to="none",
        disable_tqdm=False,
        seed=42
    )


trainer = Trainer(
    model=model,
    args=training_args,
    train_dataset=train_dataset,
    eval_dataset=val_dataset,
    compute_metrics=compute_metrics,
    callbacks=[EarlyStoppingCallback(early_stopping_patience=3)],
)

# -------------------------------
# Training
# -------------------------------
print("\n🚀 Starting fine-tuning...")
train_result = trainer.train()
print("\n✅ Training completed!")
print(f"Training loss: {train_result.training_loss:.4f}")

# -------------------------------
# Evaluation
# -------------------------------
print("\n📊 Running evaluation...")
val_results = trainer.evaluate()
print(f"✓ Validation completed")

test_results = trainer.evaluate(test_dataset)
print(f"✓ Test completed")

print("\n" + "="*50)
print("📈 EVALUATION RESULTS")
print("="*50)
print(f"Validation Accuracy: {val_results['eval_accuracy']:.4f}")
print(f"Validation F1 (weighted): {val_results['eval_f1_weighted']:.4f}")
print(f"Validation F1 (macro): {val_results['eval_f1_macro']:.4f}")
print("-"*50)
print(f"Test Accuracy: {test_results['eval_accuracy']:.4f}")
print(f"Test F1 (weighted): {test_results['eval_f1_weighted']:.4f}")
print(f"Test F1 (macro): {test_results['eval_f1_macro']:.4f}")

# Print per-emotion F1 scores
print("\n🔬 Per-emotion F1 scores:")
for emotion in emotion_to_label.keys():
    val_f1 = val_results.get(f'eval_f1_{emotion}', 0)
    test_f1 = test_results.get(f'eval_f1_{emotion}', 0)
    print(f"  {emotion.capitalize():12} - Val: {val_f1:.4f} | Test: {test_f1:.4f}")

# -------------------------------
# Save model
# -------------------------------
final_model_path = "./models/emotion_distilbert_finetuned"
model.save_pretrained(final_model_path)
tokenizer.save_pretrained(final_model_path)
print(f"\n✓ Model saved to: {final_model_path}")
print(f"✓ Checkpoint saved to: {output_dir}")

# -------------------------------
# Sample predictions
# -------------------------------
test_texts = [
    "I'm extremely happy about my graduation results!",
    "Feeling very anxious about the final exams tomorrow",
    "Stressed with all the deadlines and assignments",
    "Just a normal day, nothing special",
    "Angry about the unfair grading system",
    "I love learning new things at university",
    "Scared of failing this semester",
    "Surprised by how well I did on the test",
    "Feeling sad and lonely today",
    "Excited to start my new project!",
]

print("\n🔍 Testing sample predictions...")
print("="*60)
results = []
for i, text in enumerate(test_texts, 1):
    inputs = tokenizer(text, return_tensors="pt", padding=True, truncation=True, max_length=256)
    inputs = {k: v.to(device) for k, v in inputs.items()}
    
    with torch.no_grad():
        outputs = model(**inputs)
        predictions = torch.nn.functional.softmax(outputs.logits, dim=-1)
    
    confidence, predicted_class = torch.max(predictions, dim=1)
    emotion = label_to_emotion[predicted_class.item()]
    confidence_score = confidence.item()
    
    # Top 3 predictions
    top_k = 3
    top_indices = torch.topk(predictions[0], top_k).indices
    top_probs = torch.topk(predictions[0], top_k).values
    
    top_predictions = [
        {"emotion": label_to_emotion[idx.item()], "confidence": prob.item()} 
        for idx, prob in zip(top_indices, top_probs)
    ]
    
    results.append({
        "text": text,
        "predicted_emotion": emotion,
        "confidence": confidence_score,
        "top_predictions": top_predictions
    })
    
    # Print formatted results
    print(f"\n{i}. '{text[:50]}{'...' if len(text) > 50 else ''}'")
    print(f"   🎯 Predicted: {emotion.upper()} ({confidence_score:.2%})")
    
    # Top 3 predictions
    top3_str = ', '.join([f"{p['emotion']}: {p['confidence']:.1%}" for p in top_predictions])
    print(f"   📊 Top 3: {top3_str}")

# Save predictions
os.makedirs("results", exist_ok=True)
results_df = pd.DataFrame(results)
results_df.to_csv(f"results/test_predictions_{timestamp}.csv", index=False)
print(f"\n✓ Predictions saved to: results/test_predictions_{timestamp}.csv")

print("\n" + "="*60)
print("✅ FINE-TUNING COMPLETE!")
print(f"📅 Timestamp: {timestamp}")
print("="*60)