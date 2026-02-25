// ==================== 파한뿌리 공통 챗봇 시스템 ====================
// 이 파일을 모든 HTML에 포함하면 DB 기반 지능형 챗봇이 작동합니다.

// 1. Firebase 초기화 (이미 초기화되어 있으면 스킵)
const initChatbotFirebase = () => {
    if (typeof firebase === 'undefined') {
        console.error('Firebase SDK가 로드되지 않았습니다.');
        return null;
    }

    const firebaseConfig = {
        apiKey: "AIzaSyDDLZoC-p5m3IhoBNpwOARsL11omDYihLI",
        authDomain: "pahanpuri-4f4e8.firebaseapp.com",
        projectId: "pahanpuri-4f4e8",
        storageBucket: "pahanpuri-4f4e8.firebasestorage.app",
        messagingSenderId: "354388964063",
        appId: "1:354388964063:web:336a267be4a343aae0ef6a"
    };

    if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
    }
    return firebase.firestore();
};

// 2. 전역 회원 데이터 저장소
let globalMembersData = [];

// 3. DB에서 회원 데이터 불러오기
const loadMembersForChatbot = async () => {
    const db = initChatbotFirebase();
    if (!db) return;

    try {
        const snapshot = await db.collection("members").get();
        globalMembersData = [];
        snapshot.forEach(doc => {
            globalMembersData.push({ id: doc.id, ...doc.data() });
        });
        console.log(`✅ 챗봇 DB 로드 완료: ${globalMembersData.length}명의 회원 정보`);
    } catch (error) {
        console.error("❌ 챗봇 DB 로드 실패:", error);
    }
};

// 4. 지능형 답변 생성 함수
const generateSmartReply = (question, members) => {
    const q = question.toLowerCase();
    
    // 인사말
    if (q.includes('안녕') || q.includes('하이') || q.includes('hello')) {
        return `안녕하세요! 현재 파한뿌리 네트워크에는 <strong>${members.length}명</strong>의 리더님이 활동 중이십니다. 어떤 분야의 리더님을 찾으시나요? 🌱`;
    }
    
    // 특정 이름 검색
    const nameMatch = members.find(m => m.name && q.includes(m.name));
    if (nameMatch) {
        return `
            <strong>${nameMatch.name}</strong> 리더님을 찾으셨네요!<br><br>
            📌 <strong>전문분야:</strong> ${nameMatch.skill || '미등록'}<br>
            💼 <strong>경력:</strong> ${nameMatch.career || '정보 없음'}<br>
            📧 <strong>연락처:</strong> ${nameMatch.contact || '비공개'}<br><br>
            회원 네트워크에서 상세 프로필을 확인하실 수 있습니다!
        `;
    }
    
    // 전문분야별 검색
    const skillKeywords = {
        '법률': ['법률', '변호사', '공익', '로펌'],
        '경영': ['경영', '마케팅', '전략', 'CEO', '대표'],
        '의료': ['의료', '의사', '간호사', '보건', '병원'],
        'IT': ['IT', '개발', '프로그래머', '코딩', '기술', '소프트웨어'],
        '교육': ['교육', '강사', '선생님', '컨설팅'],
        '언론': ['언론', '기자', '작가', '방송'],
        '엔터': ['엔터', '공연', '예술', '배우', '가수'],
        '광고': ['광고', '디자인', '크리에이티브'],
        '미용': ['미용', '패션', '스타일'],
        '체육': ['체육', '운동', '건강', '트레이너'],
        '건설': ['건설', '부동산', '건축'],
        '군인': ['군인', '경찰', '소방']
    };
    
    for (const [category, keywords] of Object.entries(skillKeywords)) {
        if (keywords.some(keyword => q.includes(keyword))) {
            const experts = members.filter(m => m.skill && m.skill.includes(category));
            
            if (experts.length > 0) {
                const names = experts.slice(0, 5).map(m => m.name).join(', ');
                return `
                    <strong>${category}</strong> 분야 전문가를 찾으셨네요!<br><br>
                    👥 현재 <strong>${experts.length}명</strong>의 리더님이 활동 중입니다:<br>
                    ${names}${experts.length > 5 ? ' 외 ' + (experts.length - 5) + '명' : ''}<br><br>
                    회원 네트워크 페이지에서 더 자세히 확인하실 수 있습니다! 🔍
                `;
            } else {
                return `현재 <strong>${category}</strong> 분야로 등록된 리더님이 없습니다. 다른 분야를 검색해 보시겠어요? 😊`;
            }
        }
    }
    
    // 통계 관련
    if (q.includes('몇 명') || q.includes('인원') || q.includes('회원') || q.includes('통계')) {
        const skillCount = {};
        members.forEach(m => {
            const skill = m.skill || '기타';
            skillCount[skill] = (skillCount[skill] || 0) + 1;
        });
        
        const top3 = Object.entries(skillCount)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([skill, count]) => `${skill}: ${count}명`)
            .join(', ');
        
        return `
            📊 <strong>파한뿌리 네트워크 현황</strong><br><br>
            👥 전체 회원: <strong>${members.length}명</strong><br>
            🏆 주요 분야: ${top3}<br><br>
            각 분야의 리더님들이 함께 성장하고 있습니다! 🌱
        `;
    }
    
    // 신규 회원
    if (q.includes('신규') || q.includes('최근') || q.includes('새로')) {
        const recent = members
            .filter(m => m.createdAt)
            .sort((a, b) => {
                const aDate = a.createdAt.toDate ? a.createdAt.toDate() : new Date(a.createdAt);
                const bDate = b.createdAt.toDate ? b.createdAt.toDate() : new Date(b.createdAt);
                return bDate - aDate;
            })
            .slice(0, 5);
        
        if (recent.length > 0) {
            const names = recent.map(m => m.name).join(', ');
            return `
                🆕 <strong>최근 합류하신 리더님들:</strong><br><br>
                ${names}<br><br>
                회원 네트워크에서 '신규가입' 필터로 더 자세히 확인하실 수 있습니다!
            `;
        }
    }
    
    // 연락처 관련
    if (q.includes('연락') || q.includes('이메일') || q.includes('전화')) {
        return `
            각 리더님의 연락처는 개인정보 보호를 위해 회원 네트워크의 상세 프로필에서만 확인 가능합니다. 📧<br><br>
            회원 카드를 클릭하시면 등록된 연락처를 보실 수 있습니다!
        `;
    }

    // 기부/봉사 관련
    if (q.includes('기부') || q.includes('회비')) {
        return `
            파한뿌리 정기 운영 회비는 <strong>월 10,000원</strong>입니다.<br><br>
            💳 재무 책임자: <strong>소혜림 변호사님</strong><br>
            모든 회비는 봉사 활동비 및 운영비로 전액 투명하게 사용됩니다. 🌱
        `;
    }

    if (q.includes('봉사') || q.includes('활동')) {
        return `
            파한뿌리의 주요 활동:<br><br>
            🧱 <strong>연탄 나눔 봉사</strong> (매년 1월)<br>
            🍚 <strong>청량리 밥퍼 봉사</strong> (수시 진행)<br>
            💡 <strong>지식 환원 프로젝트</strong> (전문성 기부)<br><br>
            활동기록 페이지에서 자세한 내용을 확인하실 수 있습니다!
        `;
    }
    
    // 도움말
    if (q.includes('도움') || q.includes('사용법') || q.includes('어떻게')) {
        return `
            <strong>💬 챗봇 사용 가이드</strong><br><br>
            ✅ 이름으로 검색: "홍길동 리더님 찾아줘"<br>
            ✅ 분야로 검색: "IT 분야 전문가는?"<br>
            ✅ 통계 확인: "회원 몇 명이야?"<br>
            ✅ 신규 회원: "최근 가입자 누구야?"<br>
            ✅ 활동 정보: "봉사 활동은?"<br><br>
            궁금한 점이 있으시면 편하게 물어보세요! 🌱
        `;
    }
    
    // 기본 응답
    return `
        질문을 이해하지 못했어요. 😅<br><br>
        다음과 같이 물어보시면 답변해드릴 수 있습니다:<br>
        • "IT 분야 전문가 찾아줘"<br>
        • "홍길동 리더님 정보"<br>
        • "전체 회원 몇 명?"<br>
        • "최근 가입자는?"<br>
        • "봉사 활동은?"<br><br>
        또는 "도움말"을 입력해 주세요! 💡
    `;
};

