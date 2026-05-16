from sqlalchemy import create_engine, Column, Integer, String, DateTime, Text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime
import os

# 确保数据目录存在
db_dir = "/app/data"
os.makedirs(db_dir, exist_ok=True)

# 数据库配置
SQLALCHEMY_DATABASE_URL = f"sqlite:///{db_dir}/exam_system.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, 
    connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


class User(Base):
    """用户模型"""
    __tablename__ = "users"
    
    user_id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, nullable=False, index=True)
    password = Column(String(255), nullable=False)  # BCrypt 加密后的密码
    role = Column(String(20), nullable=False, default="student")  # student/admin


class Question(Base):
    """试题模型"""
    __tablename__ = "questions"
    
    question_id = Column(Integer, primary_key=True, index=True)
    question_type = Column(String(20), nullable=False)  # single/judge
    content = Column(Text, nullable=False)
    options = Column(Text)  # JSON 字符串，存储选项列表
    correct_answer = Column(String(10), nullable=False)
    score = Column(Integer, nullable=False, default=5)


class Exam(Base):
    """考试模型"""
    __tablename__ = "exams"
    
    exam_id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    total_score = Column(Integer, nullable=False, default=100)


class ExamQuestion(Base):
    """考试-试题关联表"""
    __tablename__ = "exam_questions"
    
    id = Column(Integer, primary_key=True, index=True)
    exam_id = Column(Integer, nullable=False, index=True)
    question_id = Column(Integer, nullable=False, index=True)
    order_num = Column(Integer, nullable=False)  # 题目顺序


class Score(Base):
    """成绩模型"""
    __tablename__ = "scores"
    
    score_id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=False, index=True)
    exam_id = Column(Integer, nullable=False, index=True)
    answers = Column(Text, nullable=False)  # JSON 字符串，存储答案 {question_id: user_answer}
    final_score = Column(Integer, nullable=False, default=0)
    submit_time = Column(DateTime, nullable=False, default=datetime.now)


# 获取数据库会话
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# 初始化数据库
def init_db():
    Base.metadata.create_all(bind=engine)
