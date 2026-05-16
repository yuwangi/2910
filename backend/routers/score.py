from fastapi import APIRouter, Depends, HTTPException, Header
from sqlalchemy.orm import Session
from models import get_db
from schemas import ScoreResponse
from services.grading_service import get_user_score
from utils.auth import verify_token
from typing import Optional

router = APIRouter(prefix="/api/score", tags=["成绩"])


def get_current_user_id(authorization: Optional[str] = Header(None)) -> int:
    """从请求头获取当前用户 ID"""
    if not authorization:
        raise HTTPException(status_code=401, detail="未登录")
    
    token = authorization.replace("Bearer ", "")
    user_id = verify_token(token)
    
    if not user_id:
        raise HTTPException(status_code=401, detail="无效的登录凭证")
    
    return user_id


@router.get("/{exam_id}", response_model=ScoreResponse)
def query_score(
    exam_id: int,
    db: Session = Depends(get_db),
    user_id: int = Depends(get_current_user_id)
):
    """查询用户成绩"""
    score_data = get_user_score(db, user_id, exam_id)
    
    if not score_data:
        raise HTTPException(status_code=404, detail="未找到成绩记录，请先完成考试")
    
    return score_data
