from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pickle
import os
import model as model_script
import warnings

warnings.filterwarnings("ignore", category=UserWarning)

app = FastAPI(title="Pickleball Matchmaking API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

model_path = 'model_data/rf_model_pb.pkl'

if not os.path.exists(model_path):
    model_script.create_and_train_model()

with open(model_path, 'rb') as f:
    clf = pickle.load(f)

class UserProfile(BaseModel):
    name: str
    age: int
    skill: int    # 1 to 5
    comp: int     # 1 to 5
    stamina: int  # 1 to 5

class MatchRequest(BaseModel):
    person1: UserProfile
    person2: UserProfile

@app.post("/api/match")
async def calculate_match(request: MatchRequest):
    p1 = request.person1
    p2 = request.person2
    
    diff_skill = abs(p1.skill - p2.skill)
    diff_comp = abs(p1.comp - p2.comp)
    diff_stamina = abs(p1.stamina - p2.stamina)
    diff_age = abs(p1.age - p2.age)
    
    features = [[diff_skill, diff_comp, diff_stamina, diff_age]]
    
    proba = clf.predict_proba(features)[0]
    match_percentage = round(proba[1] * 100, 1)
    is_match = bool(clf.predict(features)[0])
    
    feedback = []
    if diff_skill == 0:
        feedback.append("Trình độ tương đồng hoàn hảo! Trận đấu sẽ cực kỳ giằng co và hấp dẫn (nhiều pha bóng bền).")
    elif diff_skill == 1:
        feedback.append("Trình độ chênh lệch nhẹ, vẫn có thể đánh giao lưu học hỏi rất tốt.")
    else:
        feedback.append("Trình độ chênh lệch khá nhiều. Có thể một bên sẽ bị ngợp bóng hoặc bên kia thấy nhàm chán.")
        
    if diff_comp <= 1:
        feedback.append("Cả hai có chung mục tiêu ra sân (giải trí hoặc thi đấu), sẽ rất hợp rơ về tâm lý đánh.")
    elif diff_comp >= 3:
        feedback.append("Một người muốn đánh xả stress, một người lại quá máu ăn thua. Dễ xảy ra quạo trên sân!")
        
    if diff_stamina >= 2:
        feedback.append("Chênh lệch thể lực khá rõ. Đánh lâu có thể một bên sẽ bị đuối sức trước.")

    return {
        "person1_name": p1.name,
        "person2_name": p2.name,
        "match_percentage": match_percentage,
        "is_match": is_match,
        "feedback": feedback
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
