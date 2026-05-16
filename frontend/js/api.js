// API 基础配置
const API_BASE_URL = 'http://localhost:8910';

// 本地存储 key
const STORAGE_KEYS = {
    TOKEN: 'exam_token',
    USER: 'exam_user',
    EXAM_ID: 'exam_id'
};

// ========== 本地存储工具 ==========
const storage = {
    set(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    },
    get(key) {
        const value = localStorage.getItem(key);
        try {
            return value ? JSON.parse(value) : null;
        } catch {
            return value;
        }
    },
    remove(key) {
        localStorage.removeItem(key);
    },
    clear() {
        localStorage.clear();
    }
};

// ========== Token 管理 ==========
function getToken() {
    return storage.get(STORAGE_KEYS.TOKEN);
}

function setToken(token) {
    storage.set(STORAGE_KEYS.TOKEN, token);
}

function removeToken() {
    storage.remove(STORAGE_KEYS.TOKEN);
}

function getCurrentUser() {
    return storage.get(STORAGE_KEYS.USER);
}

function setCurrentUser(user) {
    storage.set(STORAGE_KEYS.USER, user);
}

// ========== HTTP 请求封装 ==========
async function request(url, options = {}) {
    const token = getToken();
    
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
            ...(token && { 'Authorization': `Bearer ${token}` })
        }
    };
    
    const finalOptions = {
        ...defaultOptions,
        ...options,
        headers: {
            ...defaultOptions.headers,
            ...options.headers
        }
    };
    
    try {
        const response = await fetch(`${API_BASE_URL}${url}`, finalOptions);
        
        // 处理 HTTP 错误
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            const errorMessage = errorData.detail || `请求失败 (${response.status})`;
            
            // 401 未授权，跳转登录页
            if (response.status === 401) {
                removeToken();
                window.location.href = '/index.html';
                throw new Error('登录已过期，请重新登录');
            }
            
            throw new Error(errorMessage);
        }
        
        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// ========== API 方法 ==========
const api = {
    // 用户登录
    async login(username, password) {
        const data = await request('/api/login', {
            method: 'POST',
            body: JSON.stringify({ username, password })
        });
        
        // 保存 token 和用户信息
        setToken(data.token);
        setCurrentUser({
            user_id: data.user_id,
            username: data.username,
            role: data.role
        });
        
        return data;
    },
    
    // 用户登出
    async logout() {
        try {
            await request('/api/logout', { method: 'POST' });
        } finally {
            removeToken();
            storage.remove(STORAGE_KEYS.USER);
            storage.remove(STORAGE_KEYS.EXAM_ID);
        }
    },
    
    // 开始考试（获取试题）
    async startExam() {
        const data = await request('/api/exam/start');
        storage.set(STORAGE_KEYS.EXAM_ID, data.exam_id);
        return data;
    },
    
    // 提交考试
    async submitExam(examId, answers) {
        return await request('/api/exam/submit', {
            method: 'POST',
            body: JSON.stringify({
                exam_id: examId,
                answers: answers
            })
        });
    },
    
    // 查询成绩
    async getScore(examId) {
        return await request(`/api/score/${examId}`);
    }
};

// ========== 鉴权检查 ==========
function requireAuth() {
    const token = getToken();
    if (!token) {
        window.location.href = '/index.html';
        return false;
    }
    return true;
}
