# quick_model_test.py
import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

print("🔧 QUICK MODEL TEST - READY FOR AFTER TRAINING")
print("="*60)

test_cases = [
    ("I'm extremely happy about my exam results!", "joy"),
    ("Feeling very anxious about the presentation", "anxiety"),
    ("Stressed with all the university assignments", "stress"),
    ("Just a normal day at campus", "neutral"),
    ("Angry about the unfair grading system", "anger"),
    ("I love learning new things in class", "love"),
    ("Scared of failing this semester", "fear"),
    ("Surprised by the test results", "surprise"),
    ("Feeling sad and lonely away from home", "sadness"),
]

print(f"Test cases prepared: {len(test_cases)}")
print("\nOnce training completes, run:")
print("python test_finetuned_model.py")
print("\nExpected results:")
print("- Confidence > 0.5")
print("- Correct emotion predictions")
print("- Working sentiment analysis")
print("\nThen test API integration:")
print("python test_ai_service_complete.py")
