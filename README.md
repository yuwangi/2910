# 在线考试与自动评分系统

一个基于 FastAPI + HTML/CSS/JS 的现代化在线考试系统，支持学生在线考试、自动判分和成绩查询。

## 🛠 技术栈

- **Frontend**: HTML5 + CSS3 + Vanilla JavaScript
- **Backend**: Python 3.11 + FastAPI + SQLAlchemy
- **Database**: SQLite
- **容器化**: Docker + Docker Compose + Nginx

## ✨ 核心功能

- ✅ 用户登录认证
- ✅ 在线考试答题（选择题 + 判断题）
- ✅ 自动评分系统
- ✅ 成绩查询与答题详情
- ✅ 现代化 UI 设计（渐变、阴影、动画）
- ✅ 自定义 Modal/Toast 组件（无原生 alert）
- ✅ 表单验证与错误提示
- ✅ 响应式设计（支持移动端）

## 🚀 启动指南

### 前提条件
- 已安装 Docker Desktop 并确保正在运行

### 一键启动
1. 克隆或下载本项目
2. 在项目根目录执行：
```bash
docker compose up --build
```

3. 等待容器启动完成（首次启动需要下载镜像和安装依赖，约 2-3 分钟）

4. 启动完成后访问以下地址：

## 🔗 服务地址

- **前端页面**: http://localhost:3910
- **后端 API**: http://localhost:8910
- **API 文档**: http://localhost:8910/docs（Swagger UI）

## 🧪 测试账号

| 角色 | 用户名 | 密码 |
|-----|--------|------|
| 学生 1 | student1 | 123456 |
| 学生 2 | student2 | 123456 |
| 管理员 | admin | admin123 |

## 📋 使用流程

1. 打开浏览器访问 `http://localhost:3910`
2. 使用测试账号登录（如 student1 / 123456）
3. 自动进入考试页面，查看试题并作答
4. 完成答题后点击"提交答卷"
5. 查看成绩和答题详情
6. 可点击"再考一次"重新考试

## 🗂 项目结构

```
online_exam/
├── backend/                 # 后端服务
│   ├── main.py             # FastAPI 应用入口
│   ├── models.py           # 数据库模型
│   ├── schemas.py          # Pydantic 数据模型
│   ├── data.py             # 数据初始化脚本
│   ├── services/           # 业务逻辑层
│   │   ├── user_service.py
│   │   ├── exam_service.py
│   │   └── grading_service.py
│   ├── routers/            # API 路由
│   │   ├── user.py
│   │   ├── exam.py
│   │   └── score.py
│   ├── utils/              # 工具类
│   │   └── auth.py
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/               # 前端服务
│   ├── index.html         # 登录页
│   ├── exam.html          # 考试页
│   ├── result.html        # 成绩页
│   ├── css/
│   │   └── style.css      # 样式文件
│   ├── js/
│   │   ├── api.js         # API 封装
│   │   ├── ui-components.js # UI 组件
│   │   ├── login.js
│   │   ├── exam.js
│   │   └── result.js
│   ├── nginx.conf         # Nginx 配置
│   └── Dockerfile
└── docker-compose.yml     # Docker 编排配置
```

## 🎨 技术亮点

### 后端
- 使用 FastAPI 构建高性能 REST API
- SQLAlchemy ORM 管理数据库
- Pydantic 进行数据验证
- BCrypt 密码加密
- 自动数据库初始化和 Seeding

### 前端
- 纯 HTML/CSS/JS 实现，无框架依赖
- 现代化 UI 设计（CSS 渐变、阴影、动画）
- 自定义 Modal/Toast 组件替代原生弹窗
- 完整的表单验证
- 响应式布局设计
- Google Fonts 字体优化

### Docker
- 100% 容器化部署
- 前后端服务分离
- Nginx 反向代理
- 数据持久化（SQLite Volume）
- 一键启动，零配置

## 🛑 停止服务

```bash
# 停止容器
docker compose down

# 停止容器并删除数据卷
docker compose down -v
```

## 🔧 开发说明

### 数据库位置
- SQLite 数据库文件：`backend/exam_system.db`
- 数据会自动持久化到主机

### 重新初始化数据
如需重新初始化数据库，删除 `backend/exam_system.db` 文件后重启容器即可。

### 端口冲突
如果端口被占用，可在 `docker-compose.yml` 中修改端口映射：
- 前端：`ports: ["3910:80"]` → `ports: ["新端口:80"]`
- 后端：`ports: ["8910:8910"]` → `ports: ["新端口:8910"]`

## 📄 许可证

MIT License

## 👨‍💻 开发者

本项目由 AI 辅助开发，遵循现代 Web 开发最佳实践。
