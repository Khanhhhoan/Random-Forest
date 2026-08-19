import pickle
import os
import sys
from sklearn.tree import export_text
import pandas as pd

sys.stdout.reconfigure(encoding='utf-8')

def export_model_to_text():
    model_path = os.path.join('model_data', 'rf_model_pb.pkl')
    output_path = os.path.join('model_data', 'rf_model_pb_full_inspection.txt')

    if not os.path.exists(model_path):
        print(f"Error: {model_path} not found")
        return

    with open(model_path, 'rb') as f:
        clf = pickle.load(f)

    lines = []
    lines.append('='*80)
    lines.append('THÔNG TIN CHI TIẾT VÀ CẤU TRÚC MÔ HÌNH RANDOM FOREST (rf_model_pb.pkl)')
    lines.append('='*80)
    lines.append('')
    lines.append('1. TỔNG QUAN VỀ MÔ HÌNH')
    lines.append(f' - Loại thuật toán: {type(clf).__name__}')
    lines.append(f' - Số lượng cây quyết định (n_estimators): {len(clf.estimators_)}')
    lines.append(f' - Độ sâu tối đa mỗi cây (max_depth): {clf.max_depth}')
    lines.append(f' - Số đặc trưng đầu vào (n_features_in_): {clf.n_features_in_}')
    lines.append(f' - Các lớp nhãn dự đoán (classes_): {clf.classes_} (0: Không hợp, 1: Hợp cạ)')
    lines.append(f' - Các tham số chi tiết: {clf.get_params()}')
    lines.append('')

    lines.append('2. BẢNG MỨC ĐỘ QUAN TRỌNG CỦA CÁC ĐẶC TRƯNG (FEATURE IMPORTANCES)')
    lines.append('-'*75)
    lines.append(f'{"Tên đặc trưng":<20} | {"Mô tả ý nghĩa":<30} | {"Tỉ lệ (%)":<10}')
    lines.append('-'*75)
    features_desc = {
        'diff_skill': 'Chênh lệch trình độ (1-5)',
        'diff_comp': 'Chênh lệch tính cạnh tranh/ăn thua',
        'diff_stamina': 'Chênh lệch thể lực',
        'diff_age': 'Chênh lệch độ tuổi'
    }
    feat_names = ['diff_skill', 'diff_comp', 'diff_stamina', 'diff_age']
    for feat, imp in zip(feat_names, clf.feature_importances_):
        lines.append(f'{feat:<20} | {features_desc.get(feat, ""):<30} | {imp*100:>6.2f}%')
    lines.append('-'*75)
    lines.append('')

    lines.append('3. CÁC TÌNH HUỐNG DỰ ĐOÁN MẪU (TEST PREDICTIONS)')
    lines.append('-'*85)
    lines.append(f'{"Skill Lệch":<12} | {"Mục tiêu Lệch":<15} | {"Thể lực Lệch":<14} | {"Tuổi Lệch":<10} | {"Xác suất Hợp":<14} | {"Kết luận"}')
    lines.append('-'*85)
    test_cases = [
        ([0, 0, 0, 0], 'Cùng trình độ, cùng mục tiêu, thể lực tốt'),
        ([0, 1, 1, 5], 'Trình độ bằng nhau, lệch nhẹ tuổi & mục tiêu'),
        ([1, 0, 1, 2], 'Lệch 1 bậc trình độ, cùng mục tiêu'),
        ([2, 0, 1, 5], 'Lệch 2 bậc trình độ'),
        ([3, 3, 3, 20], 'Lệch rất nhiều về mọi mặt')
    ]
    for (features, desc) in test_cases:
        proba = clf.predict_proba([features])[0][1] * 100
        pred = 'HỢP CẠ (1)' if clf.predict([features])[0] == 1 else 'LỆCH KÈO (0)'
        lines.append(f'{features[0]:<12} | {features[1]:<15} | {features[2]:<14} | {features[3]:<10} | {proba:>12.1f}% | {pred}')
    lines.append('-'*85)
    lines.append('')

    lines.append('4. CẤU TRÚC CHI TIẾT CÁC CÂY QUYẾT ĐỊNH (DECISION TREES) TRONG MÔ HÌNH')
    lines.append('Dưới đây là luật rẽ nhánh của 5 cây quyết định đầu tiên trong tổng số 100 cây:\n')

    for idx in range(5):
        lines.append('='*70)
        lines.append(f'CÂY QUYẾT ĐỊNH SỐ #{idx+1} / 100')
        lines.append('='*70)
        tree_text = export_text(clf.estimators_[idx], feature_names=feat_names)
        lines.append(tree_text)
        lines.append('')

    with open(output_path, 'w', encoding='utf-8') as f:
        f.write('\n'.join(lines))

    print(f"Đã xuất thành công ra file: {output_path}")

if __name__ == '__main__':
    export_model_to_text()
