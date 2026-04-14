const API_BASE = 'http://localhost:3006/api';

let currentStudents = [];
let currentCourses = [];
let currentStudent = null;

async function fetchStudents() {
    try {
        const response = await fetch(`${API_BASE}/students`);
        const result = await response.json();
        if (result.success) {
            currentStudents = result.data;
            renderStudentsTable();
        }
    } catch (error) {
        console.error('获取学员列表失败:', error);
        alert('获取学员列表失败');
    }
}

async function fetchCourses() {
    try {
        const type = document.getElementById('course-type-filter').value;
        const url = type ? `${API_BASE}/courses?type=${type}` : `${API_BASE}/courses`;
        const response = await fetch(url);
        const result = await response.json();
        if (result.success) {
            currentCourses = result.data;
            renderCoursesTable();
        }
    } catch (error) {
        console.error('获取课程列表失败:', error);
        alert('获取课程列表失败');
    }
}

function renderStudentsTable(students = currentStudents) {
    const tbody = document.getElementById('students-table-body');
    tbody.innerHTML = students.map(student => `
        <tr>
            <td>${student.id}</td>
            <td>${student.name}</td>
            <td>${student.phone}</td>
            <td class="${student.remaining_sessions > 0 ? 'status-active' : 'status-expired'}">${student.remaining_sessions}</td>
            <td>${student.total_sessions}</td>
            <td>${new Date(student.created_at).toLocaleDateString()}</td>
            <td>
                <button class="btn btn-small btn-primary" onclick="editStudent(${student.id})">编辑</button>
                <button class="btn btn-small btn-danger" onclick="deleteStudent(${student.id})">删除</button>
                <button class="btn btn-small btn-primary" onclick="showDeductModal(${student.id})">扣除场次</button>
            </td>
        </tr>
    `).join('');
}

function renderCoursesTable(courses = currentCourses) {
    const tbody = document.getElementById('courses-table-body');
    tbody.innerHTML = courses.map(course => `
        <tr>
            <td>${course.id}</td>
            <td>${course.course_name}</td>
            <td>${course.course_type === 'internal' ? '内部课程' : '大咖课程'}</td>
            <td>${course.speaker || '-'}</td>
            <td>${new Date(course.course_date).toLocaleDateString()}</td>
            <td>${course.duration}</td>
            <td>
                <button class="btn btn-small btn-primary" onclick="editCourse(${course.id})">编辑</button>
                <button class="btn btn-small btn-danger" onclick="deleteCourse(${course.id})">删除</button>
            </td>
        </tr>
    `).join('');
}

function switchTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    
    event.target.classList.add('active');
    document.getElementById(`${tab}-tab`).classList.add('active');
    
    if (tab === 'students') {
        fetchStudents();
    } else {
        fetchCourses();
    }
}

function showAddStudentModal() {
    document.getElementById('add-student-modal').style.display = 'block';
    document.getElementById('modal-overlay').style.display = 'block';
}

function showImportModal() {
    document.getElementById('import-student-modal').style.display = 'block';
    document.getElementById('modal-overlay').style.display = 'block';
}

function showAddCourseModal() {
    document.getElementById('add-course-modal').style.display = 'block';
    document.getElementById('modal-overlay').style.display = 'block';
}

function showDeductModal(studentId) {
    currentStudent = currentStudents.find(s => s.id === studentId);
    if (!currentStudent) return;
    
    const select = document.getElementById('deduct-course');
    select.innerHTML = currentCourses.map(course => `
        <option value="${course.id}">${course.course_name} - ${new Date(course.course_date).toLocaleDateString()}</option>
    `).join('');
    
    document.getElementById('deduct-modal').style.display = 'block';
    document.getElementById('modal-overlay').style.display = 'block';
}

function showStatistics() {
    fetch(`${API_BASE}/courses/statistics`)
        .then(response => response.json())
        .then(result => {
            if (result.success) {
                document.getElementById('stat-total-students').textContent = result.data.total_students;
                document.getElementById('stat-active-students').textContent = result.data.active_students;
                document.getElementById('stat-total-courses').textContent = result.data.total_courses;
                document.getElementById('stat-internal-courses').textContent = result.data.internal_courses;
                document.getElementById('stat-guest-courses').textContent = result.data.guest_courses;
                document.getElementById('stat-total-attendance').textContent = result.data.total_attendance;
                
                document.getElementById('statistics-modal').style.display = 'block';
                document.getElementById('modal-overlay').style.display = 'block';
            }
        })
        .catch(error => {
            console.error('获取统计数据失败:', error);
            alert('获取统计数据失败');
        });
}

