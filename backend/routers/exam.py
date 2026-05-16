from fastapi import APIRouter, Depends, HTTPException, Header
from sqlalchemy.orm import Session
from models import get_db
from schemas import ExamResponse, ExamSubmitRequest, ExamSubmitResponse
from services.exam_service import get_exam_with_questions
from services.grading_service import grade_exam
from utils.auth import verify_token
from typing import Optional

router = APIRouter(prefix="/api/exam", tags=["考试"])


def get_current_user_id(authorization: Optional[str] = Header(None)) -> int:
    """从请求头获取当前用户 ID"""
    if not authorization:
        raise HTTPException(status_code=401, detail="未登录")
    
    # 提取 token
    token = authorization.replace("Bearer ", "")
    user_id = verify_token(token)
    
    if not user_id:
        raise HTTPException(status_code=401, detail="无效的登录凭证")
    
    return user_id


@router.get("/start", response_model=ExamResponse)
def start_exam(db: Session = Depends(get_db), user_id: int = Depends(get_current_user_id)):
    """开始考试（获取试题，不包含答案）"""
    # 固定使用考试 ID = 1
    exam_id = 1
    
    exam_data = get_exam_with_questions(db, exam_id, include_answers=False)
    
    if not exam_data:
        raise HTTPException(status_code=404, detail="考试不存在")
    
    return exam_data


@router.post("/submit", response_model=ExamSubmitResponse)
def submit_exam(
    request: ExamSubmitRequest,
    db: Session = Depends(get_db),
    user_id: int = Depends(get_current_user_id)
):
    """提交考试答案并自动评分"""
    try:
        result = grade_exam(db, user_id, request.exam_id, request.answers)
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"评分失败: {str(e)}")
