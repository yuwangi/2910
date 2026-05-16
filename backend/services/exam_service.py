import json
from sqlalchemy.orm import Session
from models import Exam, Question, ExamQuestion
from typing import List, Dict


def get_exam_with_questions(db: Session, exam_id: int, include_answers: bool = False) -> Dict:
    """
    获取考试及其试题
    
    Args:
        db: 数据库会话
        exam_id: 考试 ID
        include_answers: 是否包含正确答案
    
    Returns:
        包含考试和试题信息的字典
    """
    # 获取考试信息
    exam = db.query(Exam).filter(Exam.exam_id == exam_id).first()
    if not exam:
        return None
    
    # 获取考试关联的试题 ID（按顺序）
    exam_questions = db.query(ExamQuestion).filter(
        ExamQuestion.exam_id == exam_id
    ).order_by(ExamQuestion.order_num).all()
    
    question_ids = [eq.question_id for eq in exam_questions]
    
    # 获取试题详情
    questions = db.query(Question).filter(
        Question.question_id.in_(question_ids)
    ).all()
    
    # 按照顺序排序
    questions_dict = {q.question_id: q for q in questions}
    ordered_questions = [questions_dict[qid] for qid in question_ids if qid in questions_dict]
    
    # 构造返回数据
    questions_data = []
    for q in ordered_questions:
        question_data = {
            "question_id": q.question_id,
            "question_type": q.question_type,
            "content": q.content,
            "options": json.loads(q.options) if q.options else None,
            "score": q.score
        }
        
        # 如果需要包含答案（用于成绩详情）
        if include_answers:
            question_data["correct_answer"] = q.correct_answer
        
        questions_data.append(question_data)
    
    return {
        "exam_id": exam.exam_id,
        "title": exam.title,
        "total_score": exam.total_score,
        "questions": questions_data
    }


def get_question_by_id(db: Session, question_id: int) -> Question:
    """根据 ID 获取试题"""
    return db.query(Question).filter(Question.question_id == question_id).first()
