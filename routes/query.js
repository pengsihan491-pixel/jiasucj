const express = require('express');
const router = express.Router();
const db = require('../config/database');

router.get('/', async (req, res) => {
  try {
    const { phone } = req.query;
    
    if (!phone) {
      return res.status(400).json({ success: false, message: '请提供手机号' });
    }

    const [students] = await db.promise().query(
      'SELECT * FROM students WHERE phone = ?',
      [phone]
    );

    if (students.length === 0) {
      return res.status(404).json({ success: false, message: '未找到该学员' });
    }

    const student = students[0];
    
    const [attendance] = await db.promise().query(
      `SELECT ca.*, cr.course_name, cr.course_type, cr.speaker, cr.course_date 
       FROM course_attendance ca 
       JOIN course_records cr ON ca.course_record_id = cr.id 
       WHERE ca.student_id = ? 
       ORDER BY ca.attended_at DESC`,
      [student.id]
    );

    res.json({
      success: true,
      data: {
        student: {
          id: student.id,
          phone: student.phone,
          name: student.name,
          remaining_sessions: student.remaining_sessions,
          total_sessions: student.total_sessions,
          created_at: student.created_at,
          updated_at: student.updated_at
        },
        attendance: attendance,
        status: student.remaining_sessions > 0 ? 'active' : 'expired'
      }
    });
  } catch (error) {
    console.error('查询学员信息失败:', error);
    res.status(500).json({ success: false, message: '查询失败' });
  }
});

module.exports = router;