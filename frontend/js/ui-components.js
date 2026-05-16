// SVG 图标定义
const ICONS = {
    success: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" /></svg>',
    error: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>',
    info: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>',
    warning: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>',
    question: '<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>'
};

// ========== Toast 提示组件 ==========
function showToast(message, type = 'info', title = '') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const titles = {
        success: title || '成功',
        error: title || '错误',
        info: title || '提示',
        warning: title || '警告'
    };
    
    toast.innerHTML = `
        <div class="toast-icon">${ICONS[type]}</div>
        <div class="toast-content">
            <div class="toast-title">${titles[type]}</div>
            <div class="toast-message">${message}</div>
        </div>
    `;
    
    document.body.appendChild(toast);
    
    // 3秒后自动消失
    setTimeout(() => {
        toast.classList.add('hiding');
        setTimeout(() => {
            if (document.body.contains(toast)) {
                document.body.removeChild(toast);
            }
        }, 300);
    }, 3000);
}

// ========== Modal 弹窗组件 ==========
function showModal(options) {
    const {
        title = '提示',
        message = '',
        type = 'info', // success, error, warning, info, question
        confirmText = '确定',
        cancelText = '取消',
        onConfirm = () => {},
        onCancel = () => {},
        showCancel = true
    } = options;
    
    return new Promise((resolve) => {
        const overlay = document.createElement('div');
        overlay.className = 'modal-overlay';
        
        // 确定图标类型
        let iconHtml = ICONS[type] || ICONS.info;
        
        overlay.innerHTML = `
            <div class="modal">
                <div class="modal-header">
                    <div class="modal-icon ${type}">${iconHtml}</div>
                    <div class="modal-title">${title}</div>
                </div>
                <div class="modal-message">${message}</div>
                <div class="modal-actions">
                    ${showCancel ? `<button class="btn btn-secondary" data-action="cancel">${cancelText}</button>` : ''}
                    <button class="btn btn-primary" data-action="confirm">${confirmText}</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(overlay);
        document.body.style.overflow = 'hidden';
        
        // 事件处理
        const handleClose = (result) => {
            // 添加退出动画
            overlay.style.opacity = '0';
            overlay.querySelector('.modal').style.transform = 'scale(0.95)';
            overlay.querySelector('.modal').style.opacity = '0';
            
            setTimeout(() => {
                if (document.body.contains(overlay)) {
                    document.body.removeChild(overlay);
                }
                document.body.style.overflow = '';
                resolve(result);
                if (result) onConfirm(); else onCancel();
            }, 200); // 等待过渡结束
        };
        
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) handleClose(false);
        });
        
        overlay.querySelector('[data-action="confirm"]')?.addEventListener('click', () => handleClose(true));
        overlay.querySelector('[data-action="cancel"]')?.addEventListener('click', () => handleClose(false));
    });
}

// ========== 确认对话框（简化版） ==========
function showConfirm(message, title = '确认') {
    return showModal({
        title,
        message,
        type: 'question',
        confirmText: '确定',
        cancelText: '取消',
        showCancel: true
    });
}

// ========== 警告对话框 ==========
function showAlert(message, title = '提示') {
    return showModal({
        title,
        message,
        type: 'info',
        confirmText: '知道了',
        showCancel: false
    });
}

// ========== Loading 加载组件 (单例模式解决闪屏) ==========
let loadingOverlay = null;

function ensureLoadingOverlay() {
    if (!loadingOverlay) {
        loadingOverlay = document.createElement('div');
        loadingOverlay.className = 'loading-overlay';
        loadingOverlay.innerHTML = '<div class="loading-spinner"></div>';
        document.body.appendChild(loadingOverlay);
    }
    return loadingOverlay;
}

function showLoading() {
    const overlay = ensureLoadingOverlay();
    overlay.style.display = 'flex'; // 先显示
    // 强制重绘
    overlay.offsetHeight; 
    overlay.classList.add('visible'); // 再添加 opacity 动画
    document.body.style.overflow = 'hidden';
}

function hideLoading() {
    if (loadingOverlay) {
        loadingOverlay.classList.remove('visible');
        document.body.style.overflow = '';
        
        // 等待动画结束后隐藏 display
        setTimeout(() => {
            if (!loadingOverlay.classList.contains('visible')) {
                loadingOverlay.style.display = 'none';
            }
        }, 300);
    }
}

// ========== 表单验证 ==========
function validateForm(formData) {
    const errors = {};
    
    for (const [key, value] of Object.entries(formData)) {
        const trimmedValue = String(value).trim();
        
        if (!trimmedValue) {
            errors[key] = `${key === 'username' ? '用户名' : '密码'}不能为空`;
        }
    }
    
    return errors;
}

function showFieldError(fieldName, message) {
    const input = document.querySelector(`[name="${fieldName}"]`);
    if (!input) return;
    
    input.classList.add('error');
    
    // 移除旧的错误消息
    const oldError = input.parentElement.querySelector('.error-message');
    if (oldError) {
        oldError.remove();
    }
    
    // 添加错误消息
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.innerHTML = `⚠️ ${message}`;
    input.parentElement.appendChild(errorDiv);
    
    // 输入时清除错误
    input.addEventListener('input', () => {
        input.classList.remove('error');
        errorDiv.remove();
    }, { once: true });
}

function clearFieldErrors() {
    document.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
    document.querySelectorAll('.error-message').forEach(el => el.remove());
}
