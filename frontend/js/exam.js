// 考试页面逻辑
let examData = null;
let userAnswers = {};

document.addEventListener('DOMContentLoaded', async () => {
    // 鉴权检查
    if (!requireAuth()) return;
    
    // 显示用户信息
    const user = getCurrentUser();
    if (user) {
        document.getElementById('userName').textContent = user.username;
    }
    
    // 加载考试
    await loadExam();
    
    // 绑定提交按钮
    document.getElementById('submitBtn').addEventListener('click', handleSubmit);
    
    // 绑定登出按钮
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);
});

// 加载考试
async function loadExam() {
    showLoading();
    
    try {
        examData = await api.startExam();
        renderExam();
        showToast('考试加载成功，请认真作答！', 'success');
    } catch (error) {
        showToast(error.message || '加载考试失败', 'error');
        setTimeout(() => {
            window.location.href = '/index.html';
        }, 2000);
    } finally {
        hideLoading();
    }
}

// 渲染考试
function renderExam() {
    document.getElementById('examTitle').textContent = examData.title;
    document.getElementById('totalScore').textContent = examData.total_score;
    document.getElementById('questionCount').textContent = examData.questions.length;
    
    const container = document.getElementById('questionsContainer');
    container.innerHTML = '';
    
    examData.questions.forEach((question, index) => {
        const questionCard = createQuestionCard(question, index + 1);
        container.appendChild(questionCard);
    });
}

// 创建试题卡片
function createQuestionCard(question, index) {
    const card = document.createElement('div');
    card.className = 'question-card';
    card.dataset.questionId = question.question_id;
    
    const typeLabel = question.question_type === 'single' ? '选择题' : '判断题';
    
    card.innerHTML = `
        <div class="question-header">
            <div>
                <span class="question-type">${typeLabel}</span>
                <span style="margin-left: 10px; font-weight: 600;">第 ${index} 题</span>
            </div>
            <div class="question-score">${question.score} 分</div>
        </div>
        <div class="question-content">${question.content}</div>
        <div class="options" id="options-${question.question_id}">
            ${renderOptions(question)}
        </div>
    `;
    
    return card;
}

// 渲染选项
function renderOptions(question) {
    if (!question.options) return '';
    
    const optionLabels = ['A', 'B', 'C', 'D', 'E', 'F'];
    
    return question.options.map((option, index) => {
        const label = optionLabels[index];
        return `
            <label class="option" data-value="${label}">
                <input 
                    type="radio" 
                    name="question-${question.question_id}" 
                    value="${label}"
                    onchange="handleAnswerChange(${question.question_id}, '${label}')"
                >
                <span>${label}. ${option}</span>
            </label>
        `;
    }).join('');
}

// 处理答案变化
function handleAnswerChange(questionId, answer) {
    userAnswers[questionId] = answer;
    
    // 更新选项样式
    const options = document.querySelectorAll(`#options-${questionId} .option`);
    options.forEach(option => {
        if (option.dataset.value === answer) {
            option.classList.add('selected');
        } else {
            option.classList.remove('selected');
        }
    });
    
    // 更新答题进度
    updateProgress();
}

// 更新答题进度
function updateProgress() {
    const total = examData.questions.length;
    const answered = Object.keys(userAnswers).length;
    document.getElementById('answeredCount').textContent = answered;
}

// 处理提交
async function handleSubmit() {
    // 检查是否全部作答
    const total = examData.questions.length;
    const answered = Object.keys(userAnswers).length;
    
    if (answered < total) {
        const confirmed = await showConfirm(
            `您还有 ${total - answered} 题未作答，确定要提交吗？`,
            '确认提交'
        );
        if (!confirmed) return;
    } else {
        const confirmed = await showConfirm(
            '确定要提交答卷吗？提交后将无法修改。',
            '确认提交'
        );
        if (!confirmed) return;
    }
    
    // 提交答案
    showLoading();
    
    try {
        // 转换答案格式为字符串键
        const formattedAnswers = {};
        for (const [key, value] of Object.entries(userAnswers)) {
            formattedAnswers[String(key)] = value;
        }
        
        const result = await api.submitExam(examData.exam_id, formattedAnswers);
        
        showToast('提交成功！正在跳转到成绩页面...', 'success');
        
        // 保存成绩到本地存储（用于成绩页面展示）
        storage.set('latest_score', result);
        
        setTimeout(() => {
            window.location.href = `/result.html?exam_id=${examData.exam_id}`;
        }, 1000);
        
    } catch (error) {
        hideLoading();
        showToast(error.message || '提交失败，请重试', 'error');
    }
}

// 处理登出
async function handleLogout() {
    const confirmed = await showConfirm(
        '确定要退出登录吗？未提交的答案将丢失。',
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
