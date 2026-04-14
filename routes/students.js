const express = require('express');
const router = express.Router();
const db = require('../config/database');

const XLSX = require('xlsx');

router.get('/', async (req, res) => {
  try {
    const [students] = await db.promise().query('SELECT * FROM students ORDER BY created_at DESC');
    res.json({ success: true, data: students });
  } catch (error) {
    console.error('获取学员列表失败:', error);
    res.status(500).json({ success: false, message: '获取学员列表失败' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { phone, name } = req.body;
    
    if (!phone || !name) {
      return res.status(400).json({ success: false, message: '手机号和姓名不能为空' });
    }

    await db.promise().query(
      'INSERT INTO students (phone, name) VALUES (?, ?)',
      [phone, name]
    );
    
    res.json({ success: true, message: '学员添加成功' });
  } catch (error) {
    console.error('添加学员失败:', error);
    res.status(500).json({ success: false, message: '添加学员失败' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { phone, name, remaining_sessions } = req.body;
    const { id } = req.params;

    await db.promise().query(
      'UPDATE students SET phone = ?, name = ?, remaining_sessions = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [phone, name, remaining_sessions, id]
    );
    
    res.json({ success: true, message: '学员信息更新成功' });
  } catch (error) {
    console.error('更新学员信息失败:', error);
    res.status(500).json({ success: false, message: '更新学员信息失败' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await db.promise().query('DELETE FROM students WHERE id = ?', [id]);
    res.json({ success: true, message: '学员删除成功' });
  } catch (error) {
    console.error('删除学员失败:', error);
    res.status(500).json({ success: false, message: '删除学员失败' });
  }
});

router.post('/import', async (req, res) => {
  try {
    const { students } = req.body;
    
    if (!Array.isArray(students) || students.length === 0) {
      return res.status(400).json({ success: false, message: '导入数据格式不正确' });
    }

    let importedCount = 0;
    for (const student of students) {
      try {
        await db.promise().query(
          'INSERT INTO students (phone, name, remaining_sessions, total_sessions) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE name = VALUES(name), remaining_sessions = VALUES(remaining_sessions), total_sessions = VALUES(total_sessions), updated_at = CURRENT_TIMESTAMP',
          [student.phone, student.name, student.sessions || 12, student.sessions || 12]
        );
        importedCount++;
      } catch (error) {
        console.error('导入单个学员失败:', error);
      }
    }
    
    res.json({ success: true, message: `成功导入 ${importedCount} 名学员` });
  } catch (error) {
    console.error('导入学员失败:', error);
    res.status(500).json({ success: false, message: '导入学员失败' });
  }
});

router.post('/deduct', async (req, res) => {
  try {
    const { student_id, course_record_id } = req.body;
    
    if (!student_id || !course_record_id) {
      return res.status(400).json({ success: false, message: '学员ID和课程记录ID不能为空' });
    }

    const [students] = await db.promise().query(
      'SELECT remaining_sessions FROM students WHERE id = ?',
      [student_id]
    );

    if (students.length === 0) {
      return res.status(404).json({ success: false, message: '学员不存在' });
    }

    const student = students[0];
    if (student.remaining_sessions <= 0) {
      return res.status(400).json({ success: false, message: '学员场次已用完' });
    }

    await db.promise().query(
      'UPDATE students SET remaining_sessions = remaining_sessions - 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [student_id]
    );

    await db.promise().query(
      'INSERT INTO course_attendance (student_id, course_record_id) VALUES (?, ?)',
      [student_id, course_record_id]
    );
    
    res.json({ success: true, message: '场次扣除成功', remaining_sessions: student.remaining_sessions - 1 });
  } catch (error) {
    console.error('扣除场次失败:', error);
    res.status(500).json({ success: false, message: '扣除场次失败' });
  }
});

module.exports = router;