// 5. 챗봇 대화 함수 (모든 페이지 공통)
window.talk = async function() {
    const input = document.getElementById('user-input') || document.getElementById('chat-input');
    const box = document.getElementById('chat-box') || document.getElementById('chat-msgs');
    
    if (!input || !box || !input.value.trim()) return;

    const question = input.value.trim();
    
    // 사용자 메시지 표시
    const uMsg = document.createElement('div');
    uMsg.className = 'user-msg';
    uMsg.innerText = question;
    box.appendChild(uMsg);
    
    input.value = '';
    box.scrollTop = box.scrollHeight;

    // 로딩 메시지
    const loadingMsg = document.createElement('div');
    loadingMsg.className = 'bot-msg';
    loadingMsg.innerText = "답변을 준비하고 있습니다... 🌱";
    box.appendChild(loadingMsg);
    box.scrollTop = box.scrollHeight;

    try {
        // DB 데이터가 없으면 불러오기
        if (globalMembersData.length === 0) {
            await loadMembersForChatbot();
        }

        // 로딩 메시지 제거
        box.removeChild(loadingMsg);

        // 지능형 답변 생성
        let reply = generateSmartReply(question, globalMembersData);
        
        // 봇 응답 표시
        const bMsg = document.createElement('div');
        bMsg.className = 'bot-msg';
        bMsg.innerHTML = reply;
        box.appendChild(bMsg);
        box.scrollTop = box.scrollHeight;
        
    } catch (error) {
        console.error("챗봇 오류:", error);
        box.removeChild(loadingMsg);
        
        const errorMsg = document.createElement('div');
        errorMsg.className = 'bot-msg';
        errorMsg.innerText = "죄송합니다. 일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요. 🙏";
        box.appendChild(errorMsg);
        box.scrollTop = box.scrollHeight;
    }
};

// 6. 챗봇 토글 함수
window.toggleChat = function() {
    const win = document.getElementById('chatbot-window');
    if (win) {
        const isVisible = win.style.display === 'flex';
        win.style.display = isVisible ? 'none' : 'flex';
    }
};

// 7. 페이지 로드 시 데이터 미리 로드 (선택사항)
window.addEventListener('DOMContentLoaded', () => {
    loadMembersForChatbot();
});

console.log('✅ 파한뿌리 공통 챗봇 시스템이 로드되었습니다.');