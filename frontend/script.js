document.addEventListener('DOMContentLoaded', async () => {
    const matchBtn = document.getElementById('match-btn');
    const resultSection = document.getElementById('result-section');
    const matchPercentageEl = document.getElementById('match-percentage');
    const matchStatusEl = document.getElementById('match-status');
    const feedbackListEl = document.getElementById('feedback-list');
    const resultTitle = document.getElementById('result-title');

    // Tải trước dữ liệu 100 cây quyết định cho chế độ chạy trực tiếp trên Web
    let localForest = null;
    try {
        const res = await fetch('model_trees.json');
        if (res.ok) {
            localForest = await res.json();
        }
    } catch (e) {
        console.log('Local model will be loaded on demand.');
    }

    matchBtn.addEventListener('click', async () => {
        // Cập nhật UI loading
        matchBtn.innerText = 'Đang phân tích bằng Random Forest... ⏳';
        matchBtn.disabled = true;
        resultSection.classList.add('hidden');

        // Thu thập dữ liệu từ giao diện
        const p1 = {
            name: document.getElementById('p1-name').value.trim() || 'Người chơi 1',
            age: parseInt(document.getElementById('p1-age').value) || 25,
            skill: parseInt(document.getElementById('p1-skill').value) || 3,
            comp: parseInt(document.getElementById('p1-comp').value) || 3,
            stamina: parseInt(document.getElementById('p1-stamina').value) || 3,
        };

        const p2 = {
            name: document.getElementById('p2-name').value.trim() || 'Người chơi 2',
            age: parseInt(document.getElementById('p2-age').value) || 25,
            skill: parseInt(document.getElementById('p2-skill').value) || 3,
            comp: parseInt(document.getElementById('p2-comp').value) || 3,
            stamina: parseInt(document.getElementById('p2-stamina').value) || 3,
        };

        const payload = {
            person1: p1,
            person2: p2
        };

        let resultData = null;

        // 1. Thử gọi API Backend (FastAPI)
        const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
        const apiEndpoint = isLocal ? 'http://localhost:8000/api/match' : '/api/match';

        try {
            const response = await fetch(apiEndpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
                signal: AbortSignal.timeout(2500) // Timeout 2.5s nếu backend không phản hồi
            });

            if (response.ok) {
                resultData = await response.json();
            }
        } catch (err) {
            console.log('Backend API không khả dụng, chuyển sang chế độ Random Forest Client-side.');
        }

        // 2. Nếu không gọi được API Backend (ví dụ đang mở trên GitHub Pages tĩnh), chạy trực tiếp AI bằng JS
        if (!resultData) {
            resultData = predictClientSide(p1, p2, localForest);
        }

        // 3. Hiển thị kết quả lên giao diện
        displayResult(resultData);
        matchBtn.innerText = 'Ghép cạ ngay 🏓';
        matchBtn.disabled = false;
    });

    // Hàm dự đoán trực tiếp bằng 100 cây Random Forest trên trình duyệt
    function predictClientSide(p1, p2, forest) {
        const diff_skill = Math.abs(p1.skill - p2.skill);
        const diff_comp = Math.abs(p1.comp - p2.comp);
        const diff_stamina = Math.abs(p1.stamina - p2.stamina);
        const diff_age = Math.abs(p1.age - p2.age);

        const features = [diff_skill, diff_comp, diff_stamina, diff_age];
        let probSum = 0;

        if (forest && Array.isArray(forest)) {
            forest.forEach(treeNodes => {
                let curr = 0;
                while (!treeNodes[curr].leaf) {
                    const featIdx = treeNodes[curr].f;
                    const thresh = treeNodes[curr].t;
                    if (features[featIdx] <= thresh) {
                        curr = treeNodes[curr].l;
                    } else {
                        curr = treeNodes[curr].r;
                    }
                }
                probSum += treeNodes[curr].prob;
            });
        }

        const match_percentage = forest ? +( (probSum / forest.length) * 100 ).toFixed(1) : 75.0;
        const is_match = match_percentage >= 50.0;

        const feedback = [];
        if (diff_skill === 0) {
            feedback.push("Trình độ tương đồng hoàn hảo! Trận đấu sẽ cực kỳ giằng co và hấp dẫn (nhiều pha bóng bền).");
        } else if (diff_skill === 1) {
            feedback.push("Trình độ chênh lệch nhẹ, vẫn có thể đánh giao lưu học hỏi rất tốt.");
        } else {
            feedback.push("Trình độ chênh lệch khá nhiều. Có thể một bên sẽ bị ngợp bóng hoặc bên kia thấy nhàm chán.");
        }

        if (diff_comp <= 1) {
            feedback.push("Cả hai có chung mục tiêu ra sân (giải trí hoặc thi đấu), sẽ rất hợp rơ về tâm lý đánh.");
        } else if (diff_comp >= 3) {
            feedback.push("Một người muốn đánh xả stress, một người lại quá máu ăn thua. Dễ xảy ra quạo trên sân!");
        }

        if (diff_stamina >= 2) {
            feedback.push("Chênh lệch thể lực khá rõ. Đánh lâu có thể một bên sẽ bị đuối sức trước.");
        }

        return {
            person1_name: p1.name,
            person2_name: p2.name,
            match_percentage: match_percentage,
            is_match: is_match,
            feedback: feedback
        };
    }

    function displayResult(data) {
        resultTitle.innerText = `Kết quả ghép đôi: ${data.person1_name} & ${data.person2_name}`;
        
        animateValue(matchPercentageEl, 0, data.match_percentage, 1200);

        if (data.is_match) {
            matchStatusEl.innerText = 'Lên kèo luôn! Đối cứng đây rồi! 🔥';
            matchStatusEl.className = 'match-status success';
            document.querySelector('.score-circle').style.borderColor = '#22c55e';
            matchPercentageEl.style.color = '#22c55e';
        } else {
            matchStatusEl.innerText = 'Kèo này hơi lệch, rủ thêm người đánh cho vui nhé! 😅';
            matchStatusEl.className = 'match-status fail';
            document.querySelector('.score-circle').style.borderColor = '#ef4444';
            matchPercentageEl.style.color = '#ef4444';
        }

        feedbackListEl.innerHTML = '';
        data.feedback.forEach(item => {
            const li = document.createElement('li');
            li.innerText = item;
            feedbackListEl.appendChild(li);
        });

        resultSection.classList.remove('hidden');

        setTimeout(() => {
            resultSection.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    }

    function animateValue(obj, start, end, duration) {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            obj.innerHTML = (progress * (end - start) + start).toFixed(1) + '%';
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }
});
