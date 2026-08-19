# 🏓 Pickleball Matchmaker - AI Matchmaking với Random Forest

Ứng dụng ghép cạ/tìm đối thủ chơi **Pickleball** phù hợp dựa trên thuật toán Học máy **Random Forest Classifier** (Scikit-Learn) và **FastAPI Backend**.

---

## 🌟 Giới thiệu bài toán
Trong bộ môn Pickleball, việc ghép 2 người chơi quá chênh lệch về trình độ (Kỹ năng) hoặc tâm lý (Vui vẻ vs Ăn thua) sẽ làm trận đấu bị giảm tính hấp dẫn. Hệ thống này sử dụng mô hình học máy để dự đoán độ tương thích (%) và đưa ra lời khuyên chi tiết trước khi ra sân.

---

## 🏗️ Kiến trúc hệ thống

```
random_forest_matchmaking/
├── backend/
│   ├── main.py              # FastAPI Web API
│   ├── model.py             # Script tạo mock data & huấn luyện Random Forest
│   ├── export_model_text.py # Script xuất chi tiết cấu trúc 100 cây quyết định
│   ├── requirements.txt     # Các thư viện Python cần thiết
│   └── model_data/          # Chứa file mô hình đã huấn luyện (.pkl)
├── frontend/
│   ├── index.html           # Giao diện ứng dụng
│   ├── style.css            # Thiết kế giao diện hiện đại
│   └── script.js            # Xử lý logic gọi API & animation kết quả
├── .gitignore
└── README.md
```

---

## 🤖 Chi tiết thuật toán Random Forest

* **Thuật toán:** `RandomForestClassifier` (`n_estimators = 100`, `max_depth = 5`)
* **Đặc trưng đầu vào (Input Features):**
  * `diff_skill`: Chênh lệch trình độ (chiếm **67.79%** độ quan trọng).
  * `diff_comp`: Chênh lệch tính cạnh tranh/tâm lý (chiếm **24.53%** độ quan trọng).
  * `diff_stamina`: Chênh lệch thể lực (chiếm **3.30%** độ quan trọng).
  * `diff_age`: Chênh lệch độ tuổi (chiếm **4.37%** độ quan trọng).
* **Kết quả đầu ra:**
  * Xác suất tương thích (`%` từ $0\%$ đến $100\%$).
  * Nhãn phân loại: `1` (Hợp cạ) hoặc `0` (Lệch kèo).

---

## 🚀 Hướng dẫn cài đặt & Chạy ứng dụng

### 1. Cài đặt thư viện Backend
```bash
cd backend
pip install -r requirements.txt
```

### 2. Khởi chạy Backend Server (FastAPI)
```bash
python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```
* Swagger API Documentation: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

### 3. Khởi chạy Frontend
Mở file `frontend/index.html` trực tiếp trên trình duyệt hoặc dùng Live Server / Python HTTP server:
```bash
# Chạy server frontend ở cổng 5500
python -m http.server 5500 --directory frontend
```
Truy cập: [http://localhost:5500](http://localhost:5500)
