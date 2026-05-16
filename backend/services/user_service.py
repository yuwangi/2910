from sqlalchemy.orm import Session
from models import User
from utils.auth import verify_password, create_token
from typing import Optional, Tuple


def authenticate_user(db: Session, username: str, password: str) -> Optional[Tuple[User, str]]:
    """
    用户认证
    
    Args:
        db: 数据库会话
        username: 用户名
        password: 密码
    
    Returns:
        (User, token) 如果认证成功，否则 None
    """
    # 查找用户
    user = db.query(User).filter(User.username == username).first()
    
    if not user:
        return None
    
    # 验证密码
    if not verify_password(password, user.password):
        return None
    
    # 生成 token
    token = create_token(user.user_id)
    
    return user, token


def get_user_by_id(db: Session, user_id: int) -> Optional[User]:
    """根据用户 ID 获取用户信息"""
    return db.query(User).filter(User.user_id == user_id).first()
