// 登录页面逻辑
document.addEventListener('DOMContentLoaded', () => {
    // 检查是否已登录
    const token = getToken();
    if (token) {
        window.location.href = '/exam.html';
        return;
    }
    
    const loginForm = document.getElementById('loginForm');
    const loginBtn = document.getElementById('loginBtn');
    
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // 清除之前的错误
        clearFieldErrors();
        
        // 获取表单数据
        const formData = {
            username: document.getElementById('username').value.trim(),
            password: document.getElementById('password').value.trim()
        };
        
        // 验证表单
        const errors = validateForm(formData);
        if (Object.keys(errors).length > 0) {
            for (const [field, message] of Object.entries(errors)) {
                showFieldError(field, message);
            }
            return;
        }
        
        // 禁用按钮，显示加载状态
        loginBtn.disabled = true;
        loginBtn.innerHTML = '<div class="loading"></div> 登录中...';
        
        try {
            // 调用登录 API
            const result = await api.login(formData.username, formData.password);
            
            // 登录成功
            showToast(`欢迎回来，${result.username}！`, 'success', '登录成功');
            
            // 延迟跳转，让用户看到成功提示
            setTimeout(() => {
                window.location.href = '/exam.html';
            }, 800);
            
        } catch (error) {
            // 登录失败
            showToast(error.message || '登录失败，请检查用户名和密码', 'error', '登录失败');
            
            // 恢复按钮状态
            loginBtn.disabled = false;
            loginBtn.textContent = '登录';
        }
    });
    
    // 回车登录
    document.getElementById('password').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            loginForm.dispatchEvent(new Event('submit'));
        }
    });
});
