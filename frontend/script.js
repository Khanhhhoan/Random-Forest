document.addEventListener('DOMContentLoaded', () => {
    const matchBtn = document.getElementById('match-btn');
    const resultSection = document.getElementById('result-section');
    const matchPercentageEl = document.getElementById('match-percentage');
    const matchStatusEl = document.getElementById('match-status');
    const feedbackListEl = document.getElementById('feedback-list');
    const resultTitle = document.getElementById('result-title');

    matchBtn.addEventListener('click', async () => {
        // Cập nhật UI loading
        matchBtn.innerText = 'Đang phân tích bằng Random Forest... ⏳';
        matchBtn.disabled = true;
        resultSection.classList.add('hidden');

        // Thu thập dữ liệu
        const p1 = {
            name: document.getElementById('p1-name').value || 'Người chơi 1',
            age: parseInt(document.getElementById('p1-age').value) || 25,
            skill: parseInt(document.getElementById('p1-skill').value) || 3,
            comp: parseInt(document.getElementById('p1-comp').value) || 3,
            stamina: parseInt(document.getElementById('p1-stamina').value) || 3,
        };

        const p2 = {
            name: document.getElementById('p2-name').value || 'Người chơi 2',
            age: parseInt(document.getElementById('p2-age').value) || 25,
            skill: parseInt(document.getElementById('p2-skill').value) || 3,
            comp: parseInt(document.getElementById('p2-comp').value) || 3,
            stamina: parseInt(document.getElementById('p2-stamina').value) || 3,
        };

        const payload = {
            person1: p1,
            person2: p2
        };

        try {
            // Gọi API FastAPI
            const response = await fetch('http://localhost:8000/api/match', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) throw new Error('API Error');

            const data = await response.json();

            // Hiển thị kết quả
            resultTitle.innerText = `Kết quả ghép đôi: ${data.person1_name} & ${data.person2_name}`;
            
            // Animation chạy số phần trăm
            animateValue(matchPercentageEl, 0, data.match_percentage, 1500);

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

            // Hiển thị feedback
            feedbackListEl.innerHTML = '';
            data.feedback.forEach(item => {
                const li = document.createElement('li');
                li.innerText = item;
                feedbackListEl.appendChild(li);
            });

            resultSection.classList.remove('hidden');

            // Scroll tới kết quả
            setTimeout(() => {
                resultSection.scrollIntoView({ behavior: 'smooth' });
            }, 100);

        } catch (error) {
            console.error(error);
            alert('Có lỗi xảy ra khi kết nối đến server. Đảm bảo Backend Python đang chạy ở cổng 8000.');
        } finally {
            matchBtn.innerText = 'Ghép cạ ngay 🏓';
            matchBtn.disabled = false;
        }
    });

    // Hàm tạo animation tăng số từ start đến end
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
