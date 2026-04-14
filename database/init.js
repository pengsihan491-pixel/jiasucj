const db = require('../config/database');

const createTables = async () => {
  try {
    // 创建学生表
    await db.promise().query(`
      CREATE TABLE IF NOT EXISTS students (
        id SERIAL PRIMARY KEY,
        phone VARCHAR(20) UNIQUE NOT NULL,
        name VARCHAR(50) NOT NULL,
        remaining_sessions INTEGER DEFAULT 12,
        total_sessions INTEGER DEFAULT 12,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 创建课程记录表
    await db.promise().query(`
      CREATE TABLE IF NOT EXISTS course_records (
        id SERIAL PRIMARY KEY,
        course_name VARCHAR(100) NOT NULL,
        course_type VARCHAR(20) NOT NULL,
        speaker VARCHAR(50),
        course_date DATE NOT NULL,
        duration INTEGER DEFAULT 60,
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 创建课程考勤表
    await db.promise().query(`
      CREATE TABLE IF NOT EXISTS course_attendance (
        id SERIAL PRIMARY KEY,
        student_id INTEGER NOT NULL,
        course_record_id INTEGER NOT NULL,
        attended_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
        FOREIGN KEY (course_record_id) REFERENCES course_records(id) ON DELETE CASCADE
      )
    `);

    console.log('数据库表创建成功');
  } catch (error) {
    console.error('创建数据库表失败:', error);
  }
};

createTables();