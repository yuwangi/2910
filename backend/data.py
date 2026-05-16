import json
import bcrypt
from models import User, Question, Exam, ExamQuestion, init_db, SessionLocal


def hash_password(password: str) -> str:
    """密码加密"""
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')


def init_data():
    """初始化演示数据"""
    # 初始化数据库表
    init_db()
    
    db = SessionLocal()
    
    try:
        # 检查是否已经初始化过
        existing_user = db.query(User).first()
        if existing_user:
            print("数据库已初始化，跳过数据填充")
            return
        
        print("开始初始化数据...")
        
        # 1. 创建用户
        users = [
            User(
                user_id=1,
                username="student1",
                password=hash_password("123456"),
                role="student"
            ),
            User(
                user_id=2,
                username="student2",
                password=hash_password("123456"),
                role="student"
            ),
            User(
                user_id=3,
                username="admin",
                password=hash_password("admin123"),
                role="admin"
            )
        ]
        db.add_all(users)
        db.commit()
        print("✓ 用户数据创建完成")
        
        # 2. 创建试题
        questions = [
            # 选择题
            Question(
                question_id=1,
                question_type="single",
                content="Python 是一种什么类型的编程语言？",
                options=json.dumps(["编译型语言", "解释型语言", "汇编语言", "机器语言"], ensure_ascii=False),
                correct_answer="B",
                score=10
            ),
            Question(
                question_id=2,
                question_type="single",
                content="以下哪个不是 Python 的数据类型？",
                options=json.dumps(["list", "tuple", "array", "dict"], ensure_ascii=False),
                correct_answer="C",
                score=10
            ),
            Question(
                question_id=3,
                question_type="single",
                content="FastAPI 是基于哪个 Python 异步框架构建的？",
                options=json.dumps(["Django", "Flask", "Starlette", "Tornado"], ensure_ascii=False),
                correct_answer="C",
                score=10
            ),
            Question(
                question_id=4,
                question_type="single",
                content="以下哪个是 RESTful API 的常用 HTTP 方法？",
                options=json.dumps(["POST", "SEND", "FETCH", "LOAD"], ensure_ascii=False),
                correct_answer="A",
                score=10
            ),
            Question(
                question_id=5,
                question_type="single",
                content="Docker 容器的主要优势是什么？",
                options=json.dumps(["环境隔离", "占用空间大", "启动速度慢", "配置复杂"], ensure_ascii=False),
                correct_answer="A",
                score=10
            ),
            
            # 判断题
            Question(
                question_id=6,
                question_type="judge",
                content="JavaScript 是一种静态类型语言。",
                options=json.dumps(["正确", "错误"], ensure_ascii=False),
                correct_answer="B",
                score=10
            ),
            Question(
                question_id=7,
                question_type="judge",
                content="HTML5 支持本地存储功能。",
                options=json.dumps(["正确", "错误"], ensure_ascii=False),
                correct_answer="A",
                score=10
            ),
            Question(
                question_id=8,
                question_type="judge",
                content="CSS Grid 布局不支持响应式设计。",
                options=json.dumps(["正确", "错误"], ensure_ascii=False),
                correct_answer="B",
                score=10
            ),
            Question(
                question_id=9,
                question_type="judge",
                content="SQLite 是一种关系型数据库。",
                options=json.dumps(["正确", "错误"], ensure_ascii=False),
                correct_answer="A",
                score=10
            ),
            Question(
                question_id=10,
                question_type="judge",
                content="Nginx 只能用作 Web 服务器，不能做反向代理。",
                options=json.dumps(["正确", "错误"], ensure_ascii=False),
                correct_answer="B",
                score=10
            )
        ]
        db.add_all(questions)
        db.commit()
        print("✓ 试题数据创建完成")
        
        # 3. 创建考试
        exam = Exam(
            exam_id=1,
            title="Python 与 Web 开发基础测试",
            total_score=100
        )
        db.add(exam)
        db.commit()
        print("✓ 考试数据创建完成")
        
        # 4. 关联考试和试题
        exam_questions = []
        for idx, question in enumerate(questions, start=1):
            exam_questions.append(
                ExamQuestion(
                    exam_id=1,
                    question_id=question.question_id,
                    order_num=idx
                )
            )
        db.add_all(exam_questions)
        db.commit()
        print("✓ 考试-试题关联完成")
        
        print("✅ 数据初始化完成！")
        
    except Exception as e:
        print(f"❌ 数据初始化失败: {str(e)}")
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    init_data()
