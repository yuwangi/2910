from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from models import get_db
from schemas import LoginRequest, LoginResponse, MessageResponse
from services.user_service import authenticate_user

router = APIRouter(prefix="/api", tags=["用户"])


@router.post("/login", response_model=LoginResponse)
def login(request: LoginRequest, db: Session = Depends(get_db)):
    """用户登录"""
    result = authenticate_user(db, request.username, request.password)
    
    if not result:
        raise HTTPException(status_code=401, detail="用户名或密码错误")
    
    user, token = result
    
    return LoginResponse(
        token=token,
        role=user.role,
        username=user.username,
        user_id=user.user_id
    )


@router.post("/logout", response_model=MessageResponse)
def logout():
    """用户登出（简化版，前端删除 token 即可）"""
    return MessageResponse(message="登出成功", success=True)
