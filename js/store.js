/* ==========================================================================
   DayFlow Store: Client-side state, sample data, and safe localStorage I/O
   ========================================================================== */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'dayflow_state_v1';

  function isoDateOffset(offsetDays) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + offsetDays);
    return d.toISOString().slice(0, 10);
  }

  function todayISO() {
    return isoDateOffset(0);
  }

  function uid(prefix) {
    return prefix + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
  }

  function createSampleState(lang) {
    const activeLang = lang === 'en' ? 'en' : 'fa';
    const isFa = activeLang === 'fa';
    const today = todayISO();
    const d1 = isoDateOffset(-1);
    const d2 = isoDateOffset(-2);
    const d3 = isoDateOffset(-3);
    const d4 = isoDateOffset(-4);
    const d5 = isoDateOffset(-5);
    const d6 = isoDateOffset(-6);

    return {
      version: 2,
      prefs: {
        lang: activeLang,
        mode: 'modern',
        accent: 'default',
        density: 'comfortable',
        userName: isFa ? 'دوست عزیز' : 'Friend',
        soundEnabled: true
      },
      tasks: isFa ? [
        {
          id: uid('t'),
          title: 'مرور اولویت‌های امروز و زمان‌بندی صبح',
          priority: 'high',
          category: 'Work',
          done: false,
          createdAt: today
        },
        {
          id: uid('t'),
          title: 'ارسال گزارش کوتاه هفتگی برای تیم',
          priority: 'high',
          category: 'Work',
          done: false,
          createdAt: today
        },
        {
          id: uid('t'),
          title: 'خرید مواد غذایی تازه و دانه قهوه',
          priority: 'medium',
          category: 'Personal',
          done: false,
          createdAt: today
        },
        {
          id: uid('t'),
          title: '۳۰ دقیقه پیاده‌روی یا حرکات کششی',
          priority: 'medium',
          category: 'Health',
          done: true,
          createdAt: today
        },
        {
          id: uid('t'),
          title: 'مطالعه ۱۵ صفحه کتاب پیش از خواب',
          priority: 'low',
          category: 'Learning',
          done: false,
          createdAt: today
        }
      ] : [
        {
          id: uid('t'),
          title: 'Review today’s priorities and time-block the morning',
          priority: 'high',
          category: 'Work',
          done: false,
          createdAt: today
        },
        {
          id: uid('t'),
          title: 'Send weekly project status note to the team',
          priority: 'high',
          category: 'Work',
          done: false,
          createdAt: today
        },
        {
          id: uid('t'),
          title: 'Pick up fresh groceries & coffee beans',
          priority: 'medium',
          category: 'Personal',
          done: false,
          createdAt: today
        },
        {
          id: uid('t'),
          title: '30-minute brisk walk or stretching session',
          priority: 'medium',
          category: 'Health',
          done: true,
          createdAt: today
        },
        {
          id: uid('t'),
          title: 'Read 15 pages of current book before bed',
          priority: 'low',
          category: 'Learning',
          done: false,
          createdAt: today
        }
      ],
      notes: isFa ? [
        {
          id: uid('n'),
          title: 'یادداشت تمرکز صبحگاهی',
          tag: 'Daily',
          pinned: true,
          updatedAt: new Date().toISOString(),
          body: 'سه خروجی اصلی امروز:\n۱. تکمیل پیش‌نویس خلاصه فصلی پیش از ناهار.\n۲. پاسخ به پیام‌های مهم در دو بازه ۱۵ دقیقه‌ای.\n۳. یک استراحت کوتاه بدون صفحه‌نمایش در میانه روز.\n\nیادآوری کوچک: پیشرفت پیوسته همیشه از کمال‌گرایی بهتر است.'
        },
        {
          id: uid('n'),
          title: 'کارها و ایده‌های آخر هفته',
          tag: 'Personal',
          pinned: false,
          updatedAt: new Date(Date.now() - 3600000 * 6).toISOString(),
          body: '- مرتب‌کردن کابل‌های میز و بکاپ گرفتن از عکس‌ها\n- امتحان کردن یک روش دم‌آوری قهوه جدید\n- هماهنگی شام با دوستان'
        },
        {
          id: uid('n'),
          title: 'نکته‌های خواندنی',
          tag: 'Learning',
          pinned: false,
          updatedAt: new Date(Date.now() - 86400000).toISOString(),
          body: 'سیستم‌های ساده از هدف‌های بزرگ مؤثرترند؛ کار درست را کوچک، واضح و شروع‌کردنش را آسان کن.'
        }
      ] : [
        {
          id: uid('n'),
          title: 'Morning Focus Scratchpad',
          tag: 'Daily',
          pinned: true,
          updatedAt: new Date().toISOString(),
          body: 'Top 3 outcomes for today:\n1. Finish the quarterly summary draft before lunch.\n2. Clear unread messages in two focused 15-minute batches.\n3. Take a real screen-free break mid-afternoon.\n\nSmall reminder: steady progress beats perfection.'
        },
        {
          id: uid('n'),
          title: 'Weekend Errands & Ideas',
          tag: 'Personal',
          pinned: false,
          updatedAt: new Date(Date.now() - 3600000 * 6).toISOString(),
          body: '- Organize desk cables and backup photos\n- Try a new pour-over coffee recipe\n- Book dinner reservation with friends'
        },
        {
          id: uid('n'),
          title: 'Quick Reading Highlights',
          tag: 'Learning',
          pinned: false,
          updatedAt: new Date(Date.now() - 86400000).toISOString(),
          body: 'Systems beat goals when it comes to consistency. Make the default action obvious, small, and easy to start.'
        }
      ],
      habits: isFa ? [
        {
          id: uid('h'),
          name: 'نوشیدن ۲ لیتر آب',
          history: { [d6]: true, [d5]: true, [d4]: true, [d3]: true, [d2]: true, [d1]: true, [today]: true }
        },
        {
          id: uid('h'),
          name: 'تحرک صبحگاهی (۲۰ دقیقه)',
          history: { [d6]: true, [d4]: true, [d3]: true, [d2]: true, [d1]: true, [today]: false }
        },
        {
          id: uid('h'),
          name: 'مطالعه یا یادگیری (۲۰ دقیقه)',
          history: { [d5]: true, [d3]: true, [d2]: true, [d1]: true, [today]: false }
        },
        {
          id: uid('h'),
          name: 'دوری از صفحه‌نمایش قبل خواب',
          history: { [d4]: true, [d2]: true, [d1]: true, [today]: false }
        }
      ] : [
        {
          id: uid('h'),
          name: 'Hydrate (2L water)',
          history: { [d6]: true, [d5]: true, [d4]: true, [d3]: true, [d2]: true, [d1]: true, [today]: true }
        },
        {
          id: uid('h'),
          name: 'Morning movement (20m)',
          history: { [d6]: true, [d4]: true, [d3]: true, [d2]: true, [d1]: true, [today]: false }
        },
        {
          id: uid('h'),
          name: 'Read or study (20m)',
          history: { [d5]: true, [d3]: true, [d2]: true, [d1]: true, [today]: false }
        },
        {
          id: uid('h'),
          name: 'No screens 30m before bed',
          history: { [d4]: true, [d2]: true, [d1]: true, [today]: false }
        }
      ],
      focus: {
        sessionsCompleted: 2,
        totalMinutes: 50,
        log: isFa ? [
          { label: 'تمرکز (۲۵ دقیقه)', at: '09:15 AM' },
          { label: 'تمرکز (۲۵ دقیقه)', at: '10:05 AM' }
        ] : [
          { label: 'Focus (25m)', at: '09:15 AM' },
          { label: 'Focus (25m)', at: '10:05 AM' }
        ]
      },
      calcHistory: [
        { expr: '124.5 × 3', result: '373.5' },
        { expr: '1800 ÷ 12', result: '150' }
      ],
      budget: isFa ? [
        { id: uid('b'), desc: 'دریافتی پروژه فریلنس', amount: 450.00, type: 'income', category: 'Income', date: d1 },
        { id: uid('b'), desc: 'قهوه و شیرینی', amount: 9.75, type: 'expense', category: 'Food', date: today },
        { id: uid('b'), desc: 'شارژ کارت مترو و رفت‌وآمد', amount: 32.00, type: 'expense', category: 'Transport', date: today },
        { id: uid('b'), desc: 'خرید روزانه سوپرمارکت', amount: 54.40, type: 'expense', category: 'Groceries', date: d1 }
      ] : [
        { id: uid('b'), desc: 'Freelance milestone payout', amount: 450.00, type: 'income', category: 'Income', date: d1 },
        { id: uid('b'), desc: 'Coffee & pastry', amount: 9.75, type: 'expense', category: 'Food', date: today },
        { id: uid('b'), desc: 'Metro transit pass reload', amount: 32.00, type: 'expense', category: 'Transport', date: today },
        { id: uid('b'), desc: 'Grocery market run', amount: 54.40, type: 'expense', category: 'Groceries', date: d1 }
      ]
    };
  }

  function loadState() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createSampleState('fa');
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return createSampleState('fa');
      const lang = (parsed.prefs && parsed.prefs.lang === 'en') ? 'en' : 'fa';
      const base = createSampleState(lang);
      return {
        version: 2,
        prefs: Object.assign({}, base.prefs, parsed.prefs || {}, { lang }),
        tasks: Array.isArray(parsed.tasks) ? parsed.tasks : base.tasks,
        notes: Array.isArray(parsed.notes) ? parsed.notes : base.notes,
        habits: Array.isArray(parsed.habits) ? parsed.habits : base.habits,
        focus: Object.assign({}, base.focus, parsed.focus || {}),
        calcHistory: Array.isArray(parsed.calcHistory) ? parsed.calcHistory : [],
        budget: Array.isArray(parsed.budget) ? parsed.budget : base.budget
      };
    } catch (e) {
      return createSampleState('fa');
    }
  }

  function saveState(state) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      return false;
    }
  }

  function computeStreak(history) {
    if (!history) return 0;
    let streak = 0;
    let startOffset = history[todayISO()] ? 0 : -1;
    for (let i = startOffset; i >= -365; i--) {
      if (history[isoDateOffset(i)]) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  }

  global.DayFlowStore = {
    STORAGE_KEY,
    isoDateOffset,
    todayISO,
    uid,
    createSampleState,
    loadState,
    saveState,
    computeStreak
  };
})(window);
