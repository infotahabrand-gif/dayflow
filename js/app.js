/* ==========================================================================
   DayFlow Application Logic
   Bilingual (fa/RTL & en/LTR), Classic/Modern switching, Web Audio tick FX
   ========================================================================== */

(function () {
  'use strict';

  const Store = window.DayFlowStore;
  let state = Store.loadState();

  // Transient UI state
  let currentView = 'overview';
  let taskFilter = 'all';
  let taskCatFilter = 'All';
  let taskSearch = '';
  let editingTaskId = null;

  let activeNoteId = state.notes[0] ? state.notes[0].id : null;
  let noteSearch = '';
  let noteSaveTimer = null;

  let focusTab = 'pomodoro';
  let pomoPreset = 'focus';
  let pomoCustomMin = 30;
  let pomoTotalSec = 25 * 60;
  let pomoRemainSec = 25 * 60;
  let pomoRunning = false;
  let pomoInterval = null;

  let swElapsedMs = 0;
  let swRunning = false;
  let swStartPerf = 0;
  let swInterval = null;
  let swLaps = [];

  let toolTab = 'calculator';
  let calcDisplay = '0';
  let calcExpr = '';
  let calcFresh = true;

  let budgetFilter = 'all';
  let modalConfirmFn = null;
  let sharedAudioCtx = null;

  // ---------- Translations (fa / en) ----------
  const I18N = {
    fa: {
      pageTitle: 'DayFlow — همراه روزانه',
      brandSub: 'فضای کار روزانه',
      storedLocally: 'ذخیره‌سازی امن در مرورگر شما',
      navToday: 'امروز',
      navTasks: 'کارها',
      navNotes: 'یادداشت‌ها',
      navNotesShort: 'یادداشت',
      navFocus: 'تایمر تمرکز',
      navFocusShort: 'تمرکز',
      navHabits: 'عادت‌ها',
      navTools: 'ابزارها',
      navSettings: 'تنظیمات',
      navMore: 'بیشتر',
      viewTitles: {
        overview: 'نمای امروز',
        tasks: 'مدیریت کارها',
        notes: 'یادداشت‌ها',
        focus: 'تایمر تمرکز',
        habits: 'پیگیری عادت‌ها',
        tools: 'ابزارهای سریع',
        settings: 'تنظیمات و پشتیبان'
      },
      modeClassic: 'کلاسیک',
      modeModern: 'مدرن',
      dailySnapshot: 'خلاصه امروز',
      kpiTasks: 'کارهای انجام‌شده',
      kpiHabits: 'عادت‌های امروز',
      kpiFocus: 'جلسه‌های تمرکز',
      kpiBalance: 'تراز روزانه',
      priorityTasks: 'کارهای مهم امروز',
      viewAll: 'مشاهده همه',
      quickAddTaskPlaceholder: 'افزودن سریع کار جدید...',
      prioHigh: 'فوری',
      prioMedium: 'متوسط',
      prioLow: 'عادی',
      add: 'افزودن',
      quickFocus: 'تمرکز سریع',
      openTimer: 'بازکردن تایمر',
      start: 'شروع',
      pause: 'توقف',
      reset: 'بازنشانی',
      pinnedNote: 'یادداشت سنجاق‌شده',
      openNotes: 'بازکردن یادداشت‌ها',
      todaysHabits: 'عادت‌های امروز',
      sevenDayGrid: 'نمای ۷ روزه',
      taskManager: 'مدیریت کارها',
      clearCompleted: 'پاک‌کردن انجام‌شده‌ها',
      newTaskPlaceholder: 'یک کار جدید بنویسید...',
      catWork: 'کار',
      catPersonal: 'شخصی',
      catHealth: 'سلامت',
      catLearning: 'یادگیری',
      catFinance: 'مالی',
      addTask: 'افزودن کار',
      filterAll: 'همه',
      filterActive: 'فعال',
      filterCompleted: 'انجام‌شده',
      allCategories: 'همه دسته‌ها',
      searchTasksPlaceholder: 'جست‌وجوی کارها...',
      newNote: '+ یادداشت جدید',
      searchNotesPlaceholder: 'جست‌وجوی یادداشت‌ها یا برچسب...',
      noteEmptySelect: 'یک یادداشت را انتخاب کنید یا یادداشت جدید بسازید.',
      tagDaily: 'روزانه',
      tagIdeas: 'ایده‌ها',
      pin: 'سنجاق',
      unpin: 'برداشتن سنجاق',
      pinned: 'سنجاق‌شده',
      delete: 'حذف',
      noteTitlePlaceholder: 'عنوان یادداشت...',
      noteBodyPlaceholder: 'افکار، چک‌لیست‌ها یا یادداشت‌های سریع خود را اینجا بنویسید...',
      untitledNote: 'یادداشت بدون عنوان',
      emptyNotePreview: 'یادداشت خالی...',
      tabPomodoro: 'پومودورو',
      tabStopwatch: 'کرنومتر',
      presetFocus: '۲۵د تمرکز',
      presetShort: '۵د کوتاه',
      presetLong: '۱۵د بلند',
      presetCustom: 'دلخواه',
      minutesUnit: 'دقیقه',
      apply: 'اعمال',
      soundEffectsLabel: 'صدای افکت‌ها و زنگ پایان جلسه',
      soundEffectsSettings: 'صدای افکت‌ها هنگام تیک‌زدن و پایان تایمر',
      sessionStats: 'آمار جلسه‌ها',
      completedLabel: 'تکمیل‌شده',
      totalFocusedLabel: 'مجموع تمرکز',
      recentLog: 'گزارش اخیر',
      precisionStopwatch: 'کرنومتر دقیق',
      lap: 'ثبت دور',
      recordedLaps: 'دورهای ثبت‌شده',
      habitTracker: 'پیگیری عادت‌ها',
      habitSub: 'روی هر خانه در جدول ۷ روز اخیر کلیک کنید تا وضعیت آن تغییر کند',
      newHabitPlaceholder: 'یک عادت روزانه اضافه کنید (مثلاً ۱۰ دقیقه نوشتن)...',
      addHabit: 'افزودن عادت',
      habitColHeader: 'عادت',
      streakColHeader: 'پیوستگی',
      tabCalculator: 'ماشین‌حساب',
      tabConverter: 'تبدیل واحد',
      tabBudget: 'بودجه روزانه',
      calcKbHint: 'پشتیبانی از کیبورد: اعداد، + - * /، Enter، Backspace و C',
      historyTape: 'تاریخچه محاسبات',
      clearTape: 'پاک‌کردن',
      historyHint: 'برای استفاده دوباره، روی هر نتیجه کلیک کنید.',
      convLength: 'طول',
      convWeight: 'وزن',
      convTemp: 'دما',
      convStorage: 'حافظه دیجیتال',
      fromLabel: 'از',
      toLabel: 'به',
      budgetTitle: 'مدیریت هزینه و بودجه روزانه',
      incomeLabel: 'درآمد',
      expenseLabel: 'هزینه‌ها',
      netBalanceLabel: 'مانده خالص',
      budDescPlaceholder: 'توضیح (مثلاً ناهار، پروژه فریلنس)...',
      budAmountPlaceholder: 'مبلغ',
      typeExpense: 'هزینه',
      typeIncome: 'درآمد',
      bcatFood: 'غذا و کافه',
      bcatGroceries: 'خرید روزانه',
      bcatTransport: 'حمل‌ونقل',
      bcatBills: 'قبوض',
      bcatShopping: 'خرید',
      bcatOther: 'سایر',
      logEntry: 'ثبت',
      appearanceTitle: 'ظاهر و شخصی‌سازی',
      displayNameLabel: 'نام شما (برای خوش‌آمدگویی صفحه اصلی)',
      displayNamePlaceholder: 'نام خود را بنویسید',
      languageLabel: 'زبان برنامه / Language',
      visualModeLabel: 'حالت بصری',
      classicDesc: 'کاغذی گرم، خطوط منظم، حس آرام و کلاسیک',
      modernDesc: 'سرمه‌ای شبانه، کارت‌های شیشه‌ای و سایه‌های نرم',
      accentLabel: 'رنگ تأکید',
      accDefault: 'اصلی',
      accEmerald: 'زمردی',
      accAmber: 'کهربایی',
      accPlum: 'ارغوانی',
      densityLabel: 'تراکم چیدمان',
      denCompact: 'فشرده',
      denComfortable: 'راحت',
      dataBackupTitle: 'داده‌ها و نسخه پشتیبان',
      dataBackupDesc: 'تمام داده‌های DayFlow روی مرورگر شما (localStorage) ذخیره می‌شود. هر زمان خواستید می‌توانید نسخه پشتیبان JSON بگیرید یا بازیابی کنید.',
      exportJson: 'دانلود پشتیبان JSON',
      copyJson: 'کپی JSON',
      importFileLabel: 'بازیابی از فایل JSON',
      importPasteLabel: 'یا متن JSON پشتیبان را جای‌گذاری کنید',
      importPasteBtn: 'واردکردن JSON',
      resetSample: 'بازگردانی داده نمونه',
      clearAll: 'پاک‌کردن همه داده‌ها',
      editTaskTitle: 'ویرایش کار',
      titleLabel: 'عنوان',
      priorityLabel: 'اولویت',
      categoryLabel: 'دسته‌بندی',
      cancel: 'انصراف',
      saveChanges: 'ذخیره تغییرات',
      confirm: 'تأیید',
      deepFocus: 'تمرکز عمیق',
      shortBreak: 'استراحت کوتاه',
      longBreak: 'استراحت بلند',
      customFocus: 'تمرکز دلخواه',
      defaultName: 'دوست عزیز',
      allCaughtUp: 'همه کارها انجام شد!',
      lapLabel: 'دور',
      emptyTasks: 'هنوز کاری ثبت نشده است. اولین کار را از بالا اضافه کنید.',
      emptyTasksFilter: 'کاری با این فیلتر پیدا نشد. فیلتر را تغییر دهید یا کار جدید بسازید.',
      emptyHabits: 'هنوز عادتی ثبت نشده است. یک عادت روزانه از بالا اضافه کنید.',
      emptyNotes: 'یادداشتی پیدا نشد. روی «+ یادداشت جدید» کلیک کنید.',
      emptyFocusLog: 'با پایان هر جلسه تمرکز، گزارش آن اینجا نمایش داده می‌شود.',
      emptyLaps: 'هنگام اجرا روی «ثبت دور» بزنید تا زمان‌ها ثبت شوند.',
      emptyCalcHist: 'محاسبات شما اینجا نمایش داده می‌شود.',
      emptyBudget: 'هنوز موردی ثبت نشده است. یک درآمد یا هزینه اضافه کنید.',
      toasts: {
        classicOn: 'حالت کلاسیک فعال شد',
        modernOn: 'حالت مدرن فعال شد',
        langSwitched: 'زبان برنامه به فارسی تغییر کرد',
        accentUpdated: 'رنگ تأکید به‌روزرسانی شد',
        densityCompact: 'تراکم چیدمان: فشرده',
        densityComfort: 'تراکم چیدمان: راحت',
        taskAdded: 'کار جدید اضافه شد',
        taskNeedTitle: 'لطفاً ابتدا عنوان کار را بنویسید',
        taskDeleted: 'کار حذف شد',
        taskUpdated: 'کار ویرایش شد',
        noCompletedTasks: 'کار انجام‌شده‌ای برای پاک‌کردن نیست',
        allTasksDone: 'آفرین! همه کارهای امروز انجام شد 🎉',
        allHabitsDone: 'عالی بود! همه عادت‌های امروز کامل شد 🎉',
        notePinned: 'یادداشت سنجاق شد',
        noteUnpinned: 'سنجاق یادداشت برداشته شد',
        noteDeleted: 'یادداشت حذف شد',
        habitAdded: 'عادت جدید اضافه شد',
        habitRemoved: 'عادت حذف شد',
        enterMins: 'عددی بین ۱ تا ۱۸۰ دقیقه وارد کنید',
        customSet: 'زمان دلخواه تنظیم شد: ',
        sessionComplete: 'جلسه با موفقیت کامل شد!',
        budgetInvalid: 'لطفاً توضیح و مبلغ معتبر وارد کنید',
        incomeLogged: 'درآمد ثبت شد',
        expenseLogged: 'هزینه ثبت شد',
        entryDeleted: 'مورد حذف شد',
        exported: 'فایل پشتیبان JSON دانلود شد',
        copied: 'متن JSON کپی شد',
        copyFailed: 'کپی انجام نشد؛ از دانلود JSON استفاده کنید',
        pasteFirst: 'لطفاً ابتدا متن JSON را وارد کنید',
        invalidBackup: 'ساختار فایل پشتیبان معتبر نیست',
        imported: 'پشتیبان با موفقیت بازیابی شد',
        parseErr: 'خواندن متن JSON ممکن نبود',
        sampleRestored: 'داده‌های نمونه بازیابی شدند',
        allCleared: 'همه داده‌ها پاک شدند',
        soundOn: 'صدای افکت‌ها روشن شد',
        soundOff: 'صدای افکت‌ها خاموش شد'
      },
      modals: {
        delNoteTitle: 'حذف یادداشت؟',
        delNoteMsg: 'این یادداشت برای همیشه از حافظه مرورگر شما حذف می‌شود.',
        resetTitle: 'بازگردانی به داده نمونه؟',
        resetMsg: 'کارها، یادداشت‌ها، عادت‌ها و هزینه‌های فعلی با داده‌های نمونه جایگزین می‌شوند.',
        clearTitle: 'پاک‌کردن همه داده‌ها؟',
        clearMsg: 'تمام کارها، یادداشت‌ها، عادت‌ها، گزارش تمرکز، تاریخچه ماشین‌حساب و بودجه پاک می‌شوند.'
      }
    },
    en: {
      pageTitle: 'DayFlow — Daily Companion',
      brandSub: 'Daily Workspace',
      storedLocally: 'Stored locally in your browser',
      navToday: 'Today',
      navTasks: 'Tasks',
      navNotes: 'Notes',
      navNotesShort: 'Notes',
      navFocus: 'Focus Timer',
      navFocusShort: 'Focus',
      navHabits: 'Habits',
      navTools: 'Quick Tools',
      navSettings: 'Settings',
      navMore: 'More',
      viewTitles: {
        overview: 'Today Overview',
        tasks: 'Tasks',
        notes: 'Notes & Scratchpad',
        focus: 'Focus Timer',
        habits: 'Habit Tracker',
        tools: 'Quick Tools',
        settings: 'Settings & Data'
      },
      modeClassic: 'Classic',
      modeModern: 'Modern',
      dailySnapshot: 'Daily Snapshot',
      kpiTasks: 'Tasks Completed',
      kpiHabits: 'Habits Today',
      kpiFocus: 'Focus Sessions',
      kpiBalance: 'Daily Balance',
      priorityTasks: 'Priority Tasks',
      viewAll: 'View all',
      quickAddTaskPlaceholder: 'Quick-add a task for today...',
      prioHigh: 'High',
      prioMedium: 'Medium',
      prioLow: 'Low',
      add: 'Add',
      quickFocus: 'Quick Focus',
      openTimer: 'Open timer',
      start: 'Start',
      pause: 'Pause',
      reset: 'Reset',
      pinnedNote: 'Pinned Note',
      openNotes: 'Open notes',
      todaysHabits: 'Today’s Habits',
      sevenDayGrid: '7-day grid',
      taskManager: 'Task Manager',
      clearCompleted: 'Clear completed',
      newTaskPlaceholder: 'Add a new task...',
      catWork: 'Work',
      catPersonal: 'Personal',
      catHealth: 'Health',
      catLearning: 'Learning',
      catFinance: 'Finance',
      addTask: 'Add Task',
      filterAll: 'All',
      filterActive: 'Active',
      filterCompleted: 'Completed',
      allCategories: 'All categories',
      searchTasksPlaceholder: 'Search tasks...',
      newNote: '+ New Note',
      searchNotesPlaceholder: 'Search notes or tags...',
      noteEmptySelect: 'Select a note or create a new one to begin writing.',
      tagDaily: 'Daily',
      tagIdeas: 'Ideas',
      pin: 'Pin',
      unpin: 'Unpin',
      pinned: 'Pinned',
      delete: 'Delete',
      noteTitlePlaceholder: 'Note title...',
      noteBodyPlaceholder: 'Write your thoughts, checklists, or quick scratchpad notes here...',
      untitledNote: 'Untitled Note',
      emptyNotePreview: 'Empty note...',
      tabPomodoro: 'Pomodoro',
      tabStopwatch: 'Stopwatch',
      presetFocus: '25m Focus',
      presetShort: '5m Short',
      presetLong: '15m Long',
      presetCustom: 'Custom',
      minutesUnit: 'min',
      apply: 'Set',
      soundEffectsLabel: 'Sound effects & completion chime',
      soundEffectsSettings: 'Play tick sounds on check-off & timer chimes',
      sessionStats: 'Session Stats',
      completedLabel: 'Completed',
      totalFocusedLabel: 'Total Focused',
      recentLog: 'Recent Log',
      precisionStopwatch: 'Precision Stopwatch',
      lap: 'Lap',
      recordedLaps: 'Recorded Laps',
      habitTracker: 'Habit Tracker',
      habitSub: 'Click any day cell in the rolling 7-day grid to toggle completion',
      newHabitPlaceholder: 'Add a daily habit (e.g., Journal 10 min)...',
      addHabit: 'Add Habit',
      habitColHeader: 'Habit',
      streakColHeader: 'Streak',
      tabCalculator: 'Calculator',
      tabConverter: 'Unit Converter',
      tabBudget: 'Daily Budget',
      calcKbHint: 'Keyboard supported: digits, + - * /, Enter, Backspace, C',
      historyTape: 'History Tape',
      clearTape: 'Clear tape',
      historyHint: 'Click any past result to reuse it.',
      convLength: 'Length',
      convWeight: 'Weight',
      convTemp: 'Temperature',
      convStorage: 'Digital Storage',
      fromLabel: 'From',
      toLabel: 'To',
      budgetTitle: 'Daily Expense & Budget Tracker',
      incomeLabel: 'Income',
      expenseLabel: 'Expenses',
      netBalanceLabel: 'Net Balance',
      budDescPlaceholder: 'Description (e.g., Lunch, Freelance)...',
      budAmountPlaceholder: 'Amount',
      typeExpense: 'Expense',
      typeIncome: 'Income',
      bcatFood: 'Food',
      bcatGroceries: 'Groceries',
      bcatTransport: 'Transport',
      bcatBills: 'Bills',
      bcatShopping: 'Shopping',
      bcatOther: 'Other',
      logEntry: 'Log',
      appearanceTitle: 'Appearance & Personalization',
      displayNameLabel: 'Display Name (for dashboard greeting)',
      displayNamePlaceholder: 'Your name',
      languageLabel: 'Language / زبان برنامه',
      visualModeLabel: 'Visual Mode',
      classicDesc: 'Warm ivory paper, crisp borders, classic calm feel',
      modernDesc: 'Midnight slate glass, soft shadows, cyan/indigo accents',
      accentLabel: 'Accent Palette',
      accDefault: 'Signature',
      accEmerald: 'Emerald',
      accAmber: 'Amber',
      accPlum: 'Plum',
      densityLabel: 'Layout Density',
      denCompact: 'Compact',
      denComfortable: 'Comfortable',
      dataBackupTitle: 'Data & Backup',
      dataBackupDesc: 'All DayFlow data stays locally inside your browser’s localStorage. Export a JSON snapshot anytime to back up or transfer between devices.',
      exportJson: 'Download JSON Backup',
      copyJson: 'Copy JSON',
      importFileLabel: 'Import from JSON File',
      importPasteLabel: 'Or Paste JSON Backup',
      importPasteBtn: 'Import Pasted JSON',
      resetSample: 'Reset Sample Data',
      clearAll: 'Clear All Data',
      editTaskTitle: 'Edit Task',
      titleLabel: 'Title',
      priorityLabel: 'Priority',
      categoryLabel: 'Category',
      cancel: 'Cancel',
      saveChanges: 'Save Changes',
      confirm: 'Confirm',
      deepFocus: 'Deep Focus',
      shortBreak: 'Short Break',
      longBreak: 'Long Break',
      customFocus: 'Custom Focus',
      defaultName: 'Friend',
      allCaughtUp: 'All caught up!',
      lapLabel: 'Lap',
      emptyTasks: 'No tasks yet. Add one above to plan your day.',
      emptyTasksFilter: 'No matching tasks. Try adjusting your filter or add a new task above.',
      emptyHabits: 'Add your first daily habit above to start tracking streaks.',
      emptyNotes: 'No notes found. Click “+ New Note” to start writing.',
      emptyFocusLog: 'Complete a focus session to see it logged here.',
      emptyLaps: 'Press “Lap” while running to record splits.',
      emptyCalcHist: 'Calculations appear here.',
      emptyBudget: 'No entries yet. Log an income or expense above.',
      toasts: {
        classicOn: 'Switched to Classic Mode',
        modernOn: 'Switched to Modern Mode',
        langSwitched: 'Switched language to English',
        accentUpdated: 'Accent updated',
        densityCompact: 'Density set to compact',
        densityComfort: 'Density set to comfortable',
        taskAdded: 'Task added',
        taskNeedTitle: 'Enter a task title first',
        taskDeleted: 'Task deleted',
        taskUpdated: 'Task updated',
        noCompletedTasks: 'No completed tasks to clear',
        allTasksDone: 'Awesome! All tasks completed 🎉',
        allHabitsDone: 'Great job! All habits completed today 🎉',
        notePinned: 'Note pinned',
        noteUnpinned: 'Note unpinned',
        noteDeleted: 'Note deleted',
        habitAdded: 'Habit added',
        habitRemoved: 'Habit removed',
        enterMins: 'Enter 1–180 minutes',
        customSet: 'Custom timer set to ',
        sessionComplete: 'Session complete!',
        budgetInvalid: 'Enter a valid description and amount',
        incomeLogged: 'Income logged',
        expenseLogged: 'Expense logged',
        entryDeleted: 'Entry deleted',
        exported: 'Exported JSON backup',
        copied: 'JSON copied to clipboard',
        copyFailed: 'Copy failed — use Download JSON',
        pasteFirst: 'Paste JSON backup first',
        invalidBackup: 'Invalid DayFlow backup file',
        imported: 'Backup imported successfully',
        parseErr: 'Could not parse JSON',
        sampleRestored: 'Sample data restored',
        allCleared: 'All data cleared',
        soundOn: 'Sound effects turned on',
        soundOff: 'Sound effects turned off'
      },
      modals: {
        delNoteTitle: 'Delete note?',
        delNoteMsg: 'This note will be permanently removed from your local storage.',
        resetTitle: 'Reset to sample data?',
        resetMsg: 'Your current tasks, notes, habits, and budget entries will be replaced with starter sample data.',
        clearTitle: 'Clear all data?',
        clearMsg: 'This empties all tasks, notes, habits, focus logs, calculator history, and budget entries.'
      }
    }
  };

  function getLang() {
    return state.prefs.lang === 'en' ? 'en' : 'fa';
  }

  function t() {
    return I18N[getLang()];
  }

  function translateCategory(cat) {
    const dict = t();
    const map = {
      Work: dict.catWork,
      Personal: dict.catPersonal,
      Health: dict.catHealth,
      Learning: dict.catLearning,
      Finance: dict.catFinance,
      Daily: dict.tagDaily,
      Ideas: dict.tagIdeas,
      Food: dict.bcatFood,
      Groceries: dict.bcatGroceries,
      Transport: dict.bcatTransport,
      Bills: dict.bcatBills,
      Shopping: dict.bcatShopping,
      Income: dict.incomeLabel,
      Other: dict.bcatOther
    };
    return map[cat] || cat || '';
  }

  function translatePriority(p) {
    const dict = t();
    return p === 'high' ? dict.prioHigh : p === 'low' ? dict.prioLow : dict.prioMedium;
  }

  // ---------- Utilities ----------
  function $(id) { return document.getElementById(id); }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function persist() {
    Store.saveState(state);
  }

  function fmtMoney(n) {
    const val = Number(n) || 0;
    const sign = val < 0 ? '-' : '';
    return sign + '$' + Math.abs(val).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function fmtTimer(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
  }

  function fmtStopwatch(ms) {
    const total = Math.max(0, Math.floor(ms));
    const minutes = Math.floor(total / 60000);
    const seconds = Math.floor((total % 60000) / 1000);
    const centis = Math.floor((total % 1000) / 10);
    return String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0') + '.' + String(centis).padStart(2, '0');
  }

  function toast(msg) {
    const wrap = $('toastWrap');
    if (!wrap) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(6px)';
      el.style.transition = 'opacity 180ms ease, transform 180ms ease';
      setTimeout(() => el.remove(), 200);
    }, 2200);
  }

  // ---------- Web Audio API Sound Effects ----------
  function getAudioCtx() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!sharedAudioCtx) {
        sharedAudioCtx = new AudioCtx();
      }
      if (sharedAudioCtx.state === 'suspended') {
        sharedAudioCtx.resume().catch(() => {});
      }
      return sharedAudioCtx;
    } catch (e) {
      return null;
    }
  }

  // Crisp satisfying pop/chime when checking ON, softer low tone when unchecking
  function playTickSound(isChecking) {
    if (!state.prefs.soundEnabled) return;
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      if (isChecking) {
        // Soft pop transient
        const osc1 = ctx.createOscillator();
        const g1 = ctx.createGain();
        osc1.type = 'triangle';
        osc1.frequency.setValueAtTime(580, now);
        osc1.frequency.exponentialRampToValueAtTime(920, now + 0.055);
        g1.gain.setValueAtTime(0.0001, now);
        g1.gain.exponentialRampToValueAtTime(0.14, now + 0.012);
        g1.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
        osc1.connect(g1);
        g1.connect(ctx.destination);
        osc1.start(now);
        osc1.stop(now + 0.15);

        // Airy sparkle harmonic
        const osc2 = ctx.createOscillator();
        const g2 = ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(1174.66, now + 0.045); // D6
        g2.gain.setValueAtTime(0.0001, now + 0.045);
        g2.gain.exponentialRampToValueAtTime(0.09, now + 0.065);
        g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
        osc2.connect(g2);
        g2.connect(ctx.destination);
        osc2.start(now + 0.045);
        osc2.stop(now + 0.3);
      } else {
        // Softer lower tone on uncheck
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(420, now);
        osc.frequency.exponentialRampToValueAtTime(280, now + 0.09);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.08, now + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.12);
      }
    } catch (e) {
      // Fail gracefully
    }
  }

  function playCelebrateChord() {
    if (!state.prefs.soundEnabled) return;
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const start = now + i * 0.06;
        g.gain.setValueAtTime(0.0001, start);
        g.gain.exponentialRampToValueAtTime(0.085, start + 0.025);
        g.gain.exponentialRampToValueAtTime(0.0001, start + 0.55);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.58);
      });
    } catch (e) {
      // Ignore
    }
  }

  function playChime() {
    if (!state.prefs.soundEnabled) return;
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const start = ctx.currentTime + idx * 0.14;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.11, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.48);
      });
    } catch (e) {
      // Ignore
    }
  }

  // ---------- Theme, Language & Preferences ----------
  function applyLanguage() {
    const lang = getLang();
    const dict = t();
    const root = document.documentElement;
    root.setAttribute('lang', lang);
    root.setAttribute('dir', lang === 'fa' ? 'rtl' : 'ltr');
    document.title = dict.pageTitle;

    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (dict[key] !== undefined && typeof dict[key] === 'string') {
        el.textContent = dict[key];
      }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (dict[key] !== undefined) {
        el.setAttribute('placeholder', dict[key]);
      }
    });

    document.querySelectorAll('[data-set-lang]').forEach(btn => {
      const isActive = btn.getAttribute('data-set-lang') === lang;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });

    const titleEl = $('topbarTitle');
    if (titleEl) titleEl.textContent = dict.viewTitles[currentView] || dict.viewTitles.overview;
  }

  function applyPrefs() {
    const root = document.documentElement;
    root.setAttribute('data-mode', state.prefs.mode === 'classic' ? 'classic' : 'modern');
    root.setAttribute('data-accent', state.prefs.accent || 'default');
    root.setAttribute('data-density', state.prefs.density === 'compact' ? 'compact' : 'comfortable');

    document.querySelectorAll('[data-set-mode]').forEach(btn => {
      const isActive = btn.getAttribute('data-set-mode') === state.prefs.mode;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });

    document.querySelectorAll('[data-set-accent]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-set-accent') === (state.prefs.accent || 'default'));
    });

    document.querySelectorAll('[data-set-density]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-set-density') === (state.prefs.density || 'comfortable'));
    });

    const s1 = $('focusSoundToggle');
    const s2 = $('settingsSoundToggle');
    if (s1) s1.checked = !!state.prefs.soundEnabled;
    if (s2) s2.checked = !!state.prefs.soundEnabled;

    const nameInput = $('settingsUserName');
    if (nameInput && document.activeElement !== nameInput) {
      nameInput.value = state.prefs.userName || t().defaultName;
    }

    applyLanguage();
  }

  function setMode(mode) {
    state.prefs.mode = mode === 'classic' ? 'classic' : 'modern';
    persist();
    applyPrefs();
    toast(state.prefs.mode === 'classic' ? t().toasts.classicOn : t().toasts.modernOn);
  }

  function setLang(lang) {
    const next = lang === 'en' ? 'en' : 'fa';
    if (state.prefs.lang === next) return;
    state.prefs.lang = next;
    // Update default display name seamlessly if user hasn't customized it
    if (state.prefs.userName === 'Friend' || state.prefs.userName === 'دوست عزیز') {
      state.prefs.userName = next === 'fa' ? 'دوست عزیز' : 'Friend';
    }
    persist();
    applyPrefs();
    populateConverterUnits(true);
    renderAll();
    toast(t().toasts.langSwitched);
  }

  // ---------- Clock & Greeting ----------
  function updateClock() {
    const lang = getLang();
    const isFa = lang === 'fa';
    const locale = isFa ? 'fa-IR' : 'en-US';
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: !isFa });
    const secStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: !isFa });
    const dateStr = now.toLocaleDateString(locale, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    const shortDate = now.toLocaleDateString(locale, { weekday: 'short', month: 'short', day: 'numeric' });

    const hr = now.getHours();
    let greet;
    if (isFa) {
      greet = hr < 12 ? 'صبح بخیر' : hr < 15 ? 'ظهر بخیر' : hr < 19 ? 'عصر بخیر' : 'شب بخیر';
    } else {
      greet = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
    }
    const name = (state.prefs.userName || t().defaultName).trim() || t().defaultName;

    const topClock = $('topClock');
    if (topClock) topClock.textContent = shortDate + ' · ' + timeStr;
    const heroTime = $('heroTime');
    if (heroTime) heroTime.textContent = secStr;
    const heroDate = $('heroDate');
    if (heroDate) heroDate.textContent = dateStr;
    const heroGreet = $('heroGreeting');
    if (heroGreet) heroGreet.textContent = greet + (isFa ? '، ' : ', ') + name;
  }

  // ---------- Navigation ----------
  function switchView(view) {
    if (!I18N.en.viewTitles[view]) view = 'overview';
    currentView = view;

    document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + view));
    document.querySelectorAll('[data-nav]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-nav') === view);
    });

    const titleEl = $('topbarTitle');
    if (titleEl) titleEl.textContent = t().viewTitles[view];

    renderAll();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  // ---------- Overview ----------
  function renderOverview() {
    const isFa = getLang() === 'fa';
    const dict = t();
    const today = Store.todayISO();
    const totalTasks = state.tasks.length;
    const doneTasks = state.tasks.filter(x => x.done).length;
    const activeTasks = totalTasks - doneTasks;
    const taskPct = totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0;

    const totalHabits = state.habits.length;
    const doneHabits = state.habits.filter(h => h.history && h.history[today]).length;
    const habitPct = totalHabits ? Math.round((doneHabits / totalHabits) * 100) : 0;
    const bestStreak = state.habits.reduce((mx, h) => Math.max(mx, Store.computeStreak(h.history)), 0);

    const income = state.budget.filter(b => b.type === 'income').reduce((s, b) => s + Number(b.amount || 0), 0);
    const expense = state.budget.filter(b => b.type === 'expense').reduce((s, b) => s + Number(b.amount || 0), 0);
    const balance = income - expense;

    const navTaskBadge = $('navTaskBadge');
    if (navTaskBadge) navTaskBadge.textContent = String(activeTasks);

    if ($('kpiTasksVal')) $('kpiTasksVal').textContent = doneTasks + ' / ' + totalTasks;
    if ($('kpiTasksBar')) $('kpiTasksBar').style.width = taskPct + '%';
    if ($('kpiTasksFoot')) {
      $('kpiTasksFoot').textContent = activeTasks === 0
        ? dict.allCaughtUp
        : (isFa ? activeTasks + ' کار باقی‌مانده امروز' : activeTasks + ' remaining today');
    }

    if ($('kpiHabitsVal')) $('kpiHabitsVal').textContent = doneHabits + ' / ' + totalHabits;
    if ($('kpiHabitsBar')) $('kpiHabitsBar').style.width = habitPct + '%';
    if ($('kpiHabitsFoot')) {
      $('kpiHabitsFoot').textContent = isFa ? ('بهترین پیوستگی: ' + bestStreak + ' روز') : ('Best streak: ' + bestStreak + 'd');
    }

    if ($('kpiFocusVal')) $('kpiFocusVal').textContent = String(state.focus.sessionsCompleted || 0);
    if ($('kpiFocusBar')) $('kpiFocusBar').style.width = Math.min(100, (state.focus.sessionsCompleted || 0) * 20) + '%';
    if ($('kpiFocusFoot')) {
      $('kpiFocusFoot').textContent = isFa
        ? ((state.focus.totalMinutes || 0) + ' دقیقه تمرکز')
        : ((state.focus.totalMinutes || 0) + ' focused min');
    }

    if ($('kpiBudgetVal')) {
      $('kpiBudgetVal').textContent = fmtMoney(balance);
      $('kpiBudgetVal').className = 'kpi-val ltr-num ' + (balance >= 0 ? 'text-ok' : 'text-danger');
    }
    if ($('kpiBudgetBar')) {
      const ratio = income > 0 ? Math.min(100, Math.round((expense / income) * 100)) : 0;
      $('kpiBudgetBar').style.width = ratio + '%';
    }
    if ($('kpiBudgetFoot')) {
      $('kpiBudgetFoot').innerHTML = isFa
        ? (`<span class="ltr-num">${fmtMoney(expense)}</span> خرج · <span class="ltr-num">${fmtMoney(income)}</span> درآمد`)
        : (`<span class="ltr-num">${fmtMoney(expense)}</span> spent · <span class="ltr-num">${fmtMoney(income)}</span> in`);
    }

    if ($('heroMeta')) {
      const leftHabits = totalHabits - doneHabits;
      $('heroMeta').textContent = isFa
        ? (activeTasks + ' کار فعال · ' + leftHabits + ' عادت باقی‌مانده · ' + (state.focus.sessionsCompleted || 0) + ' جلسه تمرکز ثبت‌شده')
        : (activeTasks + ' active task' + (activeTasks === 1 ? '' : 's') + ' · ' + leftHabits + ' habit' + (leftHabits === 1 ? '' : 's') + ' left today · ' + (state.focus.sessionsCompleted || 0) + ' focus sessions logged');
    }

    const ovTasks = $('overviewTasksList');
    if (ovTasks) {
      const rank = { high: 0, medium: 1, low: 2 };
      const top = state.tasks.slice().sort((a, b) => Number(a.done) - Number(b.done) || (rank[a.priority] - rank[b.priority])).slice(0, 4);
      ovTasks.innerHTML = top.length ? top.map(x => taskItemHTML(x, true)).join('') : `<div class="empty">${esc(dict.emptyTasks)}</div>`;
    }

    const ovHabits = $('overviewHabitsList');
    if (ovHabits) {
      ovHabits.innerHTML = state.habits.length ? state.habits.slice(0, 5).map(h => {
        const done = !!(h.history && h.history[today]);
        const streak = Store.computeStreak(h.history);
        return `<div class="task-item ${done ? 'done' : ''}">
          <button class="check-btn ${done ? 'checked' : ''}" data-action="toggle-habit-today" data-id="${esc(h.id)}" aria-label="${esc(h.name)}">
            ${done ? checkSVG() : ''}
          </button>
          <div class="task-body"><div class="task-title">${esc(h.name)}</div></div>
          <span class="streak-badge">🔥 ${streak}${isFa ? 'ر' : 'd'}</span>
        </div>`;
      }).join('') : `<div class="empty">${esc(dict.emptyHabits)}</div>`;
    }

    const ovNote = $('overviewNotePreview');
    if (ovNote) {
      const sorted = state.notes.slice().sort((a, b) => Number(b.pinned) - Number(a.pinned) || (b.updatedAt || '').localeCompare(a.updatedAt || ''));
      const n = sorted[0];
      if (!n) {
        ovNote.innerHTML = `<div class="empty">${esc(dict.emptyNotes)}</div>`;
      } else {
        ovNote.innerHTML = `
          <div class="row-gap mb-2">
            <span class="pill pill-cat">${esc(translateCategory(n.tag || 'Daily'))}</span>
            ${n.pinned ? `<span class="pill pill-medium">${esc(dict.pinned)}</span>` : ''}
          </div>
          <div style="font-weight:700;margin-bottom:6px">${esc(n.title || dict.untitledNote)}</div>
          <div class="muted" style="white-space:pre-line;font-size:13.5px;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden">${esc(n.body || '')}</div>
        `;
      }
    }

    if ($('miniTimerDisplay')) $('miniTimerDisplay').textContent = fmtTimer(pomoRemainSec);
    if ($('miniTimerToggleBtn')) $('miniTimerToggleBtn').textContent = pomoRunning ? dict.pause : dict.start;
  }

  function checkSVG() {
    return '<svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>';
  }

  // ---------- Tasks ----------
  function taskItemHTML(task, compact) {
    const pClass = task.priority === 'high' ? 'pill-high' : task.priority === 'low' ? 'pill-low' : 'pill-medium';
    return `<div class="task-item ${task.done ? 'done' : ''}">
      <button class="check-btn ${task.done ? 'checked' : ''}" data-action="toggle-task" data-id="${esc(task.id)}" aria-label="${esc(task.title)}">
        ${task.done ? checkSVG() : ''}
      </button>
      <div class="task-body">
        <div class="task-title">${esc(task.title)}</div>
        <div class="task-meta">
          <span class="pill ${pClass}">${esc(translatePriority(task.priority))}</span>
          <span class="pill pill-cat">${esc(translateCategory(task.category || 'Personal'))}</span>
        </div>
      </div>
      ${compact ? '' : `<div class="task-actions">
        <button class="icon-btn" data-action="edit-task" data-id="${esc(task.id)}" aria-label="Edit">
          <svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
        </button>
        <button class="icon-btn danger" data-action="delete-task" data-id="${esc(task.id)}" aria-label="Delete">
          <svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>
        </button>
      </div>`}
    </div>`;
  }

  function renderTasks() {
    const list = $('tasksList');
    if (!list) return;
    const isFa = getLang() === 'fa';
    const dict = t();

    document.querySelectorAll('[data-task-filter]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-task-filter') === taskFilter);
    });

    const filtered = state.tasks.filter(x => {
      if (taskFilter === 'active' && x.done) return false;
      if (taskFilter === 'completed' && !x.done) return false;
      if (taskCatFilter !== 'All' && x.category !== taskCatFilter) return false;
      if (taskSearch && !x.title.toLowerCase().includes(taskSearch.toLowerCase())) return false;
      return true;
    });

    const countEl = $('tasksCountSummary');
    if (countEl) {
      const done = state.tasks.filter(x => x.done).length;
      countEl.textContent = isFa
        ? (state.tasks.length + ' مورد · ' + (state.tasks.length - done) + ' فعال · ' + done + ' انجام‌شده')
        : (state.tasks.length + ' total · ' + (state.tasks.length - done) + ' active · ' + done + ' completed');
    }

    list.innerHTML = filtered.length ? filtered.map(x => taskItemHTML(x, false)).join('') : `<div class="empty">${esc(dict.emptyTasksFilter)}</div>`;
  }

  function addTask(title, priority, category) {
    const clean = (title || '').trim();
    if (!clean) {
      toast(t().toasts.taskNeedTitle);
      return;
    }
    state.tasks.unshift({
      id: Store.uid('t'),
      title: clean,
      priority: priority || 'medium',
      category: category || 'Personal',
      done: false,
      createdAt: Store.todayISO()
    });
    persist();
    renderAll();
    toast(t().toasts.taskAdded);
  }

  // ---------- Notes ----------
  function getSortedNotes() {
    return state.notes
      .filter(n => {
        if (!noteSearch) return true;
        const q = noteSearch.toLowerCase();
        return (n.title || '').toLowerCase().includes(q) || (n.body || '').toLowerCase().includes(q) || translateCategory(n.tag || '').toLowerCase().includes(q);
      })
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || (b.updatedAt || '').localeCompare(a.updatedAt || ''));
  }

  function renderNotes() {
    const list = $('notesList');
    if (!list) return;
    const dict = t();
    const notes = getSortedNotes();

    if (!state.notes.some(n => n.id === activeNoteId)) {
      activeNoteId = notes[0] ? notes[0].id : (state.notes[0] ? state.notes[0].id : null);
    }

    list.innerHTML = notes.length ? notes.map(n => `
      <button class="note-card ${n.id === activeNoteId ? 'active' : ''}" data-action="select-note" data-id="${esc(n.id)}">
        <div class="note-card-title">
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(n.title || dict.untitledNote)}</span>
          ${n.pinned ? `<span style="font-size:12px" title="${esc(dict.pinned)}">📌</span>` : ''}
        </div>
        <div class="note-card-preview">${esc(n.body || dict.emptyNotePreview)}</div>
        <div class="row-gap mt-2" style="font-size:11px;color:var(--ink-3)">
          <span class="pill pill-cat">${esc(translateCategory(n.tag || 'Daily'))}</span>
        </div>
      </button>
    `).join('') : `<div class="empty">${esc(dict.emptyNotes)}</div>`;

    const active = state.notes.find(n => n.id === activeNoteId);
    const editorWrap = $('noteEditorWrap');
    const emptyWrap = $('noteEditorEmpty');
    if (!active) {
      if (editorWrap) editorWrap.style.display = 'none';
      if (emptyWrap) emptyWrap.style.display = 'block';
      return;
    }
    if (editorWrap) editorWrap.style.display = 'block';
    if (emptyWrap) emptyWrap.style.display = 'none';

    const titleIn = $('noteTitleInput');
    const bodyIn = $('noteBodyInput');
    const tagSel = $('noteTagSelect');
    const pinBtn = $('notePinBtn');

    if (titleIn && document.activeElement !== titleIn) titleIn.value = active.title || '';
    if (bodyIn && document.activeElement !== bodyIn) bodyIn.value = active.body || '';
    if (tagSel && document.activeElement !== tagSel) tagSel.value = active.tag || 'Daily';
    if (pinBtn) pinBtn.textContent = active.pinned ? dict.unpin : dict.pin;

    updateNoteStats(active);
  }

  function updateNoteStats(note) {
    const isFa = getLang() === 'fa';
    const text = (note && note.body) ? note.body : '';
    const chars = text.length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const statsEl = $('noteStats');
    if (statsEl) {
      statsEl.textContent = isFa
        ? (words + ' کلمه · ' + chars + ' نویسه')
        : (words + ' word' + (words === 1 ? '' : 's') + ' · ' + chars + ' chars');
    }
    const savedEl = $('noteSavedAt');
    if (savedEl && note && note.updatedAt) {
      const dt = new Date(note.updatedAt);
      const tm = dt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: !isFa });
      savedEl.textContent = isFa ? ('ذخیره خودکار ' + tm) : ('Auto-saved ' + tm);
    }
  }

  // ---------- Focus Timer & Stopwatch ----------
  function setPomodoroPreset(preset) {
    pomoPreset = preset;
    stopPomodoro();
    const map = { focus: 25, short: 5, long: 15, custom: Math.max(1, Math.min(180, Number(pomoCustomMin) || 30)) };
    pomoTotalSec = map[preset] * 60;
    pomoRemainSec = pomoTotalSec;
    renderFocus();
  }

  function startPomodoro() {
    if (pomoRunning) return;
    getAudioCtx(); // unlock audio on user gesture
    pomoRunning = true;
    clearInterval(pomoInterval);
    pomoInterval = setInterval(() => {
      if (pomoRemainSec > 0) {
        pomoRemainSec--;
        renderFocus();
        if (currentView === 'overview') renderOverview();
      } else {
        stopPomodoro();
        playChime();
        const mins = Math.round(pomoTotalSec / 60);
        const isFa = getLang() === 'fa';
        if (pomoPreset === 'focus' || pomoPreset === 'custom') {
          state.focus.sessionsCompleted = (state.focus.sessionsCompleted || 0) + 1;
          state.focus.totalMinutes = (state.focus.totalMinutes || 0) + mins;
        }
        const label = pomoPreset === 'short'
          ? (isFa ? 'استراحت کوتاه' : 'Short Break')
          : pomoPreset === 'long'
          ? (isFa ? 'استراحت بلند' : 'Long Break')
          : (isFa ? 'تمرکز' : 'Focus');
        state.focus.log = state.focus.log || [];
        state.focus.log.unshift({
          label: label + ' (' + mins + (isFa ? ' دقیقه)' : 'm)'),
          at: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
        });
        state.focus.log = state.focus.log.slice(0, 12);
        persist();
        pomoRemainSec = pomoTotalSec;
        renderAll();
        toast(t().toasts.sessionComplete);
      }
    }, 1000);
    renderFocus();
    if (currentView === 'overview') renderOverview();
  }

  function stopPomodoro() {
    pomoRunning = false;
    clearInterval(pomoInterval);
    pomoInterval = null;
    renderFocus();
    if (currentView === 'overview') renderOverview();
  }

  function startStopwatch() {
    if (swRunning) return;
    swRunning = true;
    swStartPerf = performance.now() - swElapsedMs;
    clearInterval(swInterval);
    swInterval = setInterval(() => {
      swElapsedMs = performance.now() - swStartPerf;
      const swEl = $('swDisplay');
      if (swEl) swEl.textContent = fmtStopwatch(swElapsedMs);
    }, 45);
    renderFocus();
  }

  function stopStopwatch() {
    swRunning = false;
    clearInterval(swInterval);
    swInterval = null;
    renderFocus();
  }

  function renderFocus() {
    const dict = t();
    const isFa = getLang() === 'fa';
    document.querySelectorAll('[data-focus-tab]').forEach(b => b.classList.toggle('active', b.getAttribute('data-focus-tab') === focusTab));
    if ($('focusPomodoroPane')) $('focusPomodoroPane').style.display = focusTab === 'pomodoro' ? 'block' : 'none';
    if ($('focusStopwatchPane')) $('focusStopwatchPane').style.display = focusTab === 'stopwatch' ? 'block' : 'none';

    document.querySelectorAll('[data-pomo-preset]').forEach(b => b.classList.toggle('active', b.getAttribute('data-pomo-preset') === pomoPreset));

    if ($('timerDigits')) $('timerDigits').textContent = fmtTimer(pomoRemainSec);
    if ($('timerModeLabel')) {
      $('timerModeLabel').textContent = pomoPreset === 'short' ? dict.shortBreak : pomoPreset === 'long' ? dict.longBreak : pomoPreset === 'custom' ? dict.customFocus : dict.deepFocus;
    }
    if ($('pomoStartBtn')) $('pomoStartBtn').textContent = pomoRunning ? dict.pause : dict.start;

    const ring = $('timerRingProg');
    if (ring) {
      const circ = 2 * Math.PI * 98;
      const frac = pomoTotalSec > 0 ? pomoRemainSec / pomoTotalSec : 0;
      ring.setAttribute('stroke-dasharray', circ.toFixed(2));
      ring.setAttribute('stroke-dashoffset', ((1 - frac) * circ).toFixed(2));
    }

    if ($('customDurationWrap')) $('customDurationWrap').style.display = pomoPreset === 'custom' ? 'flex' : 'none';
    if ($('focusSessionCount')) $('focusSessionCount').textContent = String(state.focus.sessionsCompleted || 0);
    if ($('focusTotalMinutes')) $('focusTotalMinutes').textContent = (state.focus.totalMinutes || 0) + (isFa ? ' دقیقه' : ' min');

    const logEl = $('focusLogList');
    if (logEl) {
      const log = state.focus.log || [];
      logEl.innerHTML = log.length ? log.map(item => `
        <div class="lap-item">
          <span>${esc(item.label)}</span>
          <span class="muted ltr-num">${esc(item.at)}</span>
        </div>
      `).join('') : `<div class="empty">${esc(dict.emptyFocusLog)}</div>`;
    }

    if ($('swDisplay')) $('swDisplay').textContent = fmtStopwatch(swElapsedMs);
    if ($('swStartBtn')) $('swStartBtn').textContent = swRunning ? dict.pause : dict.start;

    const lapList = $('swLapList');
    if (lapList) {
      lapList.innerHTML = swLaps.length ? swLaps.map((ms, i) => `
        <div class="lap-item">
          <span>${esc(dict.lapLabel)} ${swLaps.length - i}</span>
          <span class="ltr-num">${fmtStopwatch(ms)}</span>
        </div>
      `).join('') : `<div class="empty">${esc(dict.emptyLaps)}</div>`;
    }
  }

  // ---------- Habits ----------
  function renderHabits() {
    const thead = $('habitHead');
    const tbody = $('habitBody');
    if (!thead || !tbody) return;
    const dict = t();
    const isFa = getLang() === 'fa';
    const locale = isFa ? 'fa-IR' : 'en-US';

    const days = [];
    for (let i = -6; i <= 0; i++) {
      const iso = Store.isoDateOffset(i);
      const d = new Date(iso + 'T12:00:00');
      days.push({
        iso,
        dow: d.toLocaleDateString(locale, { weekday: 'short' }),
        num: d.getDate(),
        isToday: i === 0
      });
    }

    thead.innerHTML = `<tr>
      <th class="name-col">${esc(dict.habitColHeader)}</th>
      ${days.map(d => `<th class="${d.isToday ? 'today-col' : ''}">${esc(d.dow)}<br><span class="ltr-num" style="font-size:12px">${d.num}</span></th>`).join('')}
      <th>${esc(dict.streakColHeader)}</th>
      <th></th>
    </tr>`;

    if (!state.habits.length) {
      tbody.innerHTML = `<tr><td colspan="10"><div class="empty">${esc(dict.emptyHabits)}</div></td></tr>`;
      return;
    }

    tbody.innerHTML = state.habits.map(h => {
      const streak = Store.computeStreak(h.history);
      return `<tr>
        <td class="name-col" style="font-weight:600">${esc(h.name)}</td>
        ${days.map(d => {
          const done = !!(h.history && h.history[d.iso]);
          return `<td>
            <button class="habit-day-btn ${done ? 'done' : ''}" data-action="toggle-habit" data-id="${esc(h.id)}" data-date="${d.iso}" aria-label="${esc(h.name)} ${d.iso}">
              ${done ? checkSVG() : ''}
            </button>
          </td>`;
        }).join('')}
        <td><span class="streak-badge">🔥 ${streak}${isFa ? 'ر' : 'd'}</span></td>
        <td>
          <button class="icon-btn danger" data-action="delete-habit" data-id="${esc(h.id)}" aria-label="Delete habit">
            <svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M19 6l-1 14H6L5 6"/><path d="M9 6V4h6v2"/></svg>
          </button>
        </td>
      </tr>`;
    }).join('');
  }

  // ---------- Calculator ----------
  function safeEvalArithmetic(exprStr) {
    const normalized = String(exprStr).replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
    if (!/^[0-9+\-*/.()% \t]+$/.test(normalized)) throw new Error('Invalid');
    const tokens = normalized.match(/(\d+\.?\d*|\.\d+|[+\-*/()])/g);
    if (!tokens || !tokens.length) return 0;
    let pos = 0;
    function parseExpr() {
      let left = parseTerm();
      while (pos < tokens.length && (tokens[pos] === '+' || tokens[pos] === '-')) {
        const op = tokens[pos++];
        const right = parseTerm();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    }
    function parseTerm() {
      let left = parseUnary();
      while (pos < tokens.length && (tokens[pos] === '*' || tokens[pos] === '/')) {
        const op = tokens[pos++];
        const right = parseUnary();
        if (op === '/') { if (right === 0) throw new Error('DivZero'); left = left / right; }
        else { left = left * right; }
      }
      return left;
    }
    function parseUnary() {
      if (tokens[pos] === '-') { pos++; return -parseUnary(); }
      if (tokens[pos] === '+') { pos++; return parseUnary(); }
      return parsePrimary();
    }
    function parsePrimary() {
      const tok = tokens[pos++];
      if (tok === '(') { const v = parseExpr(); if (tokens[pos] === ')') pos++; return v; }
      const num = parseFloat(tok);
      if (Number.isNaN(num)) throw new Error('NaN');
      return num;
    }
    const out = parseExpr();
    if (!Number.isFinite(out)) throw new Error('NonFinite');
    return Math.round(out * 1e10) / 1e10;
  }

  function calcInput(key) {
    if (key === 'C') { calcDisplay = '0'; calcExpr = ''; calcFresh = true; }
    else if (key === 'BS') {
      if (calcFresh || calcDisplay.length <= 1) { calcDisplay = '0'; calcFresh = true; }
      else calcDisplay = calcDisplay.slice(0, -1);
    } else if (key === 'NEG') {
      if (calcDisplay !== '0') calcDisplay = calcDisplay.startsWith('-') ? calcDisplay.slice(1) : '-' + calcDisplay;
    } else if (key === '%') {
      const n = parseFloat(calcDisplay);
      if (!Number.isNaN(n)) calcDisplay = String(Math.round((n / 100) * 1e10) / 1e10);
    } else if (['+', '−', '×', '÷'].includes(key)) {
      if (calcExpr && !calcFresh) calcExpr += calcDisplay + ' ' + key + ' ';
      else if (calcExpr && calcFresh) calcExpr = calcExpr.replace(/[+−×÷]\s*$/, key + ' ');
      else calcExpr = calcDisplay + ' ' + key + ' ';
      calcFresh = true;
    } else if (key === '=') {
      if (!calcExpr) return;
      const full = calcExpr + calcDisplay;
      try {
        const result = String(safeEvalArithmetic(full));
        state.calcHistory.unshift({ expr: full, result });
        state.calcHistory = state.calcHistory.slice(0, 12);
        persist();
        calcDisplay = result;
        calcExpr = '';
        calcFresh = true;
      } catch (e) {
        calcDisplay = 'Error'; calcExpr = ''; calcFresh = true;
      }
    } else {
      if (key === '.' && !calcFresh && calcDisplay.includes('.')) return;
      if (calcFresh || calcDisplay === 'Error') { calcDisplay = key === '.' ? '0.' : key; calcFresh = false; }
      else calcDisplay = calcDisplay === '0' && key !== '.' ? key : calcDisplay + key;
    }
    renderCalc();
  }

  function renderCalc() {
    if ($('calcScreenVal')) $('calcScreenVal').textContent = calcDisplay;
    if ($('calcScreenExpr')) $('calcScreenExpr').textContent = calcExpr;
    const hist = $('calcHistoryList');
    if (hist) {
      hist.innerHTML = state.calcHistory.length ? state.calcHistory.map(h => `
        <button class="lap-item" style="width:100%;text-align:left;direction:ltr" data-action="reuse-calc" data-val="${esc(h.result)}">
          <span class="muted">${esc(h.expr)}</span>
          <strong>${esc(h.result)}</strong>
        </button>
      `).join('') : `<div class="empty">${esc(t().emptyCalcHist)}</div>`;
    }
  }

  // ---------- Unit Converter ----------
  const CONV_DEFS = {
    length: {
      units: {
        m: { fa: 'متر (m)', en: 'Meters (m)', factor: 1 },
        km: { fa: 'کیلومتر (km)', en: 'Kilometers (km)', factor: 1000 },
        cm: { fa: 'سانتی‌متر (cm)', en: 'Centimeters (cm)', factor: 0.01 },
        mm: { fa: 'میلی‌متر (mm)', en: 'Millimeters (mm)', factor: 0.001 },
        mi: { fa: 'مایل (mi)', en: 'Miles (mi)', factor: 1609.344 },
        yd: { fa: 'یارد (yd)', en: 'Yards (yd)', factor: 0.9144 },
        ft: { fa: 'فوت (ft)', en: 'Feet (ft)', factor: 0.3048 },
        in: { fa: 'اینچ (in)', en: 'Inches (in)', factor: 0.0254 }
      }
    },
    weight: {
      units: {
        kg: { fa: 'کیلوگرم (kg)', en: 'Kilograms (kg)', factor: 1 },
        g: { fa: 'گرم (g)', en: 'Grams (g)', factor: 0.001 },
        mg: { fa: 'میلی‌گرم (mg)', en: 'Milligrams (mg)', factor: 0.000001 },
        lb: { fa: 'پوند (lb)', en: 'Pounds (lb)', factor: 0.45359237 },
        oz: { fa: 'اونس (oz)', en: 'Ounces (oz)', factor: 0.028349523125 },
        t: { fa: 'تن (t)', en: 'Metric Tons (t)', factor: 1000 }
      }
    },
    temperature: {
      units: {
        C: { fa: 'سلسیوس (°C)', en: 'Celsius (°C)' },
        F: { fa: 'فارنهایت (°F)', en: 'Fahrenheit (°F)' },
        K: { fa: 'کلوین (K)', en: 'Kelvin (K)' }
      }
    },
    storage: {
      units: {
        B: { fa: 'بایت (B)', en: 'Bytes (B)', factor: 1 },
        KB: { fa: 'کیلوبایت (KB)', en: 'Kilobytes (KB)', factor: 1024 },
        MB: { fa: 'مگابایت (MB)', en: 'Megabytes (MB)', factor: 1048576 },
        GB: { fa: 'گیگابایت (GB)', en: 'Gigabytes (GB)', factor: 1073741824 },
        TB: { fa: 'ترابایت (TB)', en: 'Terabytes (TB)', factor: 1099511627776 }
      }
    }
  };

  function populateConverterUnits(preserveSelection) {
    const lang = getLang();
    const cat = ($('convCategory') && $('convCategory').value) || 'length';
    const fromSel = $('convFromUnit');
    const toSel = $('convToUnit');
    if (!fromSel || !toSel) return;
    const prevFrom = fromSel.value;
    const prevTo = toSel.value;
    const units = CONV_DEFS[cat].units;
    const keys = Object.keys(units);
    const opts = keys.map(k => `<option value="${k}">${esc(units[k][lang])}</option>`).join('');
    fromSel.innerHTML = opts;
    toSel.innerHTML = opts;
    if (preserveSelection && units[prevFrom] && units[prevTo]) {
      fromSel.value = prevFrom;
      toSel.value = prevTo;
    } else {
      fromSel.value = keys[0];
      toSel.value = keys[1] || keys[0];
    }
    runConversion();
  }

  function runConversion() {
    const cat = ($('convCategory') && $('convCategory').value) || 'length';
    const val = parseFloat($('convInputVal') ? $('convInputVal').value : '0');
    const from = $('convFromUnit') ? $('convFromUnit').value : '';
    const to = $('convToUnit') ? $('convToUnit').value : '';
    const outEl = $('convOutputVal');
    const formulaEl = $('convFormula');
    if (!outEl) return;

    if (Number.isNaN(val)) {
      outEl.value = '';
      if (formulaEl) formulaEl.textContent = '--';
      return;
    }

    let result = val;
    if (cat === 'temperature') {
      let c = val;
      if (from === 'F') c = (val - 32) * 5 / 9;
      else if (from === 'K') c = val - 273.15;
      if (to === 'C') result = c;
      else if (to === 'F') result = c * 9 / 5 + 32;
      else if (to === 'K') result = c + 273.15;
    } else {
      const fFrom = CONV_DEFS[cat].units[from].factor;
      const fTo = CONV_DEFS[cat].units[to].factor;
      result = (val * fFrom) / fTo;
    }

    const formatted = Math.abs(result) >= 1e9 || (Math.abs(result) > 0 && Math.abs(result) < 1e-6)
      ? result.toExponential(4)
      : String(Math.round(result * 1e6) / 1e6);

    outEl.value = formatted;
    if (formulaEl) formulaEl.textContent = `${val} ${from} = ${formatted} ${to}`;
  }

  // ---------- Budget ----------
  function renderBudget() {
    const dict = t();
    const income = state.budget.filter(b => b.type === 'income').reduce((s, b) => s + Number(b.amount || 0), 0);
    const expense = state.budget.filter(b => b.type === 'expense').reduce((s, b) => s + Number(b.amount || 0), 0);
    const bal = income - expense;

    if ($('budIncome')) $('budIncome').textContent = fmtMoney(income);
    if ($('budExpense')) $('budExpense').textContent = fmtMoney(expense);
    if ($('budBalance')) {
      $('budBalance').textContent = fmtMoney(bal);
      $('budBalance').className = 'budget-val ltr-num ' + (bal >= 0 ? 'text-ok' : 'text-danger');
    }

    document.querySelectorAll('[data-budget-filter]').forEach(btn => btn.classList.toggle('active', btn.getAttribute('data-budget-filter') === budgetFilter));

    const list = $('budgetList');
    if (!list) return;
    const rows = state.budget.filter(b => budgetFilter === 'all' || b.type === budgetFilter);
    list.innerHTML = rows.length ? rows.map(b => `
      <div class="tx-item">
        <div style="min-width:0">
          <div style="font-weight:600">${esc(b.desc)}</div>
          <div class="row-gap mt-2" style="font-size:12px;color:var(--ink-3)">
            <span class="pill pill-cat">${esc(translateCategory(b.category || 'Other'))}</span>
            <span class="ltr-num">${esc(b.date || '')}</span>
          </div>
        </div>
        <div class="row-gap">
          <strong class="${b.type === 'income' ? 'text-ok' : 'text-danger'} ltr-num">
            ${b.type === 'income' ? '+' : '−'}${fmtMoney(b.amount)}
          </strong>
          <button class="icon-btn danger" data-action="delete-budget" data-id="${esc(b.id)}" aria-label="Delete">
            <svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M19 6l-1 14H6L5 6"/><path d="M9 6V4h6v2"/></svg>
          </button>
        </div>
      </div>
    `).join('') : `<div class="empty">${esc(dict.emptyBudget)}</div>`;
  }

  function renderTools() {
    document.querySelectorAll('[data-tool-tab]').forEach(b => b.classList.toggle('active', b.getAttribute('data-tool-tab') === toolTab));
    if ($('toolCalculatorPane')) $('toolCalculatorPane').style.display = toolTab === 'calculator' ? 'block' : 'none';
    if ($('toolConverterPane')) $('toolConverterPane').style.display = toolTab === 'converter' ? 'block' : 'none';
    if ($('toolBudgetPane')) $('toolBudgetPane').style.display = toolTab === 'budget' ? 'block' : 'none';
    renderCalc();
    renderBudget();
  }

  // ---------- Modals ----------
  function openConfirmModal(title, message, onConfirm) {
    $('confirmModalTitle').textContent = title;
    $('confirmModalMsg').textContent = message;
    modalConfirmFn = onConfirm;
    $('confirmModal').classList.add('open');
  }

  function closeConfirmModal() {
    $('confirmModal').classList.remove('open');
    modalConfirmFn = null;
  }

  function openEditTaskModal(task) {
    editingTaskId = task.id;
    $('editTaskTitle').value = task.title;
    $('editTaskPriority').value = task.priority;
    $('editTaskCategory').value = task.category;
    $('editTaskModal').classList.add('open');
    setTimeout(() => $('editTaskTitle').focus(), 40);
  }

  function closeEditTaskModal() {
    editingTaskId = null;
    $('editTaskModal').classList.remove('open');
  }

  // ---------- Master Render ----------
  function renderAll() {
    applyPrefs();
    updateClock();
    renderOverview();
    renderTasks();
    renderNotes();
    renderFocus();
    renderHabits();
    renderTools();
  }

  function animateTickForSelector(sel) {
    setTimeout(() => {
      const el = document.querySelector(sel);
      if (el) {
        el.classList.remove('pop');
        void el.offsetWidth;
        el.classList.add('pop');
      }
    }, 10);
  }

  // ---------- Event Bindings ----------
  function bindEvents() {
    document.addEventListener('click', (e) => {
      const navBtn = e.target.closest('[data-nav]');
      if (navBtn) { switchView(navBtn.getAttribute('data-nav')); return; }

      const modeBtn = e.target.closest('[data-set-mode]');
      if (modeBtn) { setMode(modeBtn.getAttribute('data-set-mode')); return; }

      const langBtn = e.target.closest('[data-set-lang]');
      if (langBtn) { setLang(langBtn.getAttribute('data-set-lang')); return; }

      const accBtn = e.target.closest('[data-set-accent]');
      if (accBtn) {
        state.prefs.accent = accBtn.getAttribute('data-set-accent');
        persist(); applyPrefs(); toast(t().toasts.accentUpdated); return;
      }

      const denBtn = e.target.closest('[data-set-density]');
      if (denBtn) {
        state.prefs.density = denBtn.getAttribute('data-set-density');
        persist(); applyPrefs();
        toast(state.prefs.density === 'compact' ? t().toasts.densityCompact : t().toasts.densityComfort);
        return;
      }

      const taskFilterBtn = e.target.closest('[data-task-filter]');
      if (taskFilterBtn) { taskFilter = taskFilterBtn.getAttribute('data-task-filter'); renderTasks(); return; }

      const fTab = e.target.closest('[data-focus-tab]');
      if (fTab) { focusTab = fTab.getAttribute('data-focus-tab'); renderFocus(); return; }

      const pPre = e.target.closest('[data-pomo-preset]');
      if (pPre) { setPomodoroPreset(pPre.getAttribute('data-pomo-preset')); return; }

      const tTab = e.target.closest('[data-tool-tab]');
      if (tTab) { toolTab = tTab.getAttribute('data-tool-tab'); renderTools(); return; }

      const bFil = e.target.closest('[data-budget-filter]');
      if (bFil) { budgetFilter = bFil.getAttribute('data-budget-filter'); renderBudget(); return; }

      const calcKey = e.target.closest('[data-calc-key]');
      if (calcKey) { calcInput(calcKey.getAttribute('data-calc-key')); return; }

      const actionEl = e.target.closest('[data-action]');
      if (!actionEl) return;
      const action = actionEl.getAttribute('data-action');
      const id = actionEl.getAttribute('data-id');

      if (action === 'toggle-task') {
        const task = state.tasks.find(x => x.id === id);
        if (task) {
          task.done = !task.done;
          persist();
          playTickSound(task.done);
          const allDone = state.tasks.length > 0 && state.tasks.every(x => x.done);
          renderAll();
          animateTickForSelector(`[data-action="toggle-task"][data-id="${CSS.escape(id)}"]`);
          if (task.done && allDone) {
            setTimeout(playCelebrateChord, 120);
            toast(t().toasts.allTasksDone);
          }
        }
      } else if (action === 'delete-task') {
        state.tasks = state.tasks.filter(x => x.id !== id);
        persist(); renderAll(); toast(t().toasts.taskDeleted);
      } else if (action === 'edit-task') {
        const task = state.tasks.find(x => x.id === id);
        if (task) openEditTaskModal(task);
      } else if (action === 'select-note') {
        activeNoteId = id; renderNotes();
      } else if (action === 'toggle-habit-today') {
        const h = state.habits.find(x => x.id === id);
        if (h) {
          const td = Store.todayISO();
          h.history = h.history || {};
          h.history[td] = !h.history[td];
          persist();
          playTickSound(h.history[td]);
          const allDone = state.habits.length > 0 && state.habits.every(x => x.history && x.history[td]);
          renderAll();
          animateTickForSelector(`[data-action="toggle-habit-today"][data-id="${CSS.escape(id)}"]`);
          if (h.history[td] && allDone) {
            setTimeout(playCelebrateChord, 120);
            toast(t().toasts.allHabitsDone);
          }
        }
      } else if (action === 'toggle-habit') {
        const date = actionEl.getAttribute('data-date');
        const h = state.habits.find(x => x.id === id);
        if (h && date) {
          h.history = h.history || {};
          h.history[date] = !h.history[date];
          persist();
          playTickSound(h.history[date]);
          const td = Store.todayISO();
          const allDoneToday = date === td && state.habits.length > 0 && state.habits.every(x => x.history && x.history[td]);
          renderAll();
          animateTickForSelector(`[data-action="toggle-habit"][data-id="${CSS.escape(id)}"][data-date="${date}"]`);
          if (h.history[date] && allDoneToday) {
            setTimeout(playCelebrateChord, 120);
            toast(t().toasts.allHabitsDone);
          }
        }
      } else if (action === 'delete-habit') {
        state.habits = state.habits.filter(x => x.id !== id);
        persist(); renderAll(); toast(t().toasts.habitRemoved);
      } else if (action === 'delete-budget') {
        state.budget = state.budget.filter(x => x.id !== id);
        persist(); renderAll(); toast(t().toasts.entryDeleted);
      } else if (action === 'reuse-calc') {
        calcDisplay = actionEl.getAttribute('data-val') || '0';
        calcFresh = true; renderCalc();
      }
    });

    // Overview quick task
    $('overviewQuickTaskForm').addEventListener('submit', e => {
      e.preventDefault();
      addTask($('overviewQuickTaskInput').value, $('overviewQuickTaskPrio').value, 'Work');
      $('overviewQuickTaskInput').value = '';
    });

    // Task form
    $('addTaskForm').addEventListener('submit', e => {
      e.preventDefault();
      addTask($('newTaskTitle').value, $('newTaskPriority').value, $('newTaskCategory').value);
      $('newTaskTitle').value = '';
    });
    $('taskSearchInput').addEventListener('input', e => { taskSearch = e.target.value; renderTasks(); });
    $('taskCategoryFilter').addEventListener('change', e => { taskCatFilter = e.target.value; renderTasks(); });
    $('clearCompletedTasksBtn').addEventListener('click', () => {
      const count = state.tasks.filter(x => x.done).length;
      if (!count) { toast(t().toasts.noCompletedTasks); return; }
      state.tasks = state.tasks.filter(x => !x.done);
      persist(); renderAll();
      toast(getLang() === 'fa' ? (count + ' کار انجام‌شده پاک شد') : ('Cleared ' + count + ' completed task' + (count === 1 ? '' : 's')));
    });

    // Edit task modal
    $('editTaskForm').addEventListener('submit', e => {
      e.preventDefault();
      const task = state.tasks.find(x => x.id === editingTaskId);
      if (task) {
        const val = $('editTaskTitle').value.trim();
        if (!val) return;
        task.title = val;
        task.priority = $('editTaskPriority').value;
        task.category = $('editTaskCategory').value;
        persist(); renderAll(); toast(t().toasts.taskUpdated);
      }
      closeEditTaskModal();
    });
    $('editTaskCancel').addEventListener('click', closeEditTaskModal);

    // Notes
    $('newNoteBtn').addEventListener('click', () => {
      const note = {
        id: Store.uid('n'),
        title: t().untitledNote,
        tag: 'Daily',
        pinned: false,
        updatedAt: new Date().toISOString(),
        body: ''
      };
      state.notes.unshift(note);
      activeNoteId = note.id;
      persist(); renderNotes();
      $('noteTitleInput').focus();
      $('noteTitleInput').select();
    });
    $('noteSearchInput').addEventListener('input', e => { noteSearch = e.target.value; renderNotes(); });

    function scheduleNoteSave() {
      const active = state.notes.find(n => n.id === activeNoteId);
      if (!active) return;
      active.title = $('noteTitleInput').value;
      active.body = $('noteBodyInput').value;
      active.tag = $('noteTagSelect').value;
      active.updatedAt = new Date().toISOString();
      updateNoteStats(active);
      clearTimeout(noteSaveTimer);
      noteSaveTimer = setTimeout(() => { persist(); renderNotes(); renderOverview(); }, 280);
    }
    $('noteTitleInput').addEventListener('input', scheduleNoteSave);
    $('noteBodyInput').addEventListener('input', scheduleNoteSave);
    $('noteTagSelect').addEventListener('change', scheduleNoteSave);

    $('notePinBtn').addEventListener('click', () => {
      const active = state.notes.find(n => n.id === activeNoteId);
      if (!active) return;
      active.pinned = !active.pinned;
      persist(); renderNotes(); renderOverview();
      toast(active.pinned ? t().toasts.notePinned : t().toasts.noteUnpinned);
    });
    $('noteDeleteBtn').addEventListener('click', () => {
      const active = state.notes.find(n => n.id === activeNoteId);
      if (!active) return;
      openConfirmModal(t().modals.delNoteTitle, t().modals.delNoteMsg, () => {
        state.notes = state.notes.filter(n => n.id !== active.id);
        activeNoteId = state.notes[0] ? state.notes[0].id : null;
        persist(); renderAll(); toast(t().toasts.noteDeleted);
      });
    });

    // Focus timer
    $('pomoStartBtn').addEventListener('click', () => pomoRunning ? stopPomodoro() : startPomodoro());
    $('pomoResetBtn').addEventListener('click', () => { stopPomodoro(); pomoRemainSec = pomoTotalSec; renderFocus(); renderOverview(); });
    $('miniTimerToggleBtn').addEventListener('click', () => pomoRunning ? stopPomodoro() : startPomodoro());
    $('applyCustomDurationBtn').addEventListener('click', () => {
      const v = parseInt($('customDurationInput').value, 10);
      if (Number.isNaN(v) || v < 1 || v > 180) { toast(t().toasts.enterMins); return; }
      pomoCustomMin = v;
      setPomodoroPreset('custom');
      toast(t().toasts.customSet + v + (getLang() === 'fa' ? ' دقیقه' : ' min'));
    });

    function onSoundToggle(checked) {
      state.prefs.soundEnabled = checked;
      persist();
      applyPrefs();
      if (checked) {
        playTickSound(true);
        toast(t().toasts.soundOn);
      } else {
        toast(t().toasts.soundOff);
      }
    }
    $('focusSoundToggle').addEventListener('change', e => onSoundToggle(e.target.checked));
    $('settingsSoundToggle').addEventListener('change', e => onSoundToggle(e.target.checked));

    // Stopwatch
    $('swStartBtn').addEventListener('click', () => swRunning ? stopStopwatch() : startStopwatch());
    $('swLapBtn').addEventListener('click', () => { if (swElapsedMs <= 0) return; swLaps.unshift(swElapsedMs); renderFocus(); });
    $('swResetBtn').addEventListener('click', () => { stopStopwatch(); swElapsedMs = 0; swLaps = []; renderFocus(); });

    // Habits
    $('addHabitForm').addEventListener('submit', e => {
      e.preventDefault();
      const input = $('newHabitInput');
      const name = input.value.trim();
      if (!name) return;
      state.habits.push({ id: Store.uid('h'), name, history: {} });
      input.value = '';
      persist(); renderAll(); toast(t().toasts.habitAdded);
    });

    // Calculator
    $('clearCalcHistoryBtn').addEventListener('click', () => { state.calcHistory = []; persist(); renderCalc(); });
    document.addEventListener('keydown', e => {
      if (currentView !== 'tools' || toolTab !== 'calculator') return;
      const tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key >= '0' && e.key <= '9') calcInput(e.key);
      else if (e.key === '.') calcInput('.');
      else if (e.key === '+') calcInput('+');
      else if (e.key === '-') calcInput('−');
      else if (e.key === '*') calcInput('×');
      else if (e.key === '/') { e.preventDefault(); calcInput('÷'); }
      else if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); calcInput('='); }
      else if (e.key === 'Backspace') calcInput('BS');
      else if (e.key === 'Escape' || e.key.toLowerCase() === 'c') calcInput('C');
    });

    // Converter
    $('convCategory').addEventListener('change', () => populateConverterUnits(false));
    $('convInputVal').addEventListener('input', runConversion);
    $('convFromUnit').addEventListener('change', runConversion);
    $('convToUnit').addEventListener('change', runConversion);
    $('convSwapBtn').addEventListener('click', () => {
      const f = $('convFromUnit'); const to = $('convToUnit');
      const tmp = f.value; f.value = to.value; to.value = tmp;
      runConversion();
    });

    // Budget
    $('addBudgetForm').addEventListener('submit', e => {
      e.preventDefault();
      const desc = $('budDesc').value.trim();
      const amount = parseFloat($('budAmount').value);
      const type = $('budType').value;
      const category = $('budCategory').value;
      if (!desc || Number.isNaN(amount) || amount <= 0) { toast(t().toasts.budgetInvalid); return; }
      state.budget.unshift({ id: Store.uid('b'), desc, amount: Math.round(amount * 100) / 100, type, category, date: Store.todayISO() });
      $('budDesc').value = ''; $('budAmount').value = '';
      persist(); renderAll();
      toast(type === 'income' ? t().toasts.incomeLogged : t().toasts.expenseLogged);
    });

    // Settings
    $('settingsUserName').addEventListener('input', e => {
      state.prefs.userName = e.target.value;
      persist(); updateClock();
    });

    $('exportJsonBtn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'dayflow-backup-' + Store.todayISO() + '.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast(t().toasts.exported);
    });

    $('copyJsonBtn').addEventListener('click', () => {
      const text = JSON.stringify(state, null, 2);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => toast(t().toasts.copied)).catch(() => fallbackCopy(text));
      } else fallbackCopy(text);
    });

    function fallbackCopy(text) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); toast(t().toasts.copied); }
      catch (e) { toast(t().toasts.copyFailed); }
      ta.remove();
    }

    $('importFileInput').addEventListener('change', e => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => { importJsonString(String(reader.result || '')); e.target.value = ''; };
      reader.readAsText(file);
    });

    $('importPasteBtn').addEventListener('click', () => {
      const txt = $('importJsonText').value.trim();
      if (!txt) { toast(t().toasts.pasteFirst); return; }
      importJsonString(txt);
    });

    function importJsonString(raw) {
      try {
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.tasks)) {
          toast(t().toasts.invalidBackup); return;
        }
        const lang = (parsed.prefs && parsed.prefs.lang === 'en') ? 'en' : getLang();
        const base = Store.createSampleState(lang);
        state = {
          version: 2,
          prefs: Object.assign({}, base.prefs, parsed.prefs || {}),
          tasks: parsed.tasks,
          notes: Array.isArray(parsed.notes) ? parsed.notes : [],
          habits: Array.isArray(parsed.habits) ? parsed.habits : [],
          focus: Object.assign({}, base.focus, parsed.focus || {}),
          calcHistory: Array.isArray(parsed.calcHistory) ? parsed.calcHistory : [],
          budget: Array.isArray(parsed.budget) ? parsed.budget : []
        };
        activeNoteId = state.notes[0] ? state.notes[0].id : null;
        persist();
        populateConverterUnits(false);
        renderAll();
        $('importJsonText').value = '';
        toast(t().toasts.imported);
      } catch (err) {
        toast(t().toasts.parseErr);
      }
    }

    $('resetSampleBtn').addEventListener('click', () => {
      openConfirmModal(t().modals.resetTitle, t().modals.resetMsg, () => {
        const currentMode = state.prefs.mode;
        const currentLang = getLang();
        state = Store.createSampleState(currentLang);
        state.prefs.mode = currentMode;
        activeNoteId = state.notes[0] ? state.notes[0].id : null;
        persist(); renderAll(); toast(t().toasts.sampleRestored);
      });
    });

    $('clearAllBtn').addEventListener('click', () => {
      openConfirmModal(t().modals.clearTitle, t().modals.clearMsg, () => {
        state.tasks = []; state.notes = []; state.habits = [];
        state.focus = { sessionsCompleted: 0, totalMinutes: 0, log: [] };
        state.calcHistory = []; state.budget = [];
        activeNoteId = null;
        persist(); renderAll(); toast(t().toasts.allCleared);
      });
    });

    $('confirmModalOk').addEventListener('click', () => { const fn = modalConfirmFn; closeConfirmModal(); if (fn) fn(); });
    $('confirmModalCancel').addEventListener('click', closeConfirmModal);

    document.querySelectorAll('.modal-backdrop').forEach(bd => {
      bd.addEventListener('click', e => {
        if (e.target === bd) { closeConfirmModal(); closeEditTaskModal(); }
      });
    });
  }

  function init() {
    applyPrefs();
    populateConverterUnits(false);
    bindEvents();
    renderAll();
    setInterval(updateClock, 1000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
