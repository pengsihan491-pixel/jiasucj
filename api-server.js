const express = require('express');
const app = express();
const port = 3003;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(require('cors')());

// 模拟数据库
let students = [];
let courses = [];
let attendance = [];

// 学员管理接口
app.get('/api/students', (req, res) => {
  res.json({ success: true, data: students });
});

app.post('/api/students', (req, res) => {
  const { phone, name } = req.body;
  if (!phone || !name) {
    return res.status(400).json({ success: false, message: '手机号和姓名不能为空' });
  }
  
  const newStudent = {
    id: students.length + 1,
    phone,
    name,
    remaining_sessions: 12,
    total_sessions: 12,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
  
  students.push(newStudent);
  res.json({ success: true, message: '学员添加成功' });
});

app.post('/api/students/import', (req, res) => {
  const { students: importedStudents } = req.body;
  if (!Array.isArray(importedStudents) || importedStudents.length === 0) {
    return res.status(400).json({ success: false, message: '导入数据格式不正确' });
  }
  
  let importedCount = 0;
  for (const student of importedStudents) {
    const existingStudent = students.find(s => s.phone === student.phone);
    if (existingStudent) {
      existingStudent.name = student.name;
      existingStudent.remaining_sessions = student.sessions || 12;
      existingStudent.total_sessions = student.sessions || 12;
      existingStudent.updated_at = new Date().toISOString();
    } else {
      const newStudent = {
        id: students.length + 1,
        phone: student.phone,
        name: student.name,
        remaining_sessions: student.sessions || 12,
        total_sessions: student.sessions || 12,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      students.push(newStudent);
    }
    importedCount++;
  }
  
  res.json({ success: true, message: `成功导入 ${importedCount} 名学员` });
});

// 课程管理接口
app.get('/api/courses', (req, res) => {
  res.json({ success: true, data: courses });
});

app.post('/api/courses', (req, res) => {
  const { course_name, course_type, speaker, course_date } = req.body;
  if (!course_name || !course_type || !course_date) {
    return res.status(400).json({ success: false, message: '课程名称、类型和日期不能为空' });
  }
  
  const newCourse = {
    id: courses.length + 1,
    course_name,
    course_type,
    speaker,
    course_date,
    created_at: new Date().toISOString()
  };
  
  courses.push(newCourse);
  res.json({ success: true, message: '课程添加成功' });
});

// 查询接口
app.get('/api/query', (req, res) => {
  const { phone } = req.query;
  if (!phone) {
    return res.status(400).json({ success: false, message: '请提供手机号' });
  }
  
  const student = students.find(s => s.phone === phone);
  if (!student) {
    return res.status(404).json({ success: false, message: '未找到该学员' });
  }
  
  const studentAttendance = attendance.filter(a => a.student_id === student.id);
  
  res.json({
    success: true,
    data: {
      student,
      attendance: studentAttendance,
      status: student.remaining_sessions > 0 ? 'active' : 'expired'
    }
  });
});

app.listen(port, () => {
  console.log(`API服务器运行在 http://localhost:${port}`);
});