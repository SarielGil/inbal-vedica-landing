(() => {
    const form = document.getElementById('dosha-reflection-test');

    if (!form) {
        return;
    }

    const result = document.getElementById('dosha-reflection-result');
    const resultTitle = document.getElementById('dosha-reflection-result-title');
    const resultText = document.getElementById('dosha-reflection-result-text');
    const error = document.getElementById('dosha-reflection-error');
    const expectedAnswers = 12;
    let hasTrackedCompletion = false;
    const patterns = {
        vata: {
            name: 'מאפייני הדושה הבולטים מזכירים בעיקר ואטה',
            description: 'בתשובות בלטו יותר תנועה, שינוי, יובש, קור וחוסר סדירות — איכויות המשויכות במסורת לוואטה.', tips: ['שעות קבועות לארוחות ולשינה מרגיעות דפוס ואטה.','אוכל חם, רך ומבושל עם מעט שומן טוב נוטה להיטיב.']
        },
        pitta: {
            name: 'מאפייני הדושה הבולטים מזכירים בעיקר פיטה',
            description: 'בתשובות בלטו יותר חום, חדות, עוצמה ורגישות — איכויות המשויכות במסורת לפיטה.', tips: ['ארוחות בזמן קבוע בלי לדלג מרגיעות דפוס פיטה.','תיבול מתון ומזון קריר ורענן נוטים להיטיב.']
        },
        kapha: {
            name: 'מאפייני הדושה הבולטים מזכירים בעיקר קאפה',
            description: 'בתשובות בלטו יותר כבדות, איטיות, קרירות ויציבות — איכויות המשויכות במסורת לקאפה.', tips: ['תנועה יומית קבועה, גם קצרה, מניעה דפוס קאפה.','ארוחות קלות וחמות עם תבלינים מחממים נוטות להיטיב.']
        }
    };

    const progressBar = document.getElementById('dosha-quiz-progress');
    const progressText = document.getElementById('dosha-quiz-progress-text');
    form.addEventListener('change', () => {
        const answered = new Set([...new FormData(form).keys()]).size;
        if (progressBar) progressBar.style.width = `${(answered / expectedAnswers) * 100}%`;
        if (progressText) progressText.textContent = `${answered} מתוך ${expectedAnswers} שאלות נענו`;
    });

    form.addEventListener('submit', (event) => {
        event.preventDefault();

        const answers = [...new FormData(form).values()];

        if (answers.length !== expectedAnswers) {
            error.classList.remove('hidden');
            result.classList.add('hidden');
            return;
        }

        const counts = answers.reduce((totals, answer) => {
            totals[answer] += 1;
            return totals;
        }, { vata: 0, pitta: 0, kapha: 0 });
        const highestScore = Math.max(...Object.values(counts));
        const leadingPatterns = Object.keys(counts).filter((pattern) => counts[pattern] === highestScore);

        error.classList.add('hidden');

        if (leadingPatterns.length === 1) {
            const pattern = patterns[leadingPatterns[0]];
            resultTitle.textContent = pattern.name;
            resultText.textContent = `${pattern.description} זו אינה קביעה ש״זו הדושה שלך״, אלא תמונת מצב מצומצמת של התקופה האחרונה.`;
        } else {
            const names = leadingPatterns.map((pattern) => patterns[pattern].name.replace('מאפייני הדושה הבולטים מזכירים בעיקר ', ''));
            resultTitle.textContent = 'עלה דפוס מעורב';
            resultText.textContent = `התשובות התחלקו בין ${names.join(' ו־')}. דפוסים מעורבים שכיחים, ותוצאה כזאת מזכירה למה לא נכון לצמצם אדם לדושה אחת או להסיק ממנה אבחנה.`;
        }

        const labels = { vata: 'ואטה', pitta: 'פיטה', kapha: 'קאפה' };
        const breakdown = document.getElementById('dosha-reflection-breakdown');
        const pct = Object.fromEntries(Object.entries(counts).map(([k, v]) => [k, Math.round((v / expectedAnswers) * 100)]));
        if (breakdown) {
            breakdown.innerHTML = Object.keys(counts).map((k) =>
                `<div style="display:flex;align-items:center;gap:.5rem;margin:.25rem 0"><span style="min-width:3.5rem">${labels[k]}</span><span style="flex:1;height:.6rem;background:#d1fae5;border-radius:999px;overflow:hidden"><span style="display:block;height:100%;width:${pct[k]}%;background:#047857"></span></span><strong>${pct[k]}%</strong></div>`
            ).join('');
        }
        const tipsList = document.getElementById('dosha-reflection-tips');
        if (tipsList) {
            const lead = leadingPatterns[0];
            tipsList.innerHTML = (patterns[lead].tips || []).map((tip) => `<li>${tip}</li>`).join('');
        }

        const whatsappLink = document.getElementById('dosha-quiz-whatsapp');
        if (whatsappLink) {
            const message = `היי ענבל, השלמתי את שאלון מאפייני הדושות באתר. התוצאה: ${resultTitle.textContent} (ואטה ${pct.vata}%, פיטה ${pct.pitta}%, קאפה ${pct.kapha}%). אשמח לבדוק התאמה לפגישת אבחון איורוודית אישית.`;
            whatsappLink.href = `https://wa.me/972545774407?text=${encodeURIComponent(message)}`;
        }

        result.classList.remove('hidden');
        result.focus();

        if (!hasTrackedCompletion && typeof window.gtag === 'function') {
            window.gtag('event', 'dosha_quiz_complete', {
                event_category: 'engagement',
                cta_location: 'dosha-reflection-test',
                transport_type: 'beacon'
            });
            hasTrackedCompletion = true;
        }
    });

    form.addEventListener('reset', () => {
        error.classList.add('hidden');
        result.classList.add('hidden');
        resultTitle.textContent = '';
        resultText.textContent = '';
    });
})();
