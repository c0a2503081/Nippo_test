document.addEventListener('DOMContentLoaded', () => {
    const dateInput = document.getElementById('report-date');
    const dayOfWeekSpan = document.getElementById('day-of-week');
    const dynamicContent = document.getElementById('dynamic-content');
    const form = document.getElementById('report-form');
    const submitBtn = document.getElementById('submit-btn');

    const schedule = {
        1: ['ヒューマンインタフェース', 'javaプログラミング'],
        2: ['コンピュータアーキテクチャ', '情報セキュリティ', 'プロジェクト演習'],
        3: ['アカデミックスキルズ'],
        4: ['integrated english I', '国際関係論', '現代社会論'],
        5: ['データと統計', '中国語', '線形代数 I'],
        6: [], // 土曜日
        0: []  // 日曜日
    };

    const daysStr = ['日曜日', '月曜日', '火曜日', '水曜日', '木曜日', '金曜日', '土曜日'];

    // State
    let currentState = {
        classes: {}, // { "className": rating }
        selfStudy: { text: '', rating: null }
    };

    // Set today's date
    const today = new Date();
    const offset = today.getTimezoneOffset();
    const localToday = new Date(today.getTime() - (offset*60*1000));
    dateInput.value = localToday.toISOString().split('T')[0];

    function updateForm() {
        const dateVal = dateInput.value;
        if (!dateVal) return;

        const selectedDate = new Date(dateVal);
        const day = selectedDate.getDay();
        dayOfWeekSpan.textContent = daysStr[day];

        dynamicContent.innerHTML = '';
        currentState = { classes: {}, selfStudy: { text: '', rating: null } };
        submitBtn.style.display = 'block';

        if (day === 6) {
            // Saturday
            dynamicContent.innerHTML = '<div class="rest-message">土曜日は休養のため日報はありません 🌱</div>';
            submitBtn.style.display = 'none';
            return;
        }

        const isWeekday = day >= 1 && day <= 5;
        const classes = isWeekday ? schedule[day] : [];

        // Generate Class Sections
        if (isWeekday) {
            classes.forEach((cls) => {
                currentState.classes[cls] = null; // init
                const section = document.createElement('div');
                section.className = 'section';
                section.innerHTML = `
                    <div class="section-title">授業: ${cls}</div>
                    <div style="font-size: 0.9em; color: var(--text-secondary);">理解度を選択してください (1〜5)</div>
                    <div class="rating-container" data-target="${cls}" data-type="class">
                        ${[1,2,3,4,5].map(n => `<button type="button" class="rating-btn" data-val="${n}">${n}</button>`).join('')}
                    </div>
                `;
                dynamicContent.appendChild(section);
            });
        }

        // Generate Self-study Section
        const selfStudySection = document.createElement('div');
        selfStudySection.className = 'section';
        selfStudySection.innerHTML = `
            <div class="section-title">自習</div>
            <div class="textarea-container">
                <textarea id="self-study-text" placeholder="自習内容を記述してください..."></textarea>
            </div>
            <div style="margin-top: 15px; font-size: 0.9em; color: var(--text-secondary);">自習の理解度を選択してください (1〜5)</div>
            <div class="rating-container" data-target="selfStudy" data-type="self">
                ${[1,2,3,4,5].map(n => `<button type="button" class="rating-btn" data-val="${n}">${n}</button>`).join('')}
            </div>
        `;
        dynamicContent.appendChild(selfStudySection);

        // Attach event listeners
        attachEventListeners();
    }

    function attachEventListeners() {
        // Rating buttons
        document.querySelectorAll('.rating-container').forEach(container => {
            const target = container.getAttribute('data-target');
            const type = container.getAttribute('data-type');
            const buttons = container.querySelectorAll('.rating-btn');

            buttons.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const val = e.target.getAttribute('data-val');
                    // update state
                    if (type === 'class') {
                        currentState.classes[target] = val;
                    } else {
                        currentState.selfStudy.rating = val;
                    }
                    // update UI
                    buttons.forEach(b => b.classList.remove('active'));
                    e.target.classList.add('active');
                });
            });
        });

        // Textarea
        const textarea = document.getElementById('self-study-text');
        if (textarea) {
            textarea.addEventListener('input', (e) => {
                currentState.selfStudy.text = e.target.value;
            });
        }
    }

    dateInput.addEventListener('change', updateForm);

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const dateVal = dateInput.value;
        const selectedDate = new Date(dateVal);
        const day = selectedDate.getDay();

        // Validation
        const isWeekday = day >= 1 && day <= 5;
        if (isWeekday) {
            const missingClasses = Object.keys(currentState.classes).filter(cls => !currentState.classes[cls]);
            if (missingClasses.length > 0) {
                alert('すべての授業の理解度を選択してください。');
                return;
            }
        }
        if (!currentState.selfStudy.text.trim()) {
            alert('自習内容を入力してください。');
            return;
        }
        if (!currentState.selfStudy.rating) {
            alert('自習の理解度を選択してください。');
            return;
        }

        // Build email body
        let body = `【日報】${dateVal} (${daysStr[day]})\n\n`;

        if (isWeekday) {
            body += `■ 授業内容と理解度\n`;
            for (const [cls, rating] of Object.entries(currentState.classes)) {
                body += `- ${cls} (理解度: ${rating})\n`;
            }
            body += `\n`;
        }

        body += `■ 自習\n`;
        body += `内容:\n${currentState.selfStudy.text}\n`;
        body += `理解度: ${currentState.selfStudy.rating}\n`;

        const subject = `【日報】${dateVal} のご報告`;
        
        // Gmail creation URL
        const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        
        window.open(gmailUrl, '_blank');
    });

    // Initialize
    updateForm();
});
