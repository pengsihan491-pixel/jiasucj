const express = require('express');
const router = express.Router();
const db = require('../config/database');

router.get('/', async (req, res) => {
  try {
    const { type, start_date, end_date } = req.query;
    let query = 'SELECT * FROM course_records';
    const params = [];
    const conditions = [];

    if (type) {
      conditions.push('course_type = ?');
      params.push(type);
    }

    if (start_date) {
      conditions.push('course_date >= ?');
      params.push(start_date);
    }

    if (end_date) {
      conditions.push('course_date <= ?');
      params.push(end_date);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY course_date DESC';

    const [courses] = await db.promise().query(query, params);
    res.json({ success: true, data: courses });
  } catch (error) {
    console.error('获取课程列表失败:', error);
    res.status(500).json({ success: false, message: '获取课程列表失败' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { course_name, course_type, speaker, course_date, duration, description } = req.body;
    
    if (!course_name || !course_type || !course_date) {
      return res.status(400).json({ success: false, message: '课程名称、类型和日期不能为空' });
    }

    await db.promise().query(
      'INSERT INTO course_records (course_name, course_type, speaker, course_date, duration, description) VALUES (?, ?, ?, ?, ?, ?)',
      [course_name, course_type, speaker, course_date, duration, description]
    );
    
    res.json({ success: true, message: '课程添加成功' });
  } catch (error) {
    console.error('添加课程失败:', error);
    res.status(500).json({ success: false, message: '添加课程失败' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { course_name, course_type, speaker, course_date, duration, description } = req.body;

    await db.promise().query(
      'UPDATE course_records SET course_name = ?, course_type = ?, speaker = ?, course_date = ?, duration = ?, description = ? WHERE id = ?',
      [course_name, course_type, speaker, course_date, duration, description, id]
    );
    
    res.json({ success: true, message: '课程更新成功' });
  } catch (error) {
    console.error('更新课程失败:', error);
    res.status(500).json({ success: false, message: '更新课程失败' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await db.promise().query('DELETE FROM course_records WHERE id = ?', [id]);
    res.json({ success: true, message: '课程删除成功' });
  } catch (error) {
    console.error('删除课程失败:', error);
    res.status(500).json({ success: false, message: '删除课程失败' });
  }
});

router.get('/statistics', async (req, res) => {
  try {
    const [totalStudents] = await db.promise().query('SELECT COUNT(*) as count FROM students');
    const [activeStudents] = await db.promise().query('SELECT COUNT(*) as count FROM students WHERE remaining_sessions > 0');
    const [totalCourses] = await db.promise().query('SELECT COUNT(*) as count FROM course_records');
    const [internalCourses] = await db.promise().query("SELECT COUNT(*) as count FROM course_records WHERE course_type = 'internal'");
    const [guestCourses] = await db.promise().query("SELECT COUNT(*) as count FROM course_records WHERE course_type = 'guest'");
    const [totalAttendance] = await db.promise().query('SELECT COUNT(*) as count FROM course_attendance');

    res.json({
      success: true,
      data: {
        total_students: totalStudents[0].count,
        active_students: activeStudents[0].count,
        total_courses: totalCourses[0].count,
        internal_courses: internalCourses[0].count,
        guest_courses: guestCourses[0].count,
        total_attendance: totalAttendance[0].count
      }
    });
  } catch (error) {
    console.error('获取统计数据失败:', error);
    res.status(500).json({ success: false, message: '获取统计数据失败' });
  }
});

module.exports = router;