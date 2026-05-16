from pydantic import BaseModel, Field
from typing import Optional, Dict, List
from datetime import datetime


# ============ 用户相关 Schema ============

class LoginRequest(BaseModel):
    """登录请求"""
    username: str = Field(..., min_length=1, max_length=50, description="用户名")
    password: str = Field(..., min_length=1, description="密码")


class LoginResponse(BaseModel):
    """登录响应"""
    token: str
    role: str
    username: str
    user_id: int


# ============ 试题相关 Schema ============

class QuestionResponse(BaseModel):
    """试题响应（不包含正确答案）"""
    question_id: int
    question_type: str  # single/judge
    content: str
    options: Optional[List[str]] = None
    score: int
    
    class Config:
        from_attributes = True


class QuestionWithAnswer(QuestionResponse):
    """试题响应（包含正确答案，用于成绩详情）"""
    correct_answer: str


# ============ 考试相关 Schema ============

class ExamResponse(BaseModel):
    """考试响应"""
    exam_id: int
    title: str
    total_score: int
    questions: List[QuestionResponse]


class ExamSubmitRequest(BaseModel):
    """考试提交请求"""
    exam_id: int
    answers: Dict[str, str]  # {question_id: user_answer}


class ExamSubmitResponse(BaseModel):
    """考试提交响应"""
    score: int
    total_score: int
    detail: List[Dict]  # 每题的得分详情


# ============ 成绩相关 Schema ============

class ScoreResponse(BaseModel):
    """成绩查询响应"""
    exam_title: str
    total_score: int
    user_score: int
    submit_time: datetime
    detail: List[Dict]  # 答题详情


# ============ 通用响应 Schema ============

class MessageResponse(BaseModel):
    """通用消息响应"""
    message: str
    success: bool = True
