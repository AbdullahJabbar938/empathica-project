# analyze_dataset.py
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

print("📊 DATASET ANALYSIS")
print("="*50)

# Load dataset
df = pd.read_csv("data/combined_emotions.csv", encoding="latin1", errors='replace')


def clean_text(text):
    return ''.join([c if 32 <= ord(c) <= 126 else ' ' for c in str(text)])

df['text'] = df['text'].apply(clean_text)

print(f"Total samples: {len(df)}")
print(f"Columns: {df.columns.tolist()}")

# Check emotion distribution
print("\n📈 Emotion Distribution:")
emotion_counts = df['emotion'].value_counts()
print(emotion_counts)

# Visualize
plt.figure(figsize=(10, 6))
emotion_counts.plot(kind='bar')
plt.title('Emotion Distribution in Dataset')
plt.xlabel('Emotion')
plt.ylabel('Count')
plt.xticks(rotation=45)
plt.tight_layout()
plt.savefig('data/emotion_distribution.png')
print("✓ Distribution chart saved to data/emotion_distribution.png")

# Check for missing values
print("\n🔍 Missing Values:")
print(df.isnull().sum())

# Sample texts
print("\n📝 Sample Texts:")
for i in range(min(3, len(df))):
    print(f"{i+1}. {df.iloc[i]['text'][:80]}... → {df.iloc[i]['emotion']}")

# Save analysis report
with open('data/dataset_report.txt', 'w') as f:
    f.write(f"Dataset Analysis Report\n")
    f.write("="*40 + "\n")
    f.write(f"Total samples: {len(df)}\n")
    f.write(f"Unique emotions: {df['emotion'].nunique()}\n")
    f.write(f"Emotions: {', '.join(df['emotion'].unique())}\n\n")
    f.write("Emotion Distribution:\n")
    f.write(emotion_counts.to_string())