import pandas as pd
from sklearn.ensemble import RandomForestClassifier
import pickle
import os
import random
import sys

sys.stdout.reconfigure(encoding='utf-8')

def create_and_train_model():
    """
    Tạo dữ liệu mock Pickleball và huấn luyện Random Forest.
    """
    print("Creating mock data for Pickleball...")
    data = []
    for _ in range(2000):
        diff_skill = random.randint(0, 4) # 1-5 scale (1.0 to 5.0)
        diff_comp = random.randint(0, 4)  # 1-5 scale (Casual to Pro)
        diff_stamina = random.randint(0, 4) # 1-5 scale (Low to High)
        diff_age = random.randint(0, 40)
        
        # Rule ngầm định: Skill quan trọng nhất. Nếu chênh skill > 1 thì rất khó hợp.
        score = 0
        
        # Skill
        if diff_skill == 0: score += 4
        elif diff_skill == 1: score += 2
        elif diff_skill >= 2: score -= 3
        
        # Competitiveness
        if diff_comp <= 1: score += 2
        elif diff_comp == 2: score += 1
        else: score -= 1
        
        # Stamina
        if diff_stamina <= 1: score += 1
        
        # Age
        if diff_age <= 10: score += 1
        
        score += random.choice([-1, 0, 1])
        
        target = 1 if score >= 5 else 0
        data.append([diff_skill, diff_comp, diff_stamina, diff_age, target])
        
    df = pd.DataFrame(data, columns=['diff_skill', 'diff_comp', 'diff_stamina', 'diff_age', 'target'])
    
    print("Training Random Forest model for Pickleball...")
    X = df[['diff_skill', 'diff_comp', 'diff_stamina', 'diff_age']]
    y = df['target']
    
    clf = RandomForestClassifier(n_estimators=100, max_depth=5, random_state=42)
    clf.fit(X, y)
    
    os.makedirs('model_data', exist_ok=True)
    with open('model_data/rf_model_pb.pkl', 'wb') as f:
        pickle.dump(clf, f)
        
    print("Model trained and saved to model_data/rf_model_pb.pkl")

if __name__ == "__main__":
    create_and_train_model()
