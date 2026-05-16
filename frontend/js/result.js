// 成绩页面逻辑
let scoreData = null;

document.addEventListener('DOMContentLoaded', async () => {
    // 鉴权检查
    if (!requireAuth()) return;
    
    // 获取考试 ID
    const urlParams = new URLSearchParams(window.location.search);
    const examId = urlParams.get('exam_id') || storage.get(STORAGE_KEYS.EXAM_ID);
    
    if (!examId) {
        showToast('未找到考试信息', 'error');
        setTimeout(() => {
            window.location.href = '/index.html';
        }, 2000);
        return;
    }
    
    // 显示用户信息
    const user = getCurrentUser();
    if (user) {
        document.getElementById('userName').textContent = user.username;
    }
    
    // 加载成绩
    await loadScore(examId);
    
    // 绑定按钮
    document.getElementById('retryBtn').addEventListener('click', () => {
        window.location.href = '/exam.html';
    });
    
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);
});

// 加载成绩
async function loadScore(examId) {
    showLoading();
    
    try {
        scoreData = await api.getScore(examId);
        renderScore();
    } catch (error) {
        hideLoading();
        showToast(error.message || '加载成绩失败', 'error');
        setTimeout(() => {
            window.location.href = '/exam.html';
        }, 2000);
    } finally {
        hideLoading();
    }
}

// 渲染成绩
function renderScore() {
    // 成绩摘要
    document.getElementById('examTitle').textContent = scoreData.exam_title;
    document.getElementById('userScore').textContent = scoreData.user_score;
    document.getElementById('totalScore').textContent = scoreData.total_score;
    
    const percentage = Math.round((scoreData.user_score / scoreData.total_score) * 100);
    document.getElementById('percentage').textContent = `${percentage}%`;
    
    // 评级与颜色
    let grade = '';
    let gradeColor = '';
    if (percentage >= 90) {
        grade = '优秀';
        gradeColor = 'var(--success-color)';
    } else if (percentage >= 80) {
        grade = '良好';
        gradeColor = 'var(--info-color)';
    } else if (percentage >= 60) {
        grade = '及格';
        gradeColor = 'var(--warning-color)';
    } else {
        grade = '不及格';
        gradeColor = 'var(--danger-color)';
    }
    
    // 更新评级文字颜色
    const gradeElement = document.getElementById('grade');
    gradeElement.textContent = grade;
    gradeElement.style.color = gradeColor;
    
    // 更新圆环进度和颜色
    const circlePath = document.getElementById('scoreCirclePath');
    circlePath.setAttribute('stroke', gradeColor);
    
    // 简单的动画效果
    setTimeout(() => {
        circlePath.setAttribute('stroke-dasharray', `${percentage}, 100`);
    }, 100);
    
    // 提交时间
    const submitTime = new Date(scoreData.submit_time);
    document.getElementById('submitTime').textContent = submitTime.toLocaleString('zh-CN');
    
    // 答题详情
    renderDetails();
}

// 渲染答题详情
function renderDetails() {
    const container = document.getElementById('detailsContainer');
    container.innerHTML = '';
    
    scoreData.detail.forEach((item, index) => {
        const detailCard = createDetailCard(item, index + 1);
        container.appendChild(detailCard);
    });
    
    // 统计
    const correct = scoreData.detail.filter(d => d.is_correct).length;
    const total = scoreData.detail.length;
    document.getElementById('correctCount').textContent = correct;
    document.getElementById('totalCount').textContent = total;
}

// 创建详情卡片
function createDetailCard(item, index) {
    const card = document.createElement('div');
    card.className = 'question-card';
    
    const statusIcon = item.is_correct ? '✅' : '❌';
    const statusText = item.is_correct ? '正确' : '错误';
    const statusClass = item.is_correct ? 'badge-success' : 'badge-danger';
    
    let optionsHtml = '';
    if (item.options && item.options.length > 0) {
        const optionLabels = ['A', 'B', 'C', 'D', 'E', 'F'];
        optionsHtml = '<div class="options" style="margin-top: 12px;">';
        item.options.forEach((option, idx) => {
            const label = optionLabels[idx];
            const isUserAnswer = item.user_answer === label;
            const isCorrect = item.correct_answer === label;
            
            let optionClass = 'option';
            if (isCorrect) {
                optionClass += ' correct';
            } else if (isUserAnswer && !isCorrect) {
                optionClass += ' incorrect';
            }
            
            let annotation = '';
            if (isUserAnswer && isCorrect) {
                annotation = ' ✅';
            } else if (isUserAnswer && !isCorrect) {
                annotation = ' ❌ 你的答案';
            } else if (isCorrect) {
                annotation = ' ✅ 正确答案';
            }
            
            optionsHtml += `
                <div class="${optionClass}">
                    <span>${label}. ${option}${annotation}</span>
                </div>
            `;
        });
        optionsHtml += '</div>';
    } else {
        // 判断题
        optionsHtml = `
            <div style="margin-top: 12px; font-size: 14px;">
                <div>你的答案：<strong>${item.user_answer}</strong></div>
                <div>正确答案：<strong>${item.correct_answer}</strong></div>
            </div>
        `;
    }
    
    card.innerHTML = `
        <div class="question-header">
            <div>
                <span style="font-weight: 600;">第 ${index} 题</span>
                <span class="badge ${statusClass}" style="margin-left: 10px;">${statusIcon} ${statusText}</span>
            </div>
            <div class="question-score">
                ${item.earned_score} / ${item.score} 分
            </div>
        </div>
        <div class="question-content">${item.content}</div>
        ${optionsHtml}
    `;
    
    return card;
}

// 处理登出
async function handleLogout() {
    const confirmed = await showConfirm(
        '确定要退出登录吗？',
        '确认退出'
    );
    
    if (confirmed) {
        await api.logout();
        showToast('已退出登录', 'info');
        setTimeout(() => {
            window.location.href = '/index.html';
        }, 500);
    }
}