function closeModal() {
    document.querySelectorAll('.modal').forEach(modal => modal.style.display = 'none');
    document.getElementById('modal-overlay').style.display = 'none';
    document.getElementById('add-student-form').reset();
    document.getElementById('add-course-form').reset();
    document.getElementById('import-preview').innerHTML = '';
    document.getElementById('import-file').value = '';
}

async function addStudent(event) {
    event.preventDefault();
    
    const name = document.getElementById('student-name').value;
    const phone = document.getElementById('student-phone').value;
    
    try {
        const response = await fetch(`${API_BASE}/students`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, phone })
        });
        
        const result = await response.json();
        if (result.success) {
            alert('学员添加成功');
            closeModal();
            fetchStudents();
        } else {
            alert(result.message || '添加学员失败');
        }
    } catch (error) {
        console.error('添加学员失败:', error);
        alert('添加学员失败');
    }
}

async function editStudent(studentId) {
    const student = currentStudents.find(s => s.id === studentId);
    if (!student) return;
    
    const newName = prompt('请输入新姓名:', student.name);
    if (newName === null) return;
    
    const newPhone = prompt('请输入新手机号:', student.phone);
    if (newPhone === null) return;
    
    const newRemaining = prompt('请输入剩余场次:', student.remaining_sessions);
    if (newRemaining === null) return;
    
    try {
        const response = await fetch(`${API_BASE}/students/${studentId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name: newName,
                phone: newPhone,
                remaining_sessions: parseInt(newRemaining)
            })
        });
        
        const result = await response.json();
        if (result.success) {
            alert('学员信息更新成功');
            fetchStudents();
        } else {
            alert(result.message || '更新学员信息失败');
        }
    } catch (error) {
        console.error('更新学员信息失败:', error);
        alert('更新学员信息失败');
    }
}

async function deleteStudent(studentId) {
    if (!confirm('确定要删除该学员吗？')) return;
    
    try {
        const response = await fetch(`${API_BASE}/students/${studentId}`, {
            method: 'DELETE'
        });
        
        const result = await response.json();
        if (result.success) {
            alert('学员删除成功');
            fetchStudents();
        } else {
            alert(result.message || '删除学员失败');
        }
    } catch (error) {
        console.error('删除学员失败:', error);
        alert('删除学员失败');
    }
}

async function addCourse(event) {
    event.preventDefault();
    
    const course_name = document.getElementById('course-name').value;
    const course_type = document.getElementById('course-type').value;
    const speaker = document.getElementById('course-speaker').value;
    const course_date = document.getElementById('course-date').value;
    const duration = document.getElementById('course-duration').value;
    const description = document.getElementById('course-description').value;
    
    try {
        const response = await fetch(`${API_BASE}/courses`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                course_name,
                course_type,
                speaker,
                course_date,
                duration,
                description
            })
        });
        
        const result = await response.json();
        if (result.success) {
            alert('课程添加成功');
            closeModal();
            fetchCourses();
        } else {
            alert(result.message || '添加课程失败');
        }
    } catch (error) {
        console.error('添加课程失败:', error);
        alert('添加课程失败');
    }
}

async function editCourse(courseId) {
    const course = currentCourses.find(c => c.id === courseId);
    if (!course) return;
    
    const newName = prompt('请输入新课程名称:', course.course_name);
    if (newName === null) return;
    
    const newSpeaker = prompt('请输入新讲师:', course.speaker || '');
    if (newSpeaker === null) return;
    
    const newDate = prompt('请输入新日期(YYYY-MM-DD):', course.course_date);
    if (newDate === null) return;
    
    try {
        const response = await fetch(`${API_BASE}/courses/${courseId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                course_name: newName,
                speaker: newSpeaker,
                course_date: newDate
            })
        });
        
        const result = await response.json();
        if (result.success) {
            alert('课程更新成功');
            fetchCourses();
        } else {
            alert(result.message || '更新课程失败');
        }
    } catch (error) {
        console.error('更新课程失败:', error);
        alert('更新课程失败');
    }
}

