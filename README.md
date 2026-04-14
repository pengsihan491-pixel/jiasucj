# 财经半月谈课程场次管理系统

一个专门为财经半月谈课程设计的场次管理系统，支持学员管理、课程管理、场次扣除和用户查询功能。

## 功能特点

### 管理端功能
- 学员管理：添加、编辑、删除学员信息
- 批量导入：支持Excel批量导入学员数据
- 课程管理：添加、编辑、删除课程记录
- 场次管理：手动扣除学员场次，记录出勤情况
- 数据统计：查看学员数量、课程数量、出勤统计等数据
- 课程分类：区分内部课程和大咖课程

### 用户查询端功能
- 手机号查询：用户可通过手机号查询剩余场次
- 出勤记录：查看历史出勤记录和课程详情
- 状态显示：显示学员状态（有效/已过期）

### 业务规则
- 每个学员默认拥有12次内部课程权益
- 内部课程会扣除场次，大咖课程不计入场次（赠送）
- 场次用完后，学员状态变为"已过期"
- 支持手动调整学员剩余场次

## 技术栈

- 后端：Node.js + Express
- 数据库：MySQL
- 前端：原生HTML + CSS + JavaScript
- 数据处理：XLSX（Excel文件处理）

## 安装步骤

### 1. 环境要求
- Node.js 14.0 或更高版本
- MySQL 5.7 或更高版本
- 现代浏览器（Chrome、Firefox、Edge等）

### 2. 安装依赖
```bash
cd finance-course-management
npm install
```

### 3. 配置数据库
1. 创建MySQL数据库：
```sql
CREATE DATABASE finance_course CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

2. 修改数据库配置文件 `config/database.js`：
```javascript
const db = mysql.createPool({
  host: 'localhost',        // 数据库主机地址
  user: 'root',             // 数据库用户名
  password: 'your_password', // 数据库密码
  database: 'finance_course', // 数据库名称
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});
```

3. 初始化数据库表：
```bash
node database/init.js
```

### 4. 启动服务器
```bash
npm start
```

服务器将在 http://localhost:3000 启动

## 使用说明

### 管理端使用

访问管理端：http://localhost:3000/admin

#### 添加学员
1. 点击"添加学员"按钮
2. 填写学员姓名和手机号
3. 点击"添加"按钮

#### 批量导入学员
1. 准备Excel文件，包含"姓名"和"手机号"两列
2. 点击"导入学员"按钮
3. 选择Excel文件
4. 预览数据后点击"导入"

#### 扣除学员场次
1. 在学员列表中找到要扣除场次的学员
2. 点击"扣除场次"按钮
3. 选择对应的课程
4. 点击"扣除"按钮

#### 添加课程
1. 切换到"课程管理"标签页
2. 点击"添加课程"按钮
3. 填写课程信息（课程名称、类型、讲师、日期等）
4. 点击"添加"按钮

#### 查看数据统计
1. 点击"数据统计"按钮
2. 查看各项统计数据

### 用户查询端使用

访问查询端：http://localhost:3000/query

1. 输入手机号
2. 点击"查询"按钮
3. 查看学员信息和剩余场次
4. 查看出勤记录

## Excel导入格式

导入学员的Excel文件应包含以下列：

| 姓名 | 手机号 |
|------|--------|
| 张三 | 13800138000 |
| 李四 | 13900139000 |

支持列名：`name`/`姓名`，`phone`/`手机号`

## API接口文档

### 学员管理

#### 获取学员列表
```
GET /api/students
```

#### 添加学员
```
POST /api/students
Body: { "name": "张三", "phone": "13800138000" }
```

#### 更新学员信息
```
PUT /api/students/:id
Body: { "name": "张三", "phone": "13800138000", "remaining_sessions": 10 }
```

#### 删除学员
```
DELETE /api/students/:id
```

#### 批量导入学员
```
POST /api/students/import
Body: { "students": [{ "name": "张三", "phone": "13800138000" }] }
```

#### 扣除场次
```
POST /api/students/deduct
Body: { "student_id": 1, "course_record_id": 1 }
```

### 课程管理

#### 获取课程列表
```
GET /api/courses?type=internal&start_date=2024-01-01&end_date=2024-12-31
```

#### 添加课程
```
POST /api/courses
Body: { 
  "course_name": "课程名称",
  "course_type": "internal",
  "speaker": "讲师姓名",
  "course_date": "2024-01-01",
  "duration": 60,
  "description": "课程描述"
}
```

#### 更新课程
```
PUT /api/courses/:id
```

#### 删除课程
```
DELETE /api/courses/:id
```

#### 获取统计数据
```
GET /api/courses/statistics
```

### 用户查询

#### 查询学员信息
```
GET /api/query?phone=13800138000
```

## 数据库结构

### students 表
- `id`: 学员ID（主键）
- `phone`: 手机号（唯一）
- `name`: 姓名
- `remaining_sessions`: 剩余场次
- `total_sessions`: 总场次
- `created_at`: 创建时间
- `updated_at`: 更新时间

### course_records 表
- `id`: 课程记录ID（主键）
- `course_name`: 课程名称
- `course_type`: 课程类型（internal/guest）
- `speaker`: 讲师
- `course_date`: 课程日期
- `duration`: 时长（分钟）
- `description`: 课程描述
- `created_at`: 创建时间

### course_attendance 表
- `id`: 出勤记录ID（主键）
- `student_id`: 学员ID（外键）
- `course_record_id`: 课程记录ID（外键）
- `attended_at`: 出勤时间

## 常见问题

### 1. 数据库连接失败
- 检查MySQL服务是否启动
- 检查数据库配置是否正确
- 确认数据库用户权限

### 2. Excel导入失败
- 确认Excel文件格式正确
- 检查列名是否匹配
- 确认数据格式正确

### 3. 场次扣除失败
- 检查学员剩余场次是否大于0
- 确认课程记录是否存在
- 查看控制台错误信息

## 开发说明

### 项目结构
```
finance-course-management/
├── config/
│   └── database.js          # 数据库配置
├── database/
│   └── init.js              # 数据库数据库初始化脚本
├── routes/
│   ├── students.js          # 学员管理路由
│   ├── courses.js           # 课程管理路由
│   └── query.js             # 查询路由
├── public/
│   ├── admin.html           # 管理端页面
│   ├── query.html           # 查询端页面
│   ├── css/
│   │   ├── admin.css        # 管理端样式
│   │   └── query.css        # 查询端样式
│   └── js/
│       ├── admin.js         # 管理端脚本
│       └── query.js         # 查询端脚本
├── server.js                # 服务器入口文件
├── package.json             # 项目配置
└── README.md                # 项目文档
```

### 自定义配置
- 修改默认场次：在 `database/init.js` 中修改 `total_sessions` 的默认值
- 修改端口：在 `server.js` 中修改 `PORT` 变量
- 自定义样式：修改 `public/css/` 目录下的CSS文件

## 许可证

MIT License

## 联系方式

如有问题或建议，请联系开发团队。