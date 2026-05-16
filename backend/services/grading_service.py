import json
from sqlalchemy.orm import Session
from models import Score, Question
from services.exam_service import get_question_by_id, get_exam_with_questions
from datetime import datetime
from typing import Dict, List


def grade_exam(db: Session, user_id: int, exam_id: int, answers: Dict[str, str]) -> Dict:
    """
    自动评分
    
    Args:
        db: 数据库会话
        user_id: 用户 ID
        exam_id: 考试 ID
        answers: 用户答案 {question_id: user_answer}
    
    Returns:
        评分结果，包含总分和详细信息
    """
    total_score = 0
    detail = []
    
    # 获取考试信息（包含答案）
    exam_data = get_exam_with_questions(db, exam_id, include_answers=True)
    if not exam_data:
        raise ValueError("考试不存在")
    
    # 遍历所有试题进行评分
    for question in exam_data["questions"]:
        question_id_str = str(question["question_id"])
        user_answer = answers.get(question_id_str, "").strip().upper()
        correct_answer = question["correct_answer"].strip().upper()
        
        # 判断答案是否正确
        is_correct = user_answer == correct_answer
        earned_score = question["score"] if is_correct else 0
        total_score += earned_score
        
        # 记录详情
        detail.append({
            "question_id": question["question_id"],
            "content": question["content"],
            "user_answer": user_answer if user_answer else "未作答",
            "correct_answer": correct_answer,
            "is_correct": is_correct,
            "score": question["score"],
            "earned_score": earned_score
        })
    
    # 保存成绩到数据库
    score_record = Score(
        user_id=user_id,
        exam_id=exam_id,
        answers=json.dumps(answers, ensure_ascii=False),
        final_score=total_score,
        submit_time=datetime.now()
    )
    db.add(score_record)
    db.commit()
    
    return {
        "score": total_score,
        "total_score": exam_data["total_score"],
        "detail": detail
    }


def get_user_score(db: Session, user_id: int, exam_id: int) -> Dict:
    """
    获取用户成绩
    
    Args:
        db: 数据库会话
        user_id: 用户 ID
        exam_id: 考试 ID
    
    Returns:
        成绩信息
    """
    # 查找成绩记录
    score_record = db.query(Score).filter(
        Score.user_id == user_id,
        Score.exam_id == exam_id
    ).order_by(Score.submit_time.desc()).first()
    
    if not score_record:
        return None
    
    # 获取考试信息
    exam_data = get_exam_with_questions(db, exam_id, include_answers=True)
    
    # 解析答案
    user_answers = json.loads(score_record.answers)
    
    # 构建详情
    detail = []
    for question in exam_data["questions"]:
        question_id_str = str(question["question_id"])
        user_answer = user_answers.get(question_id_str, "").strip().upper()
        correct_answer = question["correct_answer"].strip().upper()
        is_correct = user_answer == correct_answer
        
        detail.append({
            "question_id": question["question_id"],
            "content": question["content"],
            "options": question.get("options"),
            "user_answer": user_answer if user_answer else "未作答",
            "correct_answer": correct_answer,
            "is_correct": is_correct,
            "score": question["score"],
            "earned_score": question["score"] if is_correct else 0
        })
    
    return {
        "exam_title": exam_data["title"],
        "total_score": exam_data["total_score"],
        "user_score": score_record.final_score,
        "submit_time": score_record.submit_time,
        "detail": detail
    }