async function deleteCourse(courseId) {
    if (!confirm('确定要删除该课程吗？')) return;
    
    try {
        const response = await fetch(`${API_BASE}/courses/${courseId}`, {
            method: 'DELETE'
        });
        
        const result = await response.json();
        if (result.success) {
            alert('课程删除成功');
            fetchCourses();
        } else {
            alert(result.message || '删除课程失败');
        }
    } catch (error) {
        console.error('删除课程失败:', error);
        alert('删除课程失败');
    }
}

async function deductSession() {
    if (!currentStudent) return;
    
    const courseId = document.getElementById('deduct-course').value;
    if (!courseId) {
        alert('请选择课程');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/students/deduct`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                student_id: currentStudent.id,
                course_record_id: parseInt(courseId)
            })
        });
        
        const result = await response.json();
        if (result.success) {
            alert(`场次扣除成功，剩余场次: ${result.remaining_sessions}`);
            closeModal();
            fetchStudents();
        } else {
            alert(result.message || '扣除场次失败');
        }
    } catch (error) {
        console.error('扣除场次失败:', error);
        alert('扣除场次失败');
    }
}

function handleFileSelect(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        // 调试：查看工作表名称
        console.log('工作表名称:', workbook.SheetNames);
        
        // 尝试不同的解析选项
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        console.log('原始数据:', jsonData);
        
        // 处理Excel文件格式（使用数组索引）
        let students = [];
        
        // 跳过表头行
        for (let i = 1; i < jsonData.length; i++) {
            const row = jsonData[i];
            if (row) {
                let name = '';
                let phone = '';
                let sessions = 12; // 默认12场次
                
                // 尝试从不同列获取数据
                // 遍历所有列查找需要的数据
                for (let j = 0; j < row.length; j++) {
                    const cell = row[j];
                    if (cell) {
                        const cellStr = String(cell);
                        
                        // 查找手机号
                        if (!phone) {
                            const phoneMatch = cellStr.match(/1[3-9]\d{9}/);
                            if (phoneMatch) {
                                phone = phoneMatch[0];
                            }
                        }
                        
                        // 查找昵称（非手机号且非数字的文本）
                        if (!name && !cellStr.match(/1[3-9]\d{9}/) && isNaN(cellStr) && cellStr.length > 1) {
                            name = cellStr;
                        }
                        
                        // 查找场次信息
                        const sessionMatch = cellStr.match(/半月谈场次(\d+)/);
                        if (sessionMatch) {
                            sessions = parseInt(sessionMatch[1]);
                        }
                    }
                }
                
                if (name && phone) {
                    students.push({ name, phone, sessions });
                }
            }
        }
        
        const preview = document.getElementById('import-preview');
        preview.innerHTML = `
            <table class="import-preview">
                <thead>
                    <tr>
                        <th>姓名</th>
                        <th>手机号</th>
                        <th>场次</th>
                    </tr>
                </thead>
                <tbody>
                    ${students.slice(0, 5).map(row => `
                        <tr>
                            <td>${row.name}</td>
                            <td>${row.phone}</td>
                            <td>${row.sessions}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
            <p>共 ${jsonData.length - 1} 条数据，有效数据 ${students.length} 条</p>
        `;
        
        window.importData = students;
    };
    
    reader.readAsArrayBuffer(file);
}

async function importStudents() {
    if (!window.importData || window.importData.length === 0) {
        alert('请先选择Excel文件');
        return;
    }
    
    const students = window.importData;
    
    if (students.length === 0) {
        alert('没有有效的学员数据');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/students/import`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ students })
        });
        
        const result = await response.json();
        if (result.success) {
            alert(result.message);
            closeModal();
            fetchStudents();
        } else {
            alert(result.message || '导入学员失败');
        }
    } catch (error) {
        console.error('导入学员失败:', error);
        alert('导入学员失败');
    }
}

function searchStudents() {
    const keyword = document.getElementById('student-search').value.toLowerCase();
    const filteredStudents = currentStudents.filter(student => 
        student.name.toLowerCase().includes(keyword) || 
        student.phone.includes(keyword)
    );
    renderStudentsTable(filteredStudents);
}

function filterCourses() {
    fetchCourses();
}

document.addEventListener('DOMContentLoaded', () => {
    fetchStudents();
});