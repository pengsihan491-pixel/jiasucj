const API_BASE = 'http://localhost:3006/api';

// 课程推荐数据（支持不定期更新）
const recommendedCourses = [
    {
        id: 1,
        title: '2026年宏观经济分析与投资策略',
        description: '李孔岳教授深度解析2026年宏观经济形势，为您提供专业的投资策略建议，帮助您在复杂的市场环境中把握投资机会。',
        image: '课程缩略图1',
        link: 'https://oiqej.xetslk.com/s/BS6y0'
    },
    {
        id: 2,
        title: '价值投资实战技巧',
        description: '从基本面分析到技术分析，全面掌握价值投资的核心方法，让您的投资更加稳健和高效。',
        image: '课程缩略图2',
        link: 'https://oiqej.xetslk.com/s/BS6y0'
    },
    {
        id: 3,
        title: '行业龙头企业分析',
        description: '深入分析各行业龙头企业的竞争优势和发展前景，帮助您找到具有长期投资价值的优质企业。',
        image: '课程缩略图3',
        link: 'https://oiqej.xetslk.com/s/BS6y0'
    }
];

async function querySessions() {
    const phone = document.getElementById('phone-input').value.trim();
    
    if (!phone) {
        alert('请输入手机号');
        return;
    }
    
    if (!/^1[3-9]\d{9}$/.test(phone)) {
        alert('请输入正确的手机号');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/query?phone=${encodeURIComponent(phone)}`);
        const result = await response.json();
        
        if (result.success) {
            displayStudentInfo(result.data);
        } else {
            displayError(result.message || '未找到该学员信息');
        }
    } catch (error) {
        console.error('查询失败:', error);
        displayError('查询失败，请稍后重试');
    }
}

function displayStudentInfo(data) {
    document.getElementById('result-section').style.display = 'block';
    document.getElementById('error-section').style.display = 'none';
    
    const student = data.student;
    document.getElementById('student-phone').textContent = student.phone;
    document.getElementById('remaining-sessions').textContent = student.remaining_sessions;
    
    const statusElement = document.getElementById('student-status');
    if (data.status === 'active') {
        statusElement.textContent = '有效';
        statusElement.style.color = '#ff3b30';
        statusElement.style.fontWeight = 'bold';
    } else {
        statusElement.textContent = '已过期';
        statusElement.style.color = '#999';
    }
    
    // 显示课程推荐
    displayRecommendedCourses();
}

function displayError(message) {
    document.getElementById('result-section').style.display = 'none';
    document.getElementById('error-section').style.display = 'block';
    document.getElementById('error-text').textContent = message;
}

function resetSearch() {
    document.getElementById('phone-input').value = '';
    document.getElementById('result-section').style.display = 'none';
    document.getElementById('error-section').style.display = 'none';
}

function displayRecommendedCourses() {
    const recommendationList = document.getElementById('recommendation-list');
    recommendationList.innerHTML = recommendedCourses.map(course => `
        <div class="recommendation-item">
            <div class="recommendation-image">
                ${course.image}
            </div>
            <div class="recommendation-content">
                <div class="recommendation-title">${course.title}</div>
                <div class="recommendation-description">${course.description}</div>
                <div class="recommendation-action">
                    <a href="${course.link}" target="_blank">
                        <button class="btn btn-view-details">查看详情</button>
                    </a>
                </div>
            </div>
        </div>
    `).join('');
}

document.getElementById('phone-input').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        querySessions();
    }
});