import bcrypt
from datetime import datetime, timedelta
from typing import Optional
import secrets


def hash_password(password: str) -> str:
    """密码加密"""
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """验证密码"""
    return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))


def create_token(user_id: int) -> str:
    """创建简单的 token（生产环境应使用 JWT）"""
    # 简化版 token，实际项目应使用 JWT
    return f"token_{user_id}_{secrets.token_urlsafe(16)}"


def verify_token(token: str) -> Optional[int]:
    """验证 token 并返回用户 ID"""
    try:
        if token.startswith("token_"):
            parts = token.split("_")
            if len(parts) >= 2:
                return int(parts[1])
        return None
    except:
        return None
