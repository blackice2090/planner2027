// 2027 Planner V2 — a fresh, design-forward personal planner.
// Fixed light "warm paper editorial" theme, animated shader-mesh hero,
// floating dock + editorial overlay nav. Starts empty; everything shown
// is entered by the user and saved through the saveState action.

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  Annoyed,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BookOpen,
  CalendarDays,
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleDashed,
  Clapperboard,
  Crown,
  Droplets,
  Eye,
  FilePen,
  Flag,
  Flame,
  Footprints,
  Frown,
  Globe,
  HeartPulse,
  Laugh,
  Lightbulb,
  Meh,
  Menu,
  MoonStar,
  NotebookPen,
  PartyPopper,
  PenLine,
  PiggyBank,
  Plus,
  RotateCcw,
  Scale,
  Send,
  Smile,
  Sparkles,
  Star,
  Sun,
  Target,
  Trash2,
  TrendingDown,
  TrendingUp,
  Trophy,
  Wallet,
  X,
  Zap,
} from "lucide-react";
import { api, type ApiResponse } from "./api";

type Doc = NonNullable<ApiResponse<typeof api, "getState">["doc"]>;
type Priority = Doc["priorities"][number];
type Todo = Doc["todos"][number];
type Habit = Doc["habits"][number];
type Goal = Doc["goals"][number];
type PlannerEvent = Doc["events"][number];
type MoneyEntry = Doc["money"][number];
type HealthLog = Doc["health"][number];
type ContentItem = Doc["content"][number];
type VisionCard = Doc["vision"][number];

type Section =
  | "today"
  | "goals"
  | "calendar"
  | "money"
  | "health"
  | "content"
  | "vision"
  | "review";

type Update = (fn: (doc: Doc) => Doc) => void;

/* ---------- Language (English LTR / Arabic RTL) ----------
   UI strings only; user-entered data is shown exactly as entered.
   Headings with an accent word use "pre |accent" and render via <Pair>. */

type Lang = "en" | "ar";

const EN = {
  plannerName: "2027 Planner",
  langToggleSymbol: "ع",
  switchLang: "Switch to Arabic",
  menu: "Menu",
  openMenu: "Open planner menu",
  closeMenu: "Close menu",
  more: "More",
  saving: "saving…",
  saved: "saved",
  saveFailed: "save failed",
  saveErrorBanner: "Your last change couldn't be saved.",
  retry: "Retry",
  loading: "Opening your planner…",
  loadErrorTitle: "Couldn't load",
  loadErrorBody: "Your planner didn't answer. Check your connection and try again.",
  tryAgain: "Try again",
  footerMantra: "Small steps, every day, all the way up.",
  dayN: "Day {n}",
  streakDays: "{n} day streak",
  points: "{n} points",
  pts: "{n} pts",
  level: "Level {n}",
  todayWord: "Today",
  tomorrow: "Tomorrow",
  inDays: "in {n} days",
  add: "Add",
  colour: "Colour",
  eventWord: "Event",
  todoWord: "To-do",
  winWord: "Win",
  markDone: 'Mark "{text}" done',
  markUndone: 'Mark "{text}" not done',
  quickAdd: "Quick |add",
  quickAddAria: "Quick add",
  closeQuickAdd: "Close quick add",
  quickTodoAria: "Quick to-do for today",
  quickTodoPh: "To-do for today…",
  shortcutEvent: "Event",
  shortcutGoal: "Goal",
  shortcutMoney: "Money",
  shortcutHealth: "Health",
  shortcutContent: "Content",
  shortcutWin: "Win",
  nameLabel: "Your name (for the greeting)",
  namePh: "e.g. Obaid",
  plannerSectionsAria: "Planner sections",
  allSectionsAria: "All planner sections",
  openSection: "Open {label}",
  secToday: "Today",
  secGoals: "Goals",
  secCalendar: "Calendar",
  secMoney: "Money",
  secHealth: "Health",
  secContent: "Content",
  secVision: "Vision",
  secReview: "Review",
  tagToday: "Top 3, to-dos & habits",
  tagGoals: "The big climbs of 2027",
  tagCalendar: "Dates that matter",
  tagMoney: "In, out & balance",
  tagHealth: "Water, steps, sleep, mood",
  tagContent: "Ideas to published",
  tagVision: "The year you want to see",
  tagReview: "Wins & monthly lessons",
  greetStillUp: "Still up",
  greetMorning: "Good morning",
  greetAfternoon: "Good afternoon",
  greetEvening: "Good evening",
  greetNight: "Good night",
  riyadh: "Riyadh",
  heroBlank: "A blank page. Set your top 3 and make today count.",
  heroAllDone: "Everything done. That's a day well climbed.",
  heroProgress: "{done} of {total} done — keep climbing.",
  wordOf2027: "Word of 2027",
  ringToday: "today",
  dayOfYear: "Day {d} of {total}",
  topThree: "Top |three",
  ptsEach: "+10 pts each",
  priorityAria: "Priority {n} for today",
  priorityPh1: "The one thing that matters most…",
  priorityPh2: "Second priority…",
  priorityPh3: "Third priority…",
  markPriorityDone: "Mark priority {n} done",
  markPriorityUndone: "Mark priority {n} not done",
  todosHeading: "To-|dos",
  openCount: "{n} open",
  newTodoAria: "New to-do",
  addTodoPh: "Add a to-do…",
  todoDateAria: "To-do date",
  addTodoAria: "Add to-do",
  todoError: "Write the to-do first.",
  todosEmptyTitle: "Nothing on the list",
  todosEmptyBody: "Add your first to-do above. Small steps, every day.",
  overdue: "Overdue · {date}",
  deleteTodoAria: 'Delete to-do "{text}"',
  habitsHeading: "Daily |habits",
  habitsToday: "{done}/{total} today",
  habitsEmptyTitle: "No habits yet",
  habitsEmptyBody: "Reading, walking, writing — pick one small thing to repeat daily.",
  newHabitAria: "New habit name",
  newHabitPh: "New habit… e.g. Read 20 minutes",
  habitError: "Name the habit first.",
  habitColourAria: "Habit colour {name}",
  deleteHabitAria: 'Delete habit "{text}"',
  markHabitDone: 'Mark habit "{text}" done today',
  markHabitUndone: 'Mark habit "{text}" not done today',
  comingUp: "Coming |up",
  next7Days: "Next 7 days",
  openCalendar: "View calendar",
  comingEmptyTitle: "Clear horizon",
  comingEmptyBody: "Nothing due in the next 7 days. Add an event or a to-do and it will show here.",
  quarterFocus: "Quarter focus",
  repeatWeekly: "weekly",
  repeatMonthly: "monthly",
  goalsKicker: "2027 · The big climbs",
  goalsIntro: "A goal with steps is a staircase. Break each climb into small, tickable steps.",
  quarterFocusLabel: "This quarter's focus",
  quarterFocusPh: "One sentence for the next three months…",
  newGoal: "New |goal",
  goalTitleAria: "Goal title",
  goalTitlePh: "Goal title… e.g. Run a 10K",
  goalWhyAria: "Why this goal matters",
  goalWhyPh: "Why it matters to you… (optional)",
  target: "Target",
  goalTargetAria: "Goal target date",
  addGoal: "Add goal",
  goalError: "Give the goal a title first.",
  goalsEmptyTitle: "No goals yet",
  goalsEmptyBody: "What would make 2027 a year you're proud of? Add the first climb above.",
  reachedLine: "Reached — well climbed",
  targetLine: "Target {date}",
  daysLeft: "{n} days left",
  daysPast: "{n} days past",
  noTarget: "No target date",
  stepsCount: "{done}/{total} steps",
  deleteStepAria: 'Delete step "{text}"',
  newStepAria: "New step for {title}",
  addStepPh: "Add a step…",
  addStepAria: "Add step to {title}",
  reopenGoal: "Reopen goal",
  markReached: "Mark reached · +100 pts",
  deleteConfirm: "Delete?",
  deleteGoalAria: 'Delete goal "{text}"',
  calKicker: "2027 · Dates that matter",
  calIntro: "Tap a day to see what's on, then add events right there.",
  prevMonth: "Previous month",
  nextMonth: "Next month",
  backToToday: "Back to today",
  nothingScheduled: "Nothing scheduled. Add an event below.",
  allDay: "All day",
  repeatsWeekly: "repeats weekly",
  repeatsMonthly: "repeats monthly",
  deleteEventAria: 'Delete event "{text}"',
  deleteEventRepeatsAria: 'Delete event "{text}" and all its repeats',
  addEventOn: "Add event · {date}",
  eventTitleAria: "Event title",
  eventTitlePh: "Event title… e.g. Dentist, Launch day",
  eventTimeAria: "Event time (optional)",
  eventRepeatAria: "Event repeat",
  repeatNoneOpt: "Doesn't repeat",
  repeatWeeklyOpt: "Repeats weekly",
  repeatMonthlyOpt: "Repeats monthly",
  eventError: "Give the event a title first.",
  dayTodayAria: "{date}, today",
  moneyKicker: "2027 · In, out & balance",
  moneyIntro: "Every riyal logged is a riyal you understand.",
  allTimeBalance: "All-time balance",
  inMonth: "In · {month}",
  outMonth: "Out · {month}",
  prev: "Prev",
  next: "Next",
  logMoney: "Log |money",
  moneyDirectionAria: "Money direction",
  moneyOut: "Money out",
  moneyIn: "Money in",
  amountAria: "Amount in SAR",
  amountPh: "Amount (SAR)",
  moneyCategoryAria: "Money category",
  moneyNoteAria: "Money note (optional)",
  notePh: "Note… (optional)",
  moneyDateAria: "Money date",
  logIt: "Log it",
  moneyError: "Enter an amount above zero.",
  whereItWent: "Where it |went",
  entriesHeading: "{month} |entries",
  entriesEmptyTitle: "No entries this month",
  entriesEmptyBody: "Log your first income or expense above and watch the picture form.",
  deleteMoneyAria: "Delete money entry {text}",
  healthKicker: "2027 · Body & mind",
  healthIntro: "Thirty seconds a day: water, steps, sleep, mood. The trend does the talking.",
  avgSteps: "Avg steps · 30d",
  avgSleep: "Avg sleep · 30d",
  avgWater: "Avg water · 30d",
  latestWeight: "Latest weight",
  glassesUnit: "{n} glasses",
  dailyCheckin: "Daily |check-in",
  healthDateAria: "Health log date",
  waterLine: "Water — {n} of 8 glasses",
  glassesGroupAria: "Glasses of water",
  glassAria: "{n} glasses of water",
  steps: "Steps",
  sleepH: "Sleep (h)",
  weight: "Weight",
  mood: "Mood",
  moodAria: "Mood {label}",
  healthNoteAria: "Health note (optional)",
  healthNotePh: "Note… e.g. Long walk after Maghrib (optional)",
  savedWord: "Saved",
  updateCheckin: "Update check-in",
  saveCheckin: "Save check-in",
  last7: "Last |7 days",
  last7Caption: "Bars = steps · dots = water glasses",
  recentCheckins: "Recent |check-ins",
  stepsUnit: "{n} steps",
  sleepUnit: "{n}h sleep",
  moodUnit: "mood {label}",
  moodRough: "Rough",
  moodLow: "Low",
  moodOkay: "Okay",
  moodGood: "Good",
  moodGreat: "Great",
  logged: "Logged",
  deleteHealthAria: "Delete health check-in for {date}",
  contentKicker: "2027 · Ideas to published",
  contentIntro: "{n} published so far. Move each piece one stage at a time.",
  newPiece: "New |piece",
  contentTitleAria: "Content title",
  contentTitlePh: "Title or hook… e.g. How my agent plans my week",
  platformAria: "Content platform",
  statusAria: "Content status",
  contentDateAria: "Content date (optional)",
  addToPipeline: "Add to pipeline",
  contentError: "Give the idea a title first.",
  pipelineEmptyTitle: "Pipeline is empty",
  pipelineEmptyBody: "Capture the next idea before it evaporates — title, platform, done.",
  nothingHere: "Nothing here yet.",
  moveBackAria: 'Move "{text}" back a stage',
  moveForwardAria: 'Move "{text}" forward a stage',
  toStage: "To {stage}",
  publishedWord: "Published",
  deleteContentAria: 'Delete content "{text}"',
  statusIdea: "Ideas",
  statusDraft: "Drafting",
  statusScheduled: "Scheduled",
  statusPublished: "Published",
  visionKicker: "2027 · See it first",
  visionIntro: "The year you want, written where you'll actually see it.",
  wordAria: "Word of 2027",
  wordPh: "One word…",
  mantraAria: "Mantra for 2027",
  mantraPh: "A mantra for the hard days…",
  pinVision: "Pin a |vision",
  visionTitleAria: "Vision title",
  visionTitlePh: "Vision title… e.g. 10K followers who care",
  visionNoteAria: "Vision note (optional)",
  visionNotePh: "What it looks like when it's real… (optional)",
  visionColourAria: "Vision colour {name}",
  pinIt: "Pin it",
  visionError: "Give the vision a title first.",
  boardEmptyTitle: "Board is empty",
  boardEmptyBody: "Pin the pictures in your head: the body, the work, the life. Then go build them.",
  removeVisionAria: 'Remove vision "{text}"',
  reviewKicker: "2027 · Look back, aim forward",
  reviewIntro: "Wins prove the climb is real. Lessons make the next month smarter.",
  statPoints: "Points",
  statLevel: "Level",
  statStreak: "Day streak",
  statWins: "Wins logged",
  statGoalsReached: "Goals reached",
  statPublished: "Published",
  statHabits30: "Habits · 30d",
  statTodosDone: "To-dos done",
  winsWall: "Wins |wall",
  newWinAria: "New win",
  winPh: "A win worth remembering…",
  addWinAria: "Add win",
  winError: "Write the win first.",
  ptsPerWin: "+20 pts per win",
  winsEmptyTitle: "No wins yet",
  winsEmptyBody: "Finished something? Shipped something? Pin it here before you forget.",
  deleteWinAria: 'Delete win "{text}"',
  monthlyReview: "Monthly |review",
  reviewMonthAria: "Review month",
  highlightLabel: "Highlight of the month",
  highlightPh: "The moment you'll remember…",
  lessonLabel: "Lesson learned",
  lessonPh: "What the month taught you…",
  focusLabel: "Focus next month",
  focusPh: "One clear focus…",
  updateReview: "Update review",
  saveReview: "Save review",
  pastReviews: "Past |reviews",
  highlightWord: "Highlight:",
  lessonWord: "Lesson:",
  nextFocusWord: "Next focus:",
  editReview: "Edit this review",
};

type Strings = typeof EN;

const AR: Strings = {
  plannerName: "مخطط 2027",
  langToggleSymbol: "EN",
  switchLang: "التبديل إلى الإنجليزية",
  menu: "القائمة",
  openMenu: "فتح قائمة المخطط",
  closeMenu: "إغلاق القائمة",
  more: "المزيد",
  saving: "جارٍ الحفظ…",
  saved: "تم الحفظ",
  saveFailed: "فشل الحفظ",
  saveErrorBanner: "آخر تغيير ما انحفظ.",
  retry: "حاول مجددًا",
  loading: "جارٍ فتح مخططك…",
  loadErrorTitle: "ما قدرنا نحمّل",
  loadErrorBody: "المخطط ما رد. تحقق من اتصالك وحاول مجددًا.",
  tryAgain: "حاول مجددًا",
  footerMantra: "خطوات صغيرة، كل يوم، لين توصل القمة.",
  dayN: "اليوم {n}",
  streakDays: "سلسلة {n} يوم",
  points: "{n} نقطة",
  pts: "{n} نقطة",
  level: "المستوى {n}",
  todayWord: "اليوم",
  tomorrow: "بكرة",
  inDays: "بعد {n} أيام",
  add: "إضافة",
  colour: "اللون",
  eventWord: "حدث",
  todoWord: "مهمة",
  winWord: "إنجاز",
  markDone: 'تحديد "{text}" كمنجزة',
  markUndone: 'إلغاء إنجاز "{text}"',
  quickAdd: "إضافة |سريعة",
  quickAddAria: "إضافة سريعة",
  closeQuickAdd: "إغلاق الإضافة السريعة",
  quickTodoAria: "مهمة سريعة لليوم",
  quickTodoPh: "مهمة لليوم…",
  shortcutEvent: "حدث",
  shortcutGoal: "هدف",
  shortcutMoney: "مال",
  shortcutHealth: "صحة",
  shortcutContent: "محتوى",
  shortcutWin: "إنجاز",
  nameLabel: "اسمك (للتحية)",
  namePh: "مثال: عبيد",
  plannerSectionsAria: "أقسام المخطط",
  allSectionsAria: "كل أقسام المخطط",
  openSection: "فتح {label}",
  secToday: "اليوم",
  secGoals: "الأهداف",
  secCalendar: "التقويم",
  secMoney: "المال",
  secHealth: "الصحة",
  secContent: "المحتوى",
  secVision: "الرؤية",
  secReview: "المراجعة",
  tagToday: "أهم 3، مهام وعادات",
  tagGoals: "أهداف 2027 الكبيرة",
  tagCalendar: "تواريخ تهمك",
  tagMoney: "الدخل والمصروف والرصيد",
  tagHealth: "ماء، خطوات، نوم، مزاج",
  tagContent: "من الفكرة إلى النشر",
  tagVision: "السنة اللي تبي تشوفها",
  tagReview: "إنجازات ودروس الشهر",
  greetStillUp: "لسا صاحي",
  greetMorning: "صباح الخير",
  greetAfternoon: "نهارك سعيد",
  greetEvening: "مساء الخير",
  greetNight: "ليلة سعيدة",
  riyadh: "الرياض",
  heroBlank: "صفحة بيضاء. حدد أهم ثلاث مهام وخلّ اليوم يفرق.",
  heroAllDone: "كل شيء منجز. يوم يستاهل الاحتفال.",
  heroProgress: "أنجزت {done} من {total} — واصل الصعود.",
  wordOf2027: "كلمة 2027",
  ringToday: "اليوم",
  dayOfYear: "اليوم {d} من {total}",
  topThree: "أهم |ثلاثة",
  ptsEach: "+10 نقاط لكل مهمة",
  priorityAria: "الأولوية {n} لليوم",
  priorityPh1: "أهم شيء اليوم…",
  priorityPh2: "الأولوية الثانية…",
  priorityPh3: "الأولوية الثالثة…",
  markPriorityDone: "تحديد الأولوية {n} كمنجزة",
  markPriorityUndone: "إلغاء إنجاز الأولوية {n}",
  todosHeading: "المهام",
  openCount: "{n} مفتوحة",
  newTodoAria: "مهمة جديدة",
  addTodoPh: "أضف مهمة…",
  todoDateAria: "تاريخ المهمة",
  addTodoAria: "إضافة مهمة",
  todoError: "اكتب المهمة أولًا.",
  todosEmptyTitle: "القائمة فاضية",
  todosEmptyBody: "أضف أول مهمة فوق. خطوات صغيرة، كل يوم.",
  overdue: "متأخرة · {date}",
  deleteTodoAria: 'حذف المهمة "{text}"',
  habitsHeading: "العادات |اليومية",
  habitsToday: "{done}/{total} اليوم",
  habitsEmptyTitle: "لا عادات بعد",
  habitsEmptyBody: "قراءة، مشي، كتابة — اختر شيئًا صغيرًا تكرره كل يوم.",
  newHabitAria: "اسم العادة الجديدة",
  newHabitPh: "عادة جديدة… مثال: أقرأ 20 دقيقة",
  habitError: "سمِّ العادة أولًا.",
  habitColourAria: "لون العادة {name}",
  deleteHabitAria: 'حذف العادة "{text}"',
  markHabitDone: 'تحديد عادة "{text}" كمنجزة اليوم',
  markHabitUndone: 'إلغاء إنجاز عادة "{text}" اليوم',
  comingUp: "القادم |قريبًا",
  next7Days: "الأيام السبعة القادمة",
  openCalendar: "عرض التقويم",
  comingEmptyTitle: "الأفق صافي",
  comingEmptyBody: "لا شيء مستحق في الأيام السبعة القادمة. أضف حدثًا أو مهمة وبيظهر هنا.",
  quarterFocus: "تركيز الربع",
  repeatWeekly: "أسبوعيًا",
  repeatMonthly: "شهريًا",
  goalsKicker: "2027 · الأهداف الكبيرة",
  goalsIntro: "الهدف بخطوات يصير درجًا. قسّم كل هدف لخطوات صغيرة تقدر تعلّم عليها.",
  quarterFocusLabel: "تركيز هذا الربع",
  quarterFocusPh: "جملة واحدة للأشهر الثلاثة القادمة…",
  newGoal: "هدف |جديد",
  goalTitleAria: "عنوان الهدف",
  goalTitlePh: "عنوان الهدف… مثال: أركض 10 كم",
  goalWhyAria: "لماذا يهمك هذا الهدف",
  goalWhyPh: "لماذا يهمك… (اختياري)",
  target: "الموعد",
  goalTargetAria: "تاريخ تحقيق الهدف",
  addGoal: "إضافة هدف",
  goalError: "اكتب عنوان الهدف أولًا.",
  goalsEmptyTitle: "لا أهداف بعد",
  goalsEmptyBody: "وش اللي بيخلي 2027 سنة تفتخر فيها؟ أضف أول هدف فوق.",
  reachedLine: "تحقق — أحسنت",
  targetLine: "الموعد {date}",
  daysLeft: "باقي {n} يوم",
  daysPast: "مرّ {n} يوم",
  noTarget: "بدون موعد",
  stepsCount: "{done}/{total} خطوة",
  deleteStepAria: 'حذف الخطوة "{text}"',
  newStepAria: "خطوة جديدة لـ {title}",
  addStepPh: "أضف خطوة…",
  addStepAria: "إضافة خطوة إلى {title}",
  reopenGoal: "إعادة فتح الهدف",
  markReached: "تحقق · +100 نقطة",
  deleteConfirm: "حذف؟",
  deleteGoalAria: 'حذف الهدف "{text}"',
  calKicker: "2027 · تواريخ تهمك",
  calIntro: "اضغط أي يوم لتشوف وش فيه، وأضف أحداثك من هناك.",
  prevMonth: "الشهر السابق",
  nextMonth: "الشهر التالي",
  backToToday: "العودة لليوم",
  nothingScheduled: "لا شيء مجدول. أضف حدثًا تحت.",
  allDay: "طوال اليوم",
  repeatsWeekly: "يتكرر أسبوعيًا",
  repeatsMonthly: "يتكرر شهريًا",
  deleteEventAria: 'حذف الحدث "{text}"',
  deleteEventRepeatsAria: 'حذف الحدث "{text}" وكل تكراراته',
  addEventOn: "إضافة حدث · {date}",
  eventTitleAria: "عنوان الحدث",
  eventTitlePh: "عنوان الحدث… مثال: طبيب الأسنان، يوم الإطلاق",
  eventTimeAria: "وقت الحدث (اختياري)",
  eventRepeatAria: "تكرار الحدث",
  repeatNoneOpt: "بدون تكرار",
  repeatWeeklyOpt: "يتكرر أسبوعيًا",
  repeatMonthlyOpt: "يتكرر شهريًا",
  eventError: "اكتب عنوان الحدث أولًا.",
  dayTodayAria: "{date}، اليوم",
  moneyKicker: "2027 · الدخل والمصروف والرصيد",
  moneyIntro: "كل ريال تسجله هو ريال تفهمه.",
  allTimeBalance: "الرصيد الكلي",
  inMonth: "دخل · {month}",
  outMonth: "مصروف · {month}",
  prev: "السابق",
  next: "التالي",
  logMoney: "تسجيل |حركة",
  moneyDirectionAria: "اتجاه الحركة",
  moneyOut: "مصروف",
  moneyIn: "دخل",
  amountAria: "المبلغ بالريال",
  amountPh: "المبلغ (ر.س)",
  moneyCategoryAria: "تصنيف الحركة",
  moneyNoteAria: "ملاحظة (اختياري)",
  notePh: "ملاحظة… (اختياري)",
  moneyDateAria: "تاريخ الحركة",
  logIt: "سجّلها",
  moneyError: "أدخل مبلغًا أكبر من صفر.",
  whereItWent: "وين |راحت",
  entriesHeading: "حركات |{month}",
  entriesEmptyTitle: "لا حركات هذا الشهر",
  entriesEmptyBody: "سجّل أول دخل أو مصروف فوق وشوف الصورة تتكون.",
  deleteMoneyAria: "حذف حركة {text}",
  healthKicker: "2027 · الجسد والعقل",
  healthIntro: "ثلاثون ثانية باليوم: ماء، خطوات، نوم، مزاج. والاتجاه يتكلم عنك.",
  avgSteps: "متوسط الخطوات · 30 يوم",
  avgSleep: "متوسط النوم · 30 يوم",
  avgWater: "متوسط الماء · 30 يوم",
  latestWeight: "آخر وزن",
  glassesUnit: "{n} أكواب",
  dailyCheckin: "تسجيل |اليوم",
  healthDateAria: "تاريخ التسجيل الصحي",
  waterLine: "الماء — {n} من 8 أكواب",
  glassesGroupAria: "أكواب الماء",
  glassAria: "{n} أكواب ماء",
  steps: "الخطوات",
  sleepH: "النوم (ساعة)",
  weight: "الوزن",
  mood: "المزاج",
  moodAria: "المزاج {label}",
  healthNoteAria: "ملاحظة صحية (اختياري)",
  healthNotePh: "ملاحظة… مثال: مشي طويل بعد المغرب (اختياري)",
  savedWord: "تم الحفظ",
  updateCheckin: "تحديث التسجيل",
  saveCheckin: "حفظ التسجيل",
  last7: "آخر |7 أيام",
  last7Caption: "الأعمدة = الخطوات · النقاط = أكواب الماء",
  recentCheckins: "آخر |التسجيلات",
  stepsUnit: "{n} خطوة",
  sleepUnit: "نوم {n} ساعة",
  moodUnit: "المزاج {label}",
  moodRough: "صعب",
  moodLow: "منخفض",
  moodOkay: "عادي",
  moodGood: "جيد",
  moodGreat: "رائع",
  logged: "مسجل",
  deleteHealthAria: "حذف تسجيل {date}",
  contentKicker: "2027 · من الفكرة إلى النشر",
  contentIntro: "نشرت {n} حتى الآن. حرّك كل قطعة مرحلة مرحلة.",
  newPiece: "قطعة |جديدة",
  contentTitleAria: "عنوان المحتوى",
  contentTitlePh: "العنوان أو الخطاف… مثال: كيف يخطط وكيلي أسبوعي",
  platformAria: "منصة المحتوى",
  statusAria: "حالة المحتوى",
  contentDateAria: "تاريخ المحتوى (اختياري)",
  addToPipeline: "إضافة للمسار",
  contentError: "اكتب عنوان الفكرة أولًا.",
  pipelineEmptyTitle: "المسار فاضي",
  pipelineEmptyBody: "التقط الفكرة الجاية قبل ما تطير — عنوان ومنصة وخلاص.",
  nothingHere: "لا شيء هنا بعد.",
  moveBackAria: 'إرجاع "{text}" مرحلة',
  moveForwardAria: 'تقديم "{text}" مرحلة',
  toStage: "إلى {stage}",
  publishedWord: "منشور",
  deleteContentAria: 'حذف المحتوى "{text}"',
  statusIdea: "أفكار",
  statusDraft: "قيد الكتابة",
  statusScheduled: "مجدول",
  statusPublished: "منشور",
  visionKicker: "2027 · شوفها أولًا",
  visionIntro: "السنة اللي تبيها، مكتوبة في مكان تشوفه فعلًا.",
  wordAria: "كلمة 2027",
  wordPh: "كلمة واحدة…",
  mantraAria: "شعار 2027",
  mantraPh: "شعار للأيام الصعبة…",
  pinVision: "علّق |رؤية",
  visionTitleAria: "عنوان الرؤية",
  visionTitlePh: "عنوان الرؤية… مثال: 10 آلاف متابع يهتم فعلًا",
  visionNoteAria: "ملاحظة الرؤية (اختياري)",
  visionNotePh: "كيف بيكون شكلها إذا صارت حقيقة… (اختياري)",
  visionColourAria: "لون الرؤية {name}",
  pinIt: "علّقها",
  visionError: "اكتب عنوان الرؤية أولًا.",
  boardEmptyTitle: "اللوحة فاضية",
  boardEmptyBody: "علّق الصور اللي في بالك: الجسم، الشغل، الحياة. ثم روح ابنها.",
  removeVisionAria: 'إزالة الرؤية "{text}"',
  reviewKicker: "2027 · انظر للخلف وصوّب للأمام",
  reviewIntro: "الإنجازات تثبت أن الصعود حقيقي، والدروس تخلي الشهر الجاي أذكى.",
  statPoints: "النقاط",
  statLevel: "المستوى",
  statStreak: "سلسلة الأيام",
  statWins: "إنجازات مسجلة",
  statGoalsReached: "أهداف تحققت",
  statPublished: "منشورات",
  statHabits30: "العادات · 30 يوم",
  statTodosDone: "مهام منجزة",
  winsWall: "جدار |الإنجازات",
  newWinAria: "إنجاز جديد",
  winPh: "إنجاز يستاهل التذكر…",
  addWinAria: "إضافة إنجاز",
  winError: "اكتب الإنجاز أولًا.",
  ptsPerWin: "+20 نقطة لكل إنجاز",
  winsEmptyTitle: "لا إنجازات بعد",
  winsEmptyBody: "خلصت شيء؟ نشرت شيء؟ علّقه هنا قبل ما تنساه.",
  deleteWinAria: 'حذف الإنجاز "{text}"',
  monthlyReview: "مراجعة |الشهر",
  reviewMonthAria: "شهر المراجعة",
  highlightLabel: "أبرز ما في الشهر",
  highlightPh: "اللحظة اللي بتتذكرها…",
  lessonLabel: "الدرس المستفاد",
  lessonPh: "وش علّمك الشهر…",
  focusLabel: "تركيز الشهر الجاي",
  focusPh: "تركيز واحد واضح…",
  updateReview: "تحديث المراجعة",
  saveReview: "حفظ المراجعة",
  pastReviews: "مراجعات |سابقة",
  highlightWord: "الأبرز:",
  lessonWord: "الدرس:",
  nextFocusWord: "التركيز الجاي:",
  editReview: "تعديل هذه المراجعة",
};

const STRINGS: Record<Lang, Strings> = { en: EN, ar: AR };

/* Stored category values stay as entered/chosen; only display translates. */
const CATEGORY_LABELS: Record<Lang, Record<string, string>> = {
  en: {},
  ar: {
    Health: "الصحة", Money: "المال", Work: "العمل", Learning: "التعلم",
    Family: "العائلة", Personal: "شخصي",
    Food: "أكل", Transport: "مواصلات", Home: "البيت", Bills: "فواتير",
    Shopping: "تسوق", Fun: "ترفيه", Salary: "راتب", Other: "أخرى",
    Blog: "مدونة",
    coral: "مرجاني", amber: "كهرماني", sage: "أخضر", sky: "سماوي",
    lavender: "بنفسجي", rose: "وردي",
  },
};

function categoryLabel(lang: Lang, value: string): string {
  return CATEGORY_LABELS[lang][value] ?? value;
}

const LangContext = createContext<{ lang: Lang; t: Strings }>({ lang: "en", t: EN });

function useLang(): { lang: Lang; t: Strings } {
  return useContext(LangContext);
}

function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}

/* Heading with a coloured accent word: value is "pre |accent". */
function Pair({ value, accent }: { value: string; accent: string }) {
  const [pre = value, post] = value.split("|");
  if (!post) return <>{pre}</>;
  return (
    <>
      {pre}
      <em className="italic" style={{ color: accent }}>
        {post}
      </em>
    </>
  );
}

const EMPTY_DOC: Doc = {
  settings: { name: "", word: "", mantra: "", quarterFocus: "", lang: "en" },
  priorities: [],
  todos: [],
  habits: [],
  habitLogs: [],
  goals: [],
  goalSteps: [],
  events: [],
  money: [],
  health: [],
  content: [],
  vision: [],
  wins: [],
  reviews: [],
};

const SECTIONS: {
  id: Section;
  labelKey: keyof Strings;
  taglineKey: keyof Strings;
  icon: ReactNode;
}[] = [
  { id: "today", labelKey: "secToday", taglineKey: "tagToday", icon: <Sun size={20} /> },
  { id: "goals", labelKey: "secGoals", taglineKey: "tagGoals", icon: <Target size={20} /> },
  { id: "calendar", labelKey: "secCalendar", taglineKey: "tagCalendar", icon: <CalendarDays size={20} /> },
  { id: "money", labelKey: "secMoney", taglineKey: "tagMoney", icon: <Wallet size={20} /> },
  { id: "health", labelKey: "secHealth", taglineKey: "tagHealth", icon: <HeartPulse size={20} /> },
  { id: "content", labelKey: "secContent", taglineKey: "tagContent", icon: <PenLine size={20} /> },
  { id: "vision", labelKey: "secVision", taglineKey: "tagVision", icon: <Eye size={20} /> },
  { id: "review", labelKey: "secReview", taglineKey: "tagReview", icon: <Trophy size={20} /> },
];

const PALETTE = [
  { name: "coral", hex: "#ff6b4a", tint: "#ffe3da" },
  { name: "amber", hex: "#f2a93b", tint: "#fdeed3" },
  { name: "sage", hex: "#5f8d6e", tint: "#e0ecdf" },
  { name: "sky", hex: "#4a90c2", tint: "#ddebf5" },
  { name: "lavender", hex: "#8b7fc7", tint: "#e7e2f6" },
  { name: "rose", hex: "#e05d7a", tint: "#fbe0e7" },
];

function paletteFor(name: string) {
  return PALETTE.find((p) => p.name === name) ?? PALETTE[0]!;
}

function uid(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

/* ---------- Dates (Asia/Riyadh) ---------- */

function riyadhNow(): { date: string; hour: number } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Riyadh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    hour: Number(get("hour")) % 24,
  };
}

function parseDay(date: string): Date {
  const [y = 2027, m = 1, d = 1] = date.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function toDay(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function addDays(date: string, n: number): string {
  const d = parseDay(date);
  d.setDate(d.getDate() + n);
  return toDay(d);
}

function diffDays(a: string, b: string): number {
  return Math.round((parseDay(a).getTime() - parseDay(b).getTime()) / 86400000);
}

function localeFor(lang: Lang): string {
  // Gregorian calendar + Latin digits in both languages.
  return lang === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB";
}

function fmtDay(lang: Lang, date: string): string {
  return parseDay(date).toLocaleDateString(localeFor(lang), {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

function fmtDayLong(lang: Lang, date: string): string {
  return parseDay(date).toLocaleDateString(localeFor(lang), {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function monthName(lang: Lang, monthIndex: number): string {
  return new Date(2027, monthIndex, 1).toLocaleDateString(localeFor(lang), {
    month: "long",
  });
}

function monthShort(lang: Lang, monthIndex: number): string {
  return new Date(2027, monthIndex, 1).toLocaleDateString(localeFor(lang), {
    month: "short",
  });
}

/* Monday-first weekday header (index 0 = Monday; 2027-01-04 is a Monday). */
function weekdayShort(lang: Lang, mondayIndex: number): string {
  return new Date(2027, 0, 4 + mondayIndex).toLocaleDateString(localeFor(lang), {
    weekday: "short",
  });
}

function weekdayNarrow(lang: Lang, date: string): string {
  return parseDay(date).toLocaleDateString(localeFor(lang), { weekday: "narrow" });
}

/* ---------- Derived stats ---------- */

function computeStats(doc: Doc, today: string) {
  const points =
    doc.priorities.filter((p) => p.done).length * 10 +
    doc.todos.filter((t) => t.done).length * 5 +
    doc.habitLogs.length * 5 +
    doc.goalSteps.filter((s) => s.done).length * 15 +
    doc.wins.length * 20 +
    doc.goals.filter((g) => g.reached).length * 100;
  const level = Math.floor(Math.sqrt(points / 100)) + 1;
  const levelFloor = (level - 1) * (level - 1) * 100;
  const levelCeil = level * level * 100;
  const levelProgress =
    levelCeil > levelFloor ? (points - levelFloor) / (levelCeil - levelFloor) : 0;

  const active = new Set<string>();
  for (const log of doc.habitLogs) active.add(log.date);
  for (const t of doc.todos) if (t.done && t.doneDate) active.add(t.doneDate);
  for (const p of doc.priorities) if (p.done) active.add(p.date);
  for (const w of doc.wins) active.add(w.date);

  let streak = 0;
  let cursor = active.has(today) ? today : addDays(today, -1);
  while (active.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return { points, level, levelProgress, streak };
}

function habitStreak(doc: Doc, habitId: string, today: string): number {
  const days = new Set(
    doc.habitLogs.filter((l) => l.habitId === habitId).map((l) => l.date),
  );
  let streak = 0;
  let cursor = days.has(today) ? today : addDays(today, -1);
  while (days.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

function eventOccursOn(event: PlannerEvent, date: string): boolean {
  if (date < event.date) return false;
  if (event.repeat === "none") return date === event.date;
  if (event.repeat === "weekly") return diffDays(date, event.date) % 7 === 0;
  return parseDay(date).getDate() === parseDay(event.date).getDate();
}

function moneyFmt(lang: Lang, amount: number): string {
  const value = amount.toLocaleString("en-US", { maximumFractionDigits: 2 });
  return lang === "ar" ? `${value} ر.س` : `${value} SAR`;
}

/* ---------- Small building blocks ---------- */

function CheckButton({
  done,
  color,
  label,
  onToggle,
  size = 30,
}: {
  done: boolean;
  color?: string;
  label: string;
  onToggle: () => void;
  size?: number;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={done}
      onClick={onToggle}
      className="shrink-0 rounded-full border-[1.5px] flex items-center justify-center transition-all active:scale-90"
      style={{
        width: size,
        height: size,
        minHeight: size,
        borderColor: "var(--ink)",
        background: done ? (color ?? "var(--sage)") : "#fff",
        color: "#fff",
        boxShadow: done ? "none" : "2px 2px 0 0 rgba(29,42,61,.85)",
      }}
    >
      {done && <Check size={size * 0.6} strokeWidth={3.5} className="pop" />}
    </button>
  );
}

function SectionHeader({
  kicker,
  title,
  accent,
  children,
}: {
  kicker: string;
  title: string;
  accent?: string;
  children?: ReactNode;
}) {
  return (
    <div className="rise mb-5">
      <p className="kicker" style={{ color: accent ?? "var(--coral)" }}>
        {kicker}
      </p>
      <h2 className="font-display text-4xl leading-tight font-semibold mt-1">
        {title}
      </h2>
      {children}
    </div>
  );
}

function EmptyState({
  icon,
  title,
  body,
}: {
  icon: ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div className="dot-grid rounded-[var(--radius)] border-[1.5px] border-dashed border-[var(--border)] px-5 py-8 text-center">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--surface-2)] text-[var(--dim)] -rotate-3">
        {icon}
      </div>
      <p className="font-display text-xl font-semibold">{title}</p>
      <p className="mx-auto mt-1 max-w-[280px] text-sm text-[var(--dim)]">{body}</p>
    </div>
  );
}

function DeleteButton({ label, onDelete }: { label: string; onDelete: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onDelete}
      className="shrink-0 rounded-full p-2 text-[var(--dim)] transition-colors hover:text-[#c0392b] active:scale-90"
      style={{ minHeight: 36, minWidth: 36 }}
    >
      <Trash2 size={17} />
    </button>
  );
}

function ProgressRing({
  fraction,
  size = 92,
  stroke = 9,
  color = "var(--coral)",
  children,
}: {
  fraction: number;
  size?: number;
  stroke?: number;
  color?: string;
  children?: ReactNode;
}) {
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(1, fraction));
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="rgba(255,253,248,.75)"
          stroke="rgba(29,42,61,.14)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - clamped)}
          style={{ transition: "stroke-dashoffset .6s cubic-bezier(.22,1,.36,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {children}
      </div>
    </div>
  );
}

/* Animated shader-mesh hero background (canvas blobs + contour rings). */
function ShaderMesh() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const blobs = [
      { color: "255,150,110", r: 0.55, sx: 0.18, sy: 0.25, ax: 0.16, ay: 0.12, sp: 0.00016, ph: 0 },
      { color: "178,160,235", r: 0.5, sx: 0.85, sy: 0.15, ax: 0.14, ay: 0.16, sp: 0.00012, ph: 2.1 },
      { color: "150,210,175", r: 0.48, sx: 0.7, sy: 0.9, ax: 0.18, ay: 0.1, sp: 0.00014, ph: 4.2 },
      { color: "255,205,120", r: 0.42, sx: 0.25, sy: 0.95, ax: 0.12, ay: 0.14, sp: 0.0001, ph: 1.3 },
      { color: "245,160,190", r: 0.36, sx: 0.5, sy: 0.5, ax: 0.2, ay: 0.18, sp: 0.00009, ph: 5.4 },
    ];

    const draw = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "#fdf3e3";
      ctx.fillRect(0, 0, width, height);
      for (const blob of blobs) {
        const x = (blob.sx + Math.sin(t * blob.sp + blob.ph) * blob.ax) * width;
        const y = (blob.sy + Math.cos(t * blob.sp * 1.3 + blob.ph) * blob.ay) * height;
        const radius = blob.r * Math.max(width, height);
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, `rgba(${blob.color},0.75)`);
        gradient.addColorStop(1, `rgba(${blob.color},0)`);
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
      }
    };

    if (reduced) {
      draw(4000);
    } else {
      const loop = (t: number) => {
        draw(t);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      <canvas ref={canvasRef} className="h-full w-full" />
      <svg
        className="spin-slow absolute -right-24 -top-24 h-72 w-72 opacity-25"
        viewBox="0 0 200 200"
        fill="none"
      >
        {[92, 74, 56, 38, 20].map((r) => (
          <circle
            key={r}
            cx="100"
            cy="100"
            r={r}
            stroke="#1d2a3d"
            strokeWidth="1"
            strokeDasharray={r % 2 === 0 ? "3 5" : undefined}
          />
        ))}
      </svg>
      <svg
        className="absolute -left-16 -bottom-20 h-56 w-56 opacity-15"
        viewBox="0 0 200 200"
        fill="none"
      >
        {[92, 70, 48, 26].map((r) => (
          <circle key={r} cx="100" cy="100" r={r} stroke="#1d2a3d" strokeWidth="1" />
        ))}
      </svg>
    </div>
  );
}

/* ---------- Today ---------- */

function TodaySection({
  doc,
  update,
  today,
  hour,
  go,
}: {
  doc: Doc;
  update: Update;
  today: string;
  hour: number;
  go: (section: Section) => void;
}) {
  const { lang, t } = useLang();
  const stats = computeStats(doc, today);
  const [todoText, setTodoText] = useState("");
  const [todoDate, setTodoDate] = useState(today);
  const [todoError, setTodoError] = useState("");
  const [habitName, setHabitName] = useState("");
  const [habitColor, setHabitColor] = useState("sage");
  const [habitError, setHabitError] = useState("");

  const greeting =
    hour < 5
      ? t.greetStillUp
      : hour < 12
        ? t.greetMorning
        : hour < 17
          ? t.greetAfternoon
          : hour < 21
            ? t.greetEvening
            : t.greetNight;

  const prioritiesToday = [0, 1, 2].map(
    (slot) => doc.priorities.find((p) => p.date === today && p.slot === slot) ?? null,
  );
  const todosToday = doc.todos.filter((t) => t.date <= today);
  const habitsDoneToday = doc.habits.filter((h) =>
    doc.habitLogs.some((l) => l.habitId === h.id && l.date === today),
  ).length;

  const totalItems =
    prioritiesToday.filter((p) => p && p.text.trim()).length +
    todosToday.length +
    doc.habits.length;
  const doneItems =
    prioritiesToday.filter((p) => p && p.done && p.text.trim()).length +
    todosToday.filter((t) => t.done).length +
    habitsDoneToday;
  const fraction = totalItems > 0 ? doneItems / totalItems : 0;

  /* Coming up: events + open to-dos due in the next 7 days (today included),
     so future reminders are visible before they are due. */
  type UpcomingItem =
    | { kind: "event"; event: PlannerEvent; date: string }
    | { kind: "todo"; todo: Todo; date: string };
  const upcoming: UpcomingItem[] = [];
  for (let i = 0; i < 7; i += 1) {
    const date = addDays(today, i);
    for (const event of doc.events) {
      if (eventOccursOn(event, date)) upcoming.push({ kind: "event", event, date });
    }
  }
  for (const todo of doc.todos) {
    if (!todo.done && todo.date >= today && todo.date <= addDays(today, 6)) {
      upcoming.push({ kind: "todo", todo, date: todo.date });
    }
  }
  upcoming.sort((a, b) => {
    const timeA = a.kind === "event" ? a.event.time : "";
    const timeB = b.kind === "event" ? b.event.time : "";
    return `${a.date} ${timeA}`.localeCompare(`${b.date} ${timeB}`);
  });
  const upcomingVisible = upcoming.slice(0, 6);

  const relativeDay = (date: string): string => {
    const diff = diffDays(date, today);
    if (diff === 0) return t.todayWord;
    if (diff === 1) return t.tomorrow;
    return fill(t.inDays, { n: diff });
  };

  /* Next-7-days strip: one cell per day with event / to-do / habit dots. */
  const weekStrip = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(today, i);
    return {
      date,
      hasEvent: doc.events.some((e) => eventOccursOn(e, date)),
      hasTodo: doc.todos.some((todo) => !todo.done && todo.date === date),
      habitDone: doc.habitLogs.some((l) => l.date === date),
    };
  });

  const sortedTodos = [...doc.todos].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    return a.date.localeCompare(b.date);
  });
  const visibleTodos = [
    ...sortedTodos.filter((t) => !t.done),
    ...sortedTodos.filter((t) => t.done).slice(0, 5),
  ];

  const setPriorityText = (slot: number, text: string) => {
    update((d) => {
      const existing = d.priorities.find((p) => p.date === today && p.slot === slot);
      if (existing) {
        return {
          ...d,
          priorities: d.priorities.map((p) =>
            p.id === existing.id ? { ...p, text } : p,
          ),
        };
      }
      const created: Priority = { id: uid(), date: today, slot, text, done: false };
      return { ...d, priorities: [...d.priorities, created] };
    });
  };

  const togglePriority = (priority: Priority) => {
    update((d) => ({
      ...d,
      priorities: d.priorities.map((p) =>
        p.id === priority.id ? { ...p, done: !p.done } : p,
      ),
    }));
  };

  const addTodo = (event: FormEvent) => {
    event.preventDefault();
    if (!todoText.trim()) {
      setTodoError(t.todoError);
      return;
    }
    setTodoError("");
    const created: Todo = {
      id: uid(),
      text: todoText.trim(),
      date: todoDate || today,
      done: false,
      doneDate: null,
    };
    update((d) => ({ ...d, todos: [...d.todos, created] }));
    setTodoText("");
    setTodoDate(today);
  };

  const toggleTodo = (todo: Todo) => {
    update((d) => ({
      ...d,
      todos: d.todos.map((t) =>
        t.id === todo.id
          ? { ...t, done: !t.done, doneDate: !t.done ? today : null }
          : t,
      ),
    }));
  };

  const addHabit = (event: FormEvent) => {
    event.preventDefault();
    if (!habitName.trim()) {
      setHabitError(t.habitError);
      return;
    }
    setHabitError("");
    const created: Habit = {
      id: uid(),
      name: habitName.trim(),
      color: habitColor,
      createdDate: today,
    };
    update((d) => ({ ...d, habits: [...d.habits, created] }));
    setHabitName("");
  };

  const toggleHabit = (habit: Habit) => {
    update((d) => {
      const exists = d.habitLogs.some((l) => l.habitId === habit.id && l.date === today);
      return {
        ...d,
        habitLogs: exists
          ? d.habitLogs.filter((l) => !(l.habitId === habit.id && l.date === today))
          : [...d.habitLogs, { habitId: habit.id, date: today }],
      };
    });
  };

  const dayOfYear = diffDays(today, `${today.slice(0, 4)}-01-01`) + 1;
  const yearDays = diffDays(`${Number(today.slice(0, 4)) + 1}-01-01`, `${today.slice(0, 4)}-01-01`);

  return (
    <div>
      {/* Hero */}
      <section className="paper rise relative overflow-hidden">
        <ShaderMesh />
        <div className="relative px-5 pb-5 pt-6 sm:px-7 sm:pt-8">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="kicker text-[var(--ink)]/60">
                {fmtDayLong(lang, today)} · {t.riyadh}
              </p>
              <h1 className="font-display mt-2 text-[42px] font-semibold leading-[1.02] sm:text-6xl">
                {greeting}
                {doc.settings.name.trim() ? (
                  <>
                    {lang === "ar" ? "، " : ", "}
                    <em className="italic text-[var(--coral)]">{doc.settings.name.trim()}</em>
                  </>
                ) : (
                  <em className="italic text-[var(--coral)]">.</em>
                )}
              </h1>
              <p className="mt-2 max-w-[300px] text-[15px] font-medium text-[var(--ink)]/70">
                {totalItems === 0
                  ? t.heroBlank
                  : doneItems === totalItems
                    ? t.heroAllDone
                    : fill(t.heroProgress, { done: doneItems, total: totalItems })}
              </p>
              {doc.settings.word.trim() && (
                <p className="chip mt-3 border-[var(--ink)]/30">
                  <Sparkles size={13} className="text-[var(--amber)]" />
                  {t.wordOf2027}: <strong>{doc.settings.word.trim()}</strong>
                </p>
              )}
            </div>
            <ProgressRing fraction={fraction}>
              <span className="font-display text-2xl font-bold leading-none">
                {Math.round(fraction * 100)}%
              </span>
              <span className="mt-0.5 text-[10px] font-black uppercase tracking-widest text-[var(--dim)]">
                {t.ringToday}
              </span>
            </ProgressRing>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="chip border-[var(--ink)]/25">
              <Flame size={14} className="text-[var(--coral)]" />
              {fill(t.streakDays, { n: stats.streak })}
            </span>
            <span className="chip border-[var(--ink)]/25">
              <Zap size={14} className="text-[var(--amber)]" />
              {fill(t.pts, { n: stats.points })}
            </span>
            <span className="chip border-[var(--ink)]/25">
              <Crown size={14} className="text-[var(--lavender)]" />
              {fill(t.level, { n: stats.level })}
            </span>
            <span className="chip border-[var(--ink)]/25">
              {fill(t.dayOfYear, { d: dayOfYear, total: yearDays })}
            </span>
          </div>

          <div className="mt-4">
            <div className="flex justify-between text-[11px] font-black uppercase tracking-widest text-[var(--ink)]/55">
              <span>{fill(t.level, { n: stats.level })}</span>
              <span>{fill(t.level, { n: stats.level + 1 })}</span>
            </div>
            <div className="mt-1 h-2.5 overflow-hidden rounded-full border border-[var(--ink)]/25 bg-white/70">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[var(--amber)] to-[var(--coral)] transition-all duration-700"
                style={{ width: `${Math.round(stats.levelProgress * 100)}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          {/* Top 3 */}
          <section className="paper-soft rise rise-1 p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-2xl font-semibold">
                <Pair value={t.topThree} accent="var(--coral)" />
              </h3>
              <span className="chip">{t.ptsEach}</span>
            </div>
            <div className="space-y-3">
              {prioritiesToday.map((priority, slot) => (
                <div key={slot} className="flex items-center gap-3">
                  <span
                    className="font-display flex h-9 w-9 shrink-0 -rotate-3 items-center justify-center rounded-xl border-[1.5px] border-[var(--ink)] text-lg font-bold"
                    style={{ background: paletteFor(PALETTE[slot]!.name).tint }}
                  >
                    {slot + 1}
                  </span>
                  <input
                    className="field flex-1"
                    aria-label={fill(t.priorityAria, { n: slot + 1 })}
                    placeholder={
                      slot === 0 ? t.priorityPh1 : slot === 1 ? t.priorityPh2 : t.priorityPh3
                    }
                    maxLength={200}
                    value={priority?.text ?? ""}
                    onChange={(e) => setPriorityText(slot, e.target.value)}
                    style={{
                      textDecoration: priority?.done ? "line-through" : "none",
                      opacity: priority?.done ? 0.55 : 1,
                    }}
                  />
                  <CheckButton
                    done={Boolean(priority?.done)}
                    color={paletteFor(PALETTE[slot]!.name).hex}
                    label={fill(priority?.done ? t.markPriorityUndone : t.markPriorityDone, {
                      n: slot + 1,
                    })}
                    onToggle={() => priority && priority.text.trim() && togglePriority(priority)}
                  />
                </div>
              ))}
            </div>
          </section>

          {/* To-dos */}
          <section className="paper-soft rise rise-2 p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-2xl font-semibold">
                <Pair value={t.todosHeading} accent="var(--sky)" />
              </h3>
              <span className="chip">
                {fill(t.openCount, { n: doc.todos.filter((todo) => !todo.done).length })}
              </span>
            </div>
            <form onSubmit={addTodo} className="mb-2 flex gap-2">
              <input
                className="field flex-1"
                aria-label={t.newTodoAria}
                placeholder={t.addTodoPh}
                maxLength={200}
                value={todoText}
                onChange={(e) => setTodoText(e.target.value)}
              />
              <input
                className="field w-[132px] shrink-0"
                aria-label={t.todoDateAria}
                type="date"
                value={todoDate}
                onChange={(e) => setTodoDate(e.target.value)}
              />
              <button type="submit" className="cta px-4" aria-label={t.addTodoAria}>
                <Plus size={18} strokeWidth={3} />
              </button>
            </form>
            {todoError && <p className="mb-2 text-sm font-semibold text-[#c0392b]">{todoError}</p>}
            {visibleTodos.length === 0 ? (
              <EmptyState
                icon={<NotebookPen size={22} />}
                title={t.todosEmptyTitle}
                body={t.todosEmptyBody}
              />
            ) : (
              <ul className="divide-y divide-[var(--border)]">
                {visibleTodos.map((todo) => {
                  const overdue = !todo.done && todo.date < today;
                  return (
                    <li key={todo.id} className="flex items-center gap-3 py-2.5">
                      <CheckButton
                        done={todo.done}
                        color="var(--sky)"
                        size={27}
                        label={fill(todo.done ? t.markUndone : t.markDone, { text: todo.text })}
                        onToggle={() => toggleTodo(todo)}
                      />
                      <div className="min-w-0 flex-1">
                        <p
                          className="truncate text-[15px] font-semibold"
                          style={{
                            textDecoration: todo.done ? "line-through" : "none",
                            opacity: todo.done ? 0.5 : 1,
                          }}
                        >
                          {todo.text}
                        </p>
                        <p
                          className="text-xs font-bold"
                          style={{ color: overdue ? "#c0392b" : "var(--dim)" }}
                        >
                          {overdue
                            ? fill(t.overdue, { date: fmtDay(lang, todo.date) })
                            : todo.date === today
                              ? t.todayWord
                              : fmtDay(lang, todo.date)}
                        </p>
                      </div>
                      <DeleteButton
                        label={fill(t.deleteTodoAria, { text: todo.text })}
                        onDelete={() =>
                          update((d) => ({ ...d, todos: d.todos.filter((t) => t.id !== todo.id) }))
                        }
                      />
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        <div className="space-y-6">
          {/* Habits */}
          <section className="paper-soft rise rise-2 p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-2xl font-semibold">
                <Pair value={t.habitsHeading} accent="var(--sage)" />
              </h3>
              <span className="chip">
                {fill(t.habitsToday, { done: habitsDoneToday, total: doc.habits.length })}
              </span>
            </div>
            {doc.habits.length === 0 ? (
              <EmptyState
                icon={<Flame size={22} />}
                title={t.habitsEmptyTitle}
                body={t.habitsEmptyBody}
              />
            ) : (
              <ul className="space-y-3">
                {doc.habits.map((habit) => {
                  const palette = paletteFor(habit.color);
                  const doneToday = doc.habitLogs.some(
                    (l) => l.habitId === habit.id && l.date === today,
                  );
                  const streak = habitStreak(doc, habit.id, today);
                  const last7 = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
                  return (
                    <li
                      key={habit.id}
                      className="rounded-2xl border border-[var(--border)] p-3"
                      style={{ background: doneToday ? palette.tint : "#fff" }}
                    >
                      <div className="flex items-center gap-3">
                        <CheckButton
                          done={doneToday}
                          color={palette.hex}
                          label={fill(doneToday ? t.markHabitUndone : t.markHabitDone, {
                            text: habit.name,
                          })}
                          onToggle={() => toggleHabit(habit)}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[15px] font-bold">{habit.name}</p>
                          <p className="flex items-center gap-1 text-xs font-bold text-[var(--dim)]">
                            <Flame size={12} style={{ color: palette.hex }} />
                            {fill(t.streakDays, { n: streak })}
                          </p>
                        </div>
                        <div className="flex gap-1" aria-hidden="true">
                          {last7.map((date) => {
                            const hit = doc.habitLogs.some(
                              (l) => l.habitId === habit.id && l.date === date,
                            );
                            return (
                              <span
                                key={date}
                                className="h-2.5 w-2.5 rounded-full border"
                                style={{
                                  background: hit ? palette.hex : "transparent",
                                  borderColor: hit ? palette.hex : "var(--border)",
                                }}
                              />
                            );
                          })}
                        </div>
                        <DeleteButton
                          label={fill(t.deleteHabitAria, { text: habit.name })}
                          onDelete={() =>
                            update((d) => ({
                              ...d,
                              habits: d.habits.filter((h) => h.id !== habit.id),
                              habitLogs: d.habitLogs.filter((l) => l.habitId !== habit.id),
                            }))
                          }
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
            <form onSubmit={addHabit} className="mt-4">
              <div className="flex gap-2">
                <input
                  className="field flex-1"
                  aria-label={t.newHabitAria}
                  placeholder={t.newHabitPh}
                  maxLength={200}
                  value={habitName}
                  onChange={(e) => setHabitName(e.target.value)}
                />
                <button type="submit" className="cta px-4" style={{ background: "var(--sage)" }}>
                  {t.add} <ArrowRight size={16} strokeWidth={3} className="rtl:-scale-x-100" />
                </button>
              </div>
              {habitError && (
                <p className="mt-2 text-sm font-semibold text-[#c0392b]">{habitError}</p>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="text-xs font-black uppercase tracking-widest text-[var(--dim)]">
                  {t.colour}
                </span>
                {PALETTE.map((palette) => (
                  <button
                    key={palette.name}
                    type="button"
                    aria-label={fill(t.habitColourAria, { name: categoryLabel(lang, palette.name) })}
                    aria-pressed={habitColor === palette.name}
                    onClick={() => setHabitColor(palette.name)}
                    className="h-8 w-8 rounded-full border-2 transition-transform active:scale-90"
                    style={{
                      background: palette.hex,
                      borderColor: habitColor === palette.name ? "var(--ink)" : "transparent",
                      minHeight: 32,
                    }}
                  />
                ))}
              </div>
            </form>
          </section>

          {/* Coming up: next 7 days at a glance + what's due */}
          <section className="paper-soft rise rise-3 p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-2xl font-semibold">
                <Pair value={t.comingUp} accent="var(--lavender)" />
              </h3>
              <button
                type="button"
                onClick={() => go("calendar")}
                className="chip border-[var(--ink)]/25 font-black"
                aria-label={t.openCalendar}
              >
                {t.secCalendar} <ArrowUpRight size={13} className="rtl:-scale-x-100" />
              </button>
            </div>

            <p className="kicker mb-2 text-[var(--dim)]">{t.next7Days}</p>
            <div className="mb-4 grid grid-cols-7 gap-1.5">
              {weekStrip.map((day) => {
                const isToday = day.date === today;
                return (
                  <button
                    key={day.date}
                    type="button"
                    aria-label={fmtDayLong(lang, day.date)}
                    onClick={() => go("calendar")}
                    className="flex flex-col items-center gap-1 rounded-2xl border-[1.5px] py-2 transition-all active:scale-95"
                    style={{
                      borderColor: isToday ? "var(--ink)" : "var(--border)",
                      background: isToday ? "#fdeed3" : "#fff",
                      boxShadow: isToday ? "3px 3px 0 0 rgba(29,42,61,.85)" : "none",
                      minHeight: 62,
                    }}
                  >
                    <span
                      className="text-[11px] font-black uppercase"
                      style={{ color: isToday ? "var(--coral)" : "var(--dim)" }}
                    >
                      {weekdayNarrow(lang, day.date)}
                    </span>
                    <span className="font-display text-lg font-bold leading-none">
                      {parseDay(day.date).getDate()}
                    </span>
                    <span className="flex h-1.5 gap-1" aria-hidden="true">
                      {day.hasEvent && (
                        <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--coral)" }} />
                      )}
                      {day.hasTodo && (
                        <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--amber)" }} />
                      )}
                      {day.habitDone && (
                        <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--sage)" }} />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            {upcomingVisible.length === 0 ? (
              <EmptyState
                icon={<CalendarPlus size={22} />}
                title={t.comingEmptyTitle}
                body={t.comingEmptyBody}
              />
            ) : (
              <ul className="space-y-2.5">
                {upcomingVisible.map((item) => {
                  const isEvent = item.kind === "event";
                  const title = isEvent ? item.event.title : item.todo.text;
                  const detail = isEvent
                    ? [
                        relativeDay(item.date),
                        item.event.time || null,
                        item.event.repeat === "weekly"
                          ? t.repeatWeekly
                          : item.event.repeat === "monthly"
                            ? t.repeatMonthly
                            : null,
                      ]
                        .filter(Boolean)
                        .join(" · ")
                    : `${relativeDay(item.date)} · ${fmtDay(lang, item.date)}`;
                  return (
                    <li
                      key={`${item.kind}-${isEvent ? item.event.id : item.todo.id}-${item.date}`}
                      className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-white px-3.5 py-3"
                    >
                      <span className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-[var(--surface-2)] leading-none">
                        <span className="font-display text-lg font-bold">
                          {parseDay(item.date).getDate()}
                        </span>
                        <span className="text-[9px] font-black uppercase tracking-widest text-[var(--dim)]">
                          {monthShort(lang, parseDay(item.date).getMonth())}
                        </span>
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[15px] font-bold">{title}</p>
                        <p className="text-xs font-bold text-[var(--dim)]">{detail}</p>
                      </div>
                      <span
                        className="chip shrink-0"
                        style={{
                          background: isEvent ? "#ffe3da" : "#fdeed3",
                          borderColor: "transparent",
                          color: isEvent ? "var(--coral)" : "#9a6a14",
                        }}
                      >
                        {isEvent ? t.eventWord : t.todoWord}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
            {doc.settings.quarterFocus.trim() && (
              <div className="mt-4 rounded-2xl bg-[var(--ink)] px-4 py-3.5 text-[#fdf6ea]">
                <p className="kicker text-[var(--amber)]">{t.quarterFocus}</p>
                <p className="font-display mt-1 text-lg italic leading-snug">
                  {doc.settings.quarterFocus.trim()}
                </p>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

/* ---------- Goals ---------- */

const GOAL_CATEGORIES = [
  { name: "Health", color: "sage" },
  { name: "Money", color: "amber" },
  { name: "Work", color: "sky" },
  { name: "Learning", color: "lavender" },
  { name: "Family", color: "rose" },
  { name: "Personal", color: "coral" },
];

function categoryColor(category: string): string {
  return GOAL_CATEGORIES.find((c) => c.name === category)?.color ?? "coral";
}

function GoalsSection({
  doc,
  update,
  today,
}: {
  doc: Doc;
  update: Update;
  today: string;
}) {
  const { lang, t } = useLang();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Personal");
  const [why, setWhy] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [error, setError] = useState("");
  const [stepText, setStepText] = useState<Record<string, string>>({});
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const addGoal = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim()) {
      setError(t.goalError);
      return;
    }
    setError("");
    const created: Goal = {
      id: uid(),
      title: title.trim(),
      category,
      why: why.trim(),
      targetDate: targetDate || null,
      reached: false,
      createdDate: today,
    };
    update((d) => ({ ...d, goals: [created, ...d.goals] }));
    setTitle("");
    setWhy("");
    setTargetDate("");
  };

  const addStep = (goal: Goal) => {
    const text = (stepText[goal.id] ?? "").trim();
    if (!text) return;
    update((d) => ({
      ...d,
      goalSteps: [...d.goalSteps, { id: uid(), goalId: goal.id, title: text, done: false }],
    }));
    setStepText((s) => ({ ...s, [goal.id]: "" }));
  };

  return (
    <div>
      <SectionHeader kicker={t.goalsKicker} title={t.secGoals} accent="var(--amber)">
        <p className="mt-1 text-[15px] font-medium text-[var(--dim)]">{t.goalsIntro}</p>
      </SectionHeader>

      <section className="paper rise rise-1 mb-6 p-5" style={{ background: "#fff8ec" }}>
        <label className="kicker text-[var(--amber)]" htmlFor="quarter-focus">
          {t.quarterFocusLabel}
        </label>
        <input
          id="quarter-focus"
          className="field mt-2 font-display text-lg italic"
          placeholder={t.quarterFocusPh}
          maxLength={200}
          value={doc.settings.quarterFocus}
          onChange={(e) =>
            update((d) => ({ ...d, settings: { ...d.settings, quarterFocus: e.target.value } }))
          }
        />
      </section>

      <form onSubmit={addGoal} className="paper-soft rise rise-2 mb-6 p-5">
        <h3 className="font-display mb-4 text-2xl font-semibold">
          <Pair value={t.newGoal} accent="var(--amber)" />
        </h3>
        <div className="space-y-3">
          <input
            className="field"
            aria-label={t.goalTitleAria}
            placeholder={t.goalTitlePh}
            maxLength={200}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <input
            className="field"
            aria-label={t.goalWhyAria}
            placeholder={t.goalWhyPh}
            maxLength={1000}
            value={why}
            onChange={(e) => setWhy(e.target.value)}
          />
          <div className="flex flex-wrap gap-2">
            {GOAL_CATEGORIES.map((cat) => {
              const palette = paletteFor(cat.color);
              const active = category === cat.name;
              return (
                <button
                  key={cat.name}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(cat.name)}
                  className="rounded-full border-[1.5px] px-3.5 py-1.5 text-sm font-bold transition-all active:scale-95"
                  style={{
                    borderColor: active ? "var(--ink)" : "var(--border)",
                    background: active ? palette.tint : "#fff",
                    boxShadow: active ? "3px 3px 0 0 rgba(29,42,61,.85)" : "none",
                  }}
                >
                  {categoryLabel(lang, cat.name)}
                </button>
              );
            })}
          </div>
          <div className="flex gap-2">
            <label className="flex flex-1 items-center gap-2 text-sm font-bold text-[var(--dim)]">
              {t.target}
              <input
                className="field flex-1"
                aria-label={t.goalTargetAria}
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
              />
            </label>
            <button type="submit" className="cta px-5" style={{ background: "var(--amber)", color: "var(--ink)" }}>
              {t.addGoal} <ArrowRight size={16} strokeWidth={3} className="rtl:-scale-x-100" />
            </button>
          </div>
          {error && <p className="text-sm font-semibold text-[#c0392b]">{error}</p>}
        </div>
      </form>

      {doc.goals.length === 0 ? (
        <EmptyState
          icon={<Flag size={22} />}
          title={t.goalsEmptyTitle}
          body={t.goalsEmptyBody}
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {doc.goals.map((goal, index) => {
            const palette = paletteFor(categoryColor(goal.category));
            const steps = doc.goalSteps.filter((s) => s.goalId === goal.id);
            const doneSteps = steps.filter((s) => s.done).length;
            const fraction = goal.reached
              ? 1
              : steps.length > 0
                ? doneSteps / steps.length
                : 0;
            const daysLeft = goal.targetDate ? diffDays(goal.targetDate, today) : null;
            return (
              <article
                key={goal.id}
                className="paper-soft rise p-5"
                style={{ animationDelay: `${Math.min(index, 4) * 0.06}s` }}
              >
                <div className="flex items-start gap-3">
                  <ProgressRing fraction={fraction} size={64} stroke={7} color={palette.hex}>
                    <span className="text-sm font-black">{Math.round(fraction * 100)}%</span>
                  </ProgressRing>
                  <div className="min-w-0 flex-1">
                    <span
                      className="chip"
                      style={{ background: palette.tint, borderColor: "transparent" }}
                    >
                      {categoryLabel(lang, goal.category)}
                    </span>
                    <h3
                      className="font-display mt-1.5 text-[22px] font-semibold leading-tight"
                      style={{
                        textDecoration: goal.reached ? "line-through" : "none",
                        opacity: goal.reached ? 0.6 : 1,
                      }}
                    >
                      {goal.title}
                    </h3>
                    {goal.why && (
                      <p className="mt-1 text-sm font-medium italic text-[var(--dim)]">
                        “{goal.why}”
                      </p>
                    )}
                    <p className="mt-1.5 text-xs font-black uppercase tracking-widest text-[var(--dim)]">
                      {goal.reached
                        ? t.reachedLine
                        : goal.targetDate
                          ? `${fill(t.targetLine, { date: fmtDay(lang, goal.targetDate) })}${
                              daysLeft !== null
                                ? daysLeft >= 0
                                  ? ` · ${fill(t.daysLeft, { n: daysLeft })}`
                                  : ` · ${fill(t.daysPast, { n: Math.abs(daysLeft) })}`
                                : ""
                            }`
                          : t.noTarget}
                      {steps.length > 0 &&
                        ` · ${fill(t.stepsCount, { done: doneSteps, total: steps.length })}`}
                    </p>
                  </div>
                </div>

                {steps.length > 0 && (
                  <ul className="mt-4 space-y-2">
                    {steps.map((step) => (
                      <li key={step.id} className="flex items-center gap-2.5">
                        <CheckButton
                          done={step.done}
                          color={palette.hex}
                          size={25}
                          label={fill(step.done ? t.markUndone : t.markDone, {
                            text: step.title,
                          })}
                          onToggle={() =>
                            update((d) => ({
                              ...d,
                              goalSteps: d.goalSteps.map((s) =>
                                s.id === step.id ? { ...s, done: !s.done } : s,
                              ),
                            }))
                          }
                        />
                        <span
                          className="min-w-0 flex-1 truncate text-[15px] font-semibold"
                          style={{
                            textDecoration: step.done ? "line-through" : "none",
                            opacity: step.done ? 0.5 : 1,
                          }}
                        >
                          {step.title}
                        </span>
                        <DeleteButton
                          label={fill(t.deleteStepAria, { text: step.title })}
                          onDelete={() =>
                            update((d) => ({
                              ...d,
                              goalSteps: d.goalSteps.filter((s) => s.id !== step.id),
                            }))
                          }
                        />
                      </li>
                    ))}
                  </ul>
                )}

                <form
                  className="mt-3 flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    addStep(goal);
                  }}
                >
                  <input
                    className="field flex-1"
                    aria-label={fill(t.newStepAria, { title: goal.title })}
                    placeholder={t.addStepPh}
                    maxLength={200}
                    value={stepText[goal.id] ?? ""}
                    onChange={(e) =>
                      setStepText((s) => ({ ...s, [goal.id]: e.target.value }))
                    }
                  />
                  <button
                    type="submit"
                    className="rounded-full border-[1.5px] border-[var(--ink)] px-4 font-black active:scale-95"
                    style={{ background: palette.tint }}
                    aria-label={fill(t.addStepAria, { title: goal.title })}
                  >
                    <Plus size={17} strokeWidth={3} />
                  </button>
                </form>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    className="cta flex-1 px-4 py-2 text-sm"
                    style={{
                      background: goal.reached ? "var(--surface-2)" : palette.hex,
                      color: goal.reached ? "var(--ink)" : "#fff",
                    }}
                    onClick={() =>
                      update((d) => ({
                        ...d,
                        goals: d.goals.map((g) =>
                          g.id === goal.id ? { ...g, reached: !g.reached } : g,
                        ),
                      }))
                    }
                  >
                    {goal.reached ? (
                      <>
                        <RotateCcw size={15} strokeWidth={3} /> {t.reopenGoal}
                      </>
                    ) : (
                      <>
                        <Trophy size={15} strokeWidth={3} /> {t.markReached}
                      </>
                    )}
                  </button>
                  {confirmDelete === goal.id ? (
                    <button
                      type="button"
                      className="rounded-full border-[1.5px] border-[#c0392b] bg-[#fdecea] px-4 py-2 text-sm font-black text-[#c0392b] active:scale-95"
                      onClick={() =>
                        update((d) => ({
                          ...d,
                          goals: d.goals.filter((g) => g.id !== goal.id),
                          goalSteps: d.goalSteps.filter((s) => s.goalId !== goal.id),
                        }))
                      }
                    >
                      {t.deleteConfirm}
                    </button>
                  ) : (
                    <DeleteButton
                      label={fill(t.deleteGoalAria, { text: goal.title })}
                      onDelete={() => setConfirmDelete(goal.id)}
                    />
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ---------- Calendar ---------- */

function CalendarSection({
  doc,
  update,
  today,
}: {
  doc: Doc;
  update: Update;
  today: string;
}) {
  const { lang, t } = useLang();
  const todayDate = parseDay(today);
  const [viewYear, setViewYear] = useState(todayDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(todayDate.getMonth());
  const [selected, setSelected] = useState(today);
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("");
  const [repeat, setRepeat] = useState<PlannerEvent["repeat"]>("none");
  const [error, setError] = useState("");

  const firstOfMonth = new Date(viewYear, viewMonth, 1);
  const startOffset = (firstOfMonth.getDay() + 6) % 7; // Monday = 0
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells: (string | null)[] = [
    ...Array.from({ length: startOffset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) =>
      toDay(new Date(viewYear, viewMonth, i + 1)),
    ),
  ];

  const moveMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const selectedEvents = doc.events
    .filter((e) => eventOccursOn(e, selected))
    .sort((a, b) => a.time.localeCompare(b.time));
  const selectedTodos = doc.todos.filter((t) => t.date === selected);

  const addEvent = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim()) {
      setError(t.eventError);
      return;
    }
    setError("");
    const created: PlannerEvent = {
      id: uid(),
      title: title.trim(),
      date: selected,
      time,
      repeat,
      note: "",
    };
    update((d) => ({ ...d, events: [...d.events, created] }));
    setTitle("");
    setTime("");
    setRepeat("none");
  };

  return (
    <div>
      <SectionHeader kicker={t.calKicker} title={t.secCalendar} accent="var(--lavender)">
        <p className="mt-1 text-[15px] font-medium text-[var(--dim)]">{t.calIntro}</p>
      </SectionHeader>

      <section className="paper rise rise-1 p-5">
        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            aria-label={t.prevMonth}
            onClick={() => moveMonth(-1)}
            className="flex h-10 w-10 items-center justify-center rounded-full border-[1.5px] border-[var(--ink)] bg-white active:scale-90"
            style={{ boxShadow: "3px 3px 0 0 rgba(29,42,61,.85)", minHeight: 40 }}
          >
            <ChevronLeft size={19} strokeWidth={3} className="rtl:-scale-x-100" />
          </button>
          <h3 className="font-display text-center text-3xl font-semibold">
            {monthName(lang, viewMonth)}{" "}
            <em className="italic text-[var(--lavender)]">{viewYear}</em>
          </h3>
          <button
            type="button"
            aria-label={t.nextMonth}
            onClick={() => moveMonth(1)}
            className="flex h-10 w-10 items-center justify-center rounded-full border-[1.5px] border-[var(--ink)] bg-white active:scale-90"
            style={{ boxShadow: "3px 3px 0 0 rgba(29,42,61,.85)", minHeight: 40 }}
          >
            <ChevronRight size={19} strokeWidth={3} className="rtl:-scale-x-100" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center">
          {[0, 1, 2, 3, 4, 5, 6].map((dayIndex) => (
            <span
              key={dayIndex}
              className="py-1 text-[11px] font-black uppercase tracking-widest text-[var(--dim)]"
            >
              {weekdayShort(lang, dayIndex)}
            </span>
          ))}
          {cells.map((date, index) => {
            if (!date) return <span key={`blank-${index}`} />;
            const isToday = date === today;
            const isSelected = date === selected;
            const hasEvent = doc.events.some((e) => eventOccursOn(e, date));
            const hasTodo = doc.todos.some((t) => t.date === date && !t.done);
            const hasWin = doc.wins.some((w) => w.date === date);
            return (
              <button
                key={date}
                type="button"
                aria-label={
                  isToday
                    ? fill(t.dayTodayAria, { date: fmtDayLong(lang, date) })
                    : fmtDayLong(lang, date)
                }
                aria-pressed={isSelected}
                onClick={() => setSelected(date)}
                className="relative flex aspect-square flex-col items-center justify-center rounded-2xl border-[1.5px] transition-all active:scale-95"
                style={{
                  borderColor: isSelected ? "var(--ink)" : "transparent",
                  background: isSelected
                    ? "var(--ink)"
                    : isToday
                      ? "#fdeed3"
                      : "transparent",
                  color: isSelected ? "#fdf6ea" : "var(--text)",
                  boxShadow: isSelected ? "3px 3px 0 0 rgba(139,127,199,.9)" : "none",
                  minHeight: 44,
                }}
              >
                <span
                  className="font-display text-[17px] leading-none"
                  style={{ fontWeight: isToday || isSelected ? 800 : 500 }}
                >
                  {parseDay(date).getDate()}
                </span>
                <span className="mt-1 flex h-1.5 gap-1">
                  {hasEvent && (
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--coral)" }} />
                  )}
                  {hasTodo && (
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--amber)" }} />
                  )}
                  {hasWin && (
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--sage)" }} />
                  )}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap gap-3 text-xs font-bold text-[var(--dim)]">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ background: "var(--coral)" }} /> {t.eventWord}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ background: "var(--amber)" }} /> {t.todoWord}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ background: "var(--sage)" }} /> {t.winWord}
          </span>
          <button
            type="button"
            className="ms-auto font-black text-[var(--lavender)] underline underline-offset-2"
            onClick={() => {
              setSelected(today);
              setViewYear(todayDate.getFullYear());
              setViewMonth(todayDate.getMonth());
            }}
          >
            {t.backToToday}
          </button>
        </div>
      </section>

      <section className="paper-soft rise rise-2 mt-6 p-5">
        <h3 className="font-display text-2xl font-semibold">
          {selected === today ? t.todayWord : fmtDay(lang, selected)}
          <span className="ms-2 align-middle text-sm font-sans font-bold text-[var(--dim)]">
            {fmtDayLong(lang, selected)}
          </span>
        </h3>

        {selectedEvents.length === 0 && selectedTodos.length === 0 ? (
          <p className="mt-3 text-[15px] font-medium text-[var(--dim)]">
            {t.nothingScheduled}
          </p>
        ) : (
          <ul className="mt-4 space-y-2.5">
            {selectedEvents.map((event) => (
              <li
                key={event.id}
                className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-white px-3.5 py-3"
              >
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                  style={{ background: "#ffe3da", color: "var(--coral)" }}
                >
                  <CalendarDays size={19} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-bold">{event.title}</p>
                  <p className="text-xs font-bold text-[var(--dim)]">
                    {event.time || t.allDay}
                    {event.repeat === "weekly"
                      ? ` · ${t.repeatsWeekly}`
                      : event.repeat === "monthly"
                        ? ` · ${t.repeatsMonthly}`
                        : ""}
                  </p>
                </div>
                <DeleteButton
                  label={fill(
                    event.repeat !== "none" ? t.deleteEventRepeatsAria : t.deleteEventAria,
                    { text: event.title },
                  )}
                  onDelete={() =>
                    update((d) => ({ ...d, events: d.events.filter((e) => e.id !== event.id) }))
                  }
                />
              </li>
            ))}
            {selectedTodos.map((todo) => (
              <li
                key={todo.id}
                className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-white px-3.5 py-3"
              >
                <CheckButton
                  done={todo.done}
                  color="var(--amber)"
                  size={27}
                  label={fill(todo.done ? t.markUndone : t.markDone, { text: todo.text })}
                  onToggle={() =>
                    update((d) => ({
                      ...d,
                      todos: d.todos.map((t) =>
                        t.id === todo.id
                          ? { ...t, done: !t.done, doneDate: !t.done ? today : null }
                          : t,
                      ),
                    }))
                  }
                />
                <p
                  className="min-w-0 flex-1 truncate text-[15px] font-bold"
                  style={{
                    textDecoration: todo.done ? "line-through" : "none",
                    opacity: todo.done ? 0.5 : 1,
                  }}
                >
                  {todo.text}
                </p>
                <span className="chip">{t.todoWord}</span>
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={addEvent} className="mt-5 border-t border-dashed border-[var(--border)] pt-4">
          <p className="kicker mb-3 text-[var(--lavender)]">
            {fill(t.addEventOn, { date: fmtDay(lang, selected) })}
          </p>
          <div className="space-y-2.5">
            <input
              className="field"
              aria-label={t.eventTitleAria}
              placeholder={t.eventTitlePh}
              maxLength={200}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <div className="flex gap-2">
              <input
                className="field w-[130px] shrink-0"
                aria-label={t.eventTimeAria}
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
              <select
                className="field flex-1"
                aria-label={t.eventRepeatAria}
                value={repeat}
                onChange={(e) => setRepeat(e.target.value as PlannerEvent["repeat"])}
              >
                <option value="none">{t.repeatNoneOpt}</option>
                <option value="weekly">{t.repeatWeeklyOpt}</option>
                <option value="monthly">{t.repeatMonthlyOpt}</option>
              </select>
              <button
                type="submit"
                className="cta px-5"
                style={{ background: "var(--lavender)" }}
              >
                {t.add} <ArrowRight size={16} strokeWidth={3} className="rtl:-scale-x-100" />
              </button>
            </div>
            {error && <p className="text-sm font-semibold text-[#c0392b]">{error}</p>}
          </div>
        </form>
      </section>
    </div>
  );
}

/* ---------- Money ---------- */

const MONEY_CATEGORIES = [
  "Food", "Transport", "Home", "Bills", "Shopping",
  "Health", "Fun", "Work", "Salary", "Other",
];

function MoneySection({
  doc,
  update,
  today,
}: {
  doc: Doc;
  update: Update;
  today: string;
}) {
  const { lang, t } = useLang();
  const [month, setMonth] = useState(today.slice(0, 7));
  const [kind, setKind] = useState<MoneyEntry["kind"]>("out");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(today);
  const [error, setError] = useState("");

  const monthEntries = doc.money
    .filter((m) => m.date.startsWith(month))
    .sort((a, b) => b.date.localeCompare(a.date));
  const monthIn = monthEntries.filter((m) => m.kind === "in").reduce((s, m) => s + m.amount, 0);
  const monthOut = monthEntries.filter((m) => m.kind === "out").reduce((s, m) => s + m.amount, 0);
  const balance = doc.money.reduce(
    (s, m) => s + (m.kind === "in" ? m.amount : -m.amount),
    0,
  );

  const outByCategory = MONEY_CATEGORIES.map((cat) => ({
    category: cat,
    total: monthEntries
      .filter((m) => m.kind === "out" && m.category === cat)
      .reduce((s, m) => s + m.amount, 0),
  }))
    .filter((c) => c.total > 0)
    .sort((a, b) => b.total - a.total);
  const maxCategory = outByCategory[0]?.total ?? 0;

  const moveMonth = (delta: number) => {
    const [y = 2027, m = 1] = month.split("-").map(Number);
    const next = new Date(y, m - 1 + delta, 1);
    setMonth(`${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}`);
  };
  const [monthYear = 2027, monthNum = 1] = month.split("-").map(Number);

  const addEntry = (event: FormEvent) => {
    event.preventDefault();
    const value = Number(amount);
    if (!amount || Number.isNaN(value) || value <= 0) {
      setError(t.moneyError);
      return;
    }
    setError("");
    const created: MoneyEntry = {
      id: uid(),
      kind,
      amount: Math.round(value * 100) / 100,
      category,
      note: note.trim(),
      date: date || today,
    };
    update((d) => ({ ...d, money: [created, ...d.money] }));
    setAmount("");
    setNote("");
    setDate(today);
    setMonth(created.date.slice(0, 7));
  };

  return (
    <div>
      <SectionHeader kicker={t.moneyKicker} title={t.secMoney} accent="var(--sage)">
        <p className="mt-1 text-[15px] font-medium text-[var(--dim)]">{t.moneyIntro}</p>
      </SectionHeader>

      <section className="paper rise rise-1 relative overflow-hidden p-5" style={{ background: "#eef5ee" }}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="kicker text-[var(--sage)]">{t.allTimeBalance}</p>
            <p
              className="font-display mt-1 text-5xl font-bold leading-none"
              style={{ color: balance < 0 ? "#c0392b" : "var(--ink)" }}
            >
              {moneyFmt(lang, balance)}
            </p>
          </div>
          <span
            className="flex h-14 w-14 -rotate-6 items-center justify-center rounded-2xl border-[1.5px] border-[var(--ink)] bg-white"
            style={{ boxShadow: "4px 4px 0 0 rgba(29,42,61,.85)" }}
          >
            <PiggyBank size={28} className="text-[var(--sage)]" />
          </span>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-[var(--border)] bg-white px-4 py-3">
            <p className="flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-[var(--sage)]">
              <TrendingUp size={14} /> {fill(t.inMonth, { month: monthName(lang, monthNum - 1) })}
            </p>
            <p className="font-display mt-1 text-2xl font-bold">{moneyFmt(lang, monthIn)}</p>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-white px-4 py-3">
            <p className="flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-[var(--coral)]">
              <TrendingDown size={14} /> {fill(t.outMonth, { month: monthName(lang, monthNum - 1) })}
            </p>
            <p className="font-display mt-1 text-2xl font-bold">{moneyFmt(lang, monthOut)}</p>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => moveMonth(-1)}
            className="chip border-[var(--ink)]/25 font-black"
            aria-label={t.prevMonth}
          >
            <ChevronLeft size={14} strokeWidth={3} className="rtl:-scale-x-100" /> {t.prev}
          </button>
          <p className="font-display text-lg font-semibold italic">
            {monthName(lang, monthNum - 1)} {monthYear}
          </p>
          <button
            type="button"
            onClick={() => moveMonth(1)}
            className="chip border-[var(--ink)]/25 font-black"
            aria-label={t.nextMonth}
          >
            {t.next} <ChevronRight size={14} strokeWidth={3} className="rtl:-scale-x-100" />
          </button>
        </div>
      </section>

      <form onSubmit={addEntry} className="paper-soft rise rise-2 mt-6 p-5">
        <h3 className="font-display mb-4 text-2xl font-semibold">
          <Pair value={t.logMoney} accent="var(--sage)" />
        </h3>
        <div className="mb-3 grid grid-cols-2 gap-2" role="group" aria-label={t.moneyDirectionAria}>
          <button
            type="button"
            aria-pressed={kind === "out"}
            onClick={() => setKind("out")}
            className="rounded-full border-[1.5px] py-2.5 font-black transition-all active:scale-95"
            style={{
              borderColor: kind === "out" ? "var(--ink)" : "var(--border)",
              background: kind === "out" ? "#ffe3da" : "#fff",
              boxShadow: kind === "out" ? "3px 3px 0 0 rgba(29,42,61,.85)" : "none",
            }}
          >
            {t.moneyOut}
          </button>
          <button
            type="button"
            aria-pressed={kind === "in"}
            onClick={() => setKind("in")}
            className="rounded-full border-[1.5px] py-2.5 font-black transition-all active:scale-95"
            style={{
              borderColor: kind === "in" ? "var(--ink)" : "var(--border)",
              background: kind === "in" ? "#e0ecdf" : "#fff",
              boxShadow: kind === "in" ? "3px 3px 0 0 rgba(29,42,61,.85)" : "none",
            }}
          >
            {t.moneyIn}
          </button>
        </div>
        <div className="space-y-2.5">
          <div className="flex gap-2">
            <input
              className="field flex-1"
              aria-label={t.amountAria}
              placeholder={t.amountPh}
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
            <select
              className="field w-[140px] shrink-0"
              aria-label={t.moneyCategoryAria}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {MONEY_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {categoryLabel(lang, cat)}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            <input
              className="field flex-1"
              aria-label={t.moneyNoteAria}
              placeholder={t.notePh}
              maxLength={200}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <input
              className="field w-[148px] shrink-0"
              aria-label={t.moneyDateAria}
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <button type="submit" className="cta w-full px-5 py-3" style={{ background: "var(--sage)" }}>
            {t.logIt} <ArrowRight size={17} strokeWidth={3} className="rtl:-scale-x-100" />
          </button>
          {error && <p className="text-sm font-semibold text-[#c0392b]">{error}</p>}
        </div>
      </form>

      {outByCategory.length > 0 && (
        <section className="paper-soft rise rise-3 mt-6 p-5">
          <h3 className="font-display mb-4 text-2xl font-semibold">
            <Pair value={t.whereItWent} accent="var(--coral)" />
          </h3>
          <div className="space-y-3">
            {outByCategory.map((row, index) => {
              const palette = PALETTE[index % PALETTE.length]!;
              return (
                <div key={row.category}>
                  <div className="mb-1 flex justify-between text-sm font-bold">
                    <span>{categoryLabel(lang, row.category)}</span>
                    <span>{moneyFmt(lang, row.total)}</span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full border border-[var(--border)] bg-[var(--surface-2)]">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${maxCategory > 0 ? Math.round((row.total / maxCategory) * 100) : 0}%`,
                        background: palette.hex,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section className="mt-6">
        <h3 className="font-display mb-3 text-2xl font-semibold">
          <Pair
            value={fill(t.entriesHeading, { month: monthName(lang, monthNum - 1) })}
            accent="var(--sage)"
          />
        </h3>
        {monthEntries.length === 0 ? (
          <EmptyState
            icon={<Wallet size={22} />}
            title={t.entriesEmptyTitle}
            body={t.entriesEmptyBody}
          />
        ) : (
          <ul className="paper-soft divide-y divide-[var(--border)] px-4">
            {monthEntries.map((entry) => (
              <li key={entry.id} className="flex items-center gap-3 py-3">
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                  style={{
                    background: entry.kind === "in" ? "#e0ecdf" : "#ffe3da",
                    color: entry.kind === "in" ? "var(--sage)" : "var(--coral)",
                  }}
                >
                  {entry.kind === "in" ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-bold">
                    {entry.note || categoryLabel(lang, entry.category)}
                  </p>
                  <p className="text-xs font-bold text-[var(--dim)]">
                    {categoryLabel(lang, entry.category)} · {fmtDay(lang, entry.date)}
                  </p>
                </div>
                <span
                  className="font-display text-lg font-bold"
                  style={{ color: entry.kind === "in" ? "var(--sage)" : "var(--coral)" }}
                >
                  {entry.kind === "in" ? "+" : "−"}
                  {entry.amount.toLocaleString("en-US", { maximumFractionDigits: 2 })}
                </span>
                <DeleteButton
                  label={fill(t.deleteMoneyAria, {
                    text: entry.note || categoryLabel(lang, entry.category),
                  })}
                  onDelete={() =>
                    update((d) => ({ ...d, money: d.money.filter((m) => m.id !== entry.id) }))
                  }
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

/* ---------- Health ---------- */

const MOODS: { value: number; labelKey: keyof Strings; icon: ReactNode }[] = [
  { value: 1, labelKey: "moodRough", icon: <Frown size={22} /> },
  { value: 2, labelKey: "moodLow", icon: <Annoyed size={22} /> },
  { value: 3, labelKey: "moodOkay", icon: <Meh size={22} /> },
  { value: 4, labelKey: "moodGood", icon: <Smile size={22} /> },
  { value: 5, labelKey: "moodGreat", icon: <Laugh size={22} /> },
];

function HealthSection({
  doc,
  update,
  today,
}: {
  doc: Doc;
  update: Update;
  today: string;
}) {
  const { lang, t } = useLang();
  const [date, setDate] = useState(today);
  const [water, setWater] = useState(0);
  const [steps, setSteps] = useState("");
  const [sleep, setSleep] = useState("");
  const [mood, setMood] = useState(0);
  const [weight, setWeight] = useState("");
  const [note, setNote] = useState("");
  const [savedTick, setSavedTick] = useState(false);

  const existing = doc.health.find((h) => h.date === date) ?? null;

  useEffect(() => {
    const entry = doc.health.find((h) => h.date === date);
    setWater(entry?.water ?? 0);
    setSteps(entry && entry.steps > 0 ? String(entry.steps) : "");
    setSleep(entry && entry.sleep > 0 ? String(entry.sleep) : "");
    setMood(entry?.mood ?? 0);
    setWeight(entry?.weight ? String(entry.weight) : "");
    setNote(entry?.note ?? "");
    // Only re-load the form when the chosen day changes, not on every save.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date]);

  const save = (event: FormEvent) => {
    event.preventDefault();
    const entry: HealthLog = {
      id: existing?.id ?? uid(),
      date,
      water,
      steps: Math.max(0, Math.round(Number(steps) || 0)),
      sleep: Math.max(0, Math.min(24, Number(sleep) || 0)),
      mood,
      weight: weight ? Number(weight) || null : null,
      note: note.trim(),
    };
    update((d) => ({
      ...d,
      health: existing
        ? d.health.map((h) => (h.id === existing.id ? entry : h))
        : [...d.health, entry],
    }));
    setSavedTick(true);
    window.setTimeout(() => setSavedTick(false), 1800);
  };

  const last7 = Array.from({ length: 7 }, (_, i) => {
    const day = addDays(today, i - 6);
    return { day, entry: doc.health.find((h) => h.date === day) ?? null };
  });
  const maxSteps = Math.max(1000, ...last7.map((d) => d.entry?.steps ?? 0));
  const logged = doc.health.filter((h) => h.date > addDays(today, -30));
  const avg = (values: number[]) =>
    values.length > 0 ? values.reduce((s, v) => s + v, 0) / values.length : 0;
  const avgSteps = Math.round(avg(logged.filter((h) => h.steps > 0).map((h) => h.steps)));
  const avgSleep = avg(logged.filter((h) => h.sleep > 0).map((h) => h.sleep));
  const avgWater = avg(logged.filter((h) => h.water > 0).map((h) => h.water));
  const latestWeight = [...doc.health]
    .filter((h) => h.weight)
    .sort((a, b) => b.date.localeCompare(a.date))[0]?.weight;

  const history = [...doc.health].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10);

  return (
    <div>
      <SectionHeader kicker={t.healthKicker} title={t.secHealth} accent="var(--sky)">
        <p className="mt-1 text-[15px] font-medium text-[var(--dim)]">{t.healthIntro}</p>
      </SectionHeader>

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: t.avgSteps, value: avgSteps > 0 ? avgSteps.toLocaleString() : "—", icon: <Footprints size={16} />, color: "var(--sage)" },
          { label: t.avgSleep, value: avgSleep > 0 ? `${avgSleep.toFixed(1)}h` : "—", icon: <MoonStar size={16} />, color: "var(--lavender)" },
          { label: t.avgWater, value: avgWater > 0 ? fill(t.glassesUnit, { n: avgWater.toFixed(1) }) : "—", icon: <Droplets size={16} />, color: "var(--sky)" },
          { label: t.latestWeight, value: latestWeight ? `${latestWeight} kg` : "—", icon: <Scale size={16} />, color: "var(--rose)" },
        ].map((stat, index) => (
          <div
            key={stat.label}
            className="paper-soft rise p-4"
            style={{ animationDelay: `${index * 0.06}s` }}
          >
            <p
              className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest"
              style={{ color: stat.color }}
            >
              {stat.icon} {stat.label}
            </p>
            <p className="font-display mt-1.5 text-[26px] font-bold leading-none">{stat.value}</p>
          </div>
        ))}
      </div>

      <form onSubmit={save} className="paper rise rise-2 p-5" style={{ background: "#eef5fb" }}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-2xl font-semibold">
            <Pair value={t.dailyCheckin} accent="var(--sky)" />
          </h3>
          <input
            className="field w-[160px]"
            aria-label={t.healthDateAria}
            type="date"
            max={today}
            value={date}
            onChange={(e) => setDate(e.target.value || today)}
          />
        </div>

        <div className="space-y-5">
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-sm font-black">
              <Droplets size={16} className="text-[var(--sky)]" /> {fill(t.waterLine, { n: water })}
            </p>
            <div className="flex gap-1.5" role="group" aria-label={t.glassesGroupAria}>
              {Array.from({ length: 8 }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={fill(t.glassAria, { n: i + 1 })}
                  aria-pressed={water === i + 1}
                  onClick={() => setWater(water === i + 1 ? i : i + 1)}
                  className="flex h-11 flex-1 items-center justify-center rounded-xl border-[1.5px] transition-all active:scale-95"
                  style={{
                    borderColor: i < water ? "var(--ink)" : "var(--border)",
                    background: i < water ? "var(--sky)" : "#fff",
                    color: i < water ? "#fff" : "var(--dim)",
                    minHeight: 44,
                  }}
                >
                  <Droplets size={17} />
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <label className="block">
              <span className="mb-1.5 flex items-center gap-1 text-sm font-black">
                <Footprints size={15} className="text-[var(--sage)]" /> {t.steps}
              </span>
              <input
                className="field"
                aria-label={t.steps}
                type="number"
                inputMode="numeric"
                min="0"
                placeholder="8000"
                value={steps}
                onChange={(e) => setSteps(e.target.value)}
              />
            </label>
            <label className="block">
              <span className="mb-1.5 flex items-center gap-1 text-sm font-black">
                <MoonStar size={15} className="text-[var(--lavender)]" /> {t.sleepH}
              </span>
              <input
                className="field"
                aria-label={t.sleepH}
                type="number"
                inputMode="decimal"
                min="0"
                max="24"
                step="0.5"
                placeholder="7.5"
                value={sleep}
                onChange={(e) => setSleep(e.target.value)}
              />
            </label>
            <label className="block">
              <span className="mb-1.5 flex items-center gap-1 text-sm font-black">
                <Scale size={15} className="text-[var(--rose)]" /> {t.weight}
              </span>
              <input
                className="field"
                aria-label={t.weight}
                type="number"
                inputMode="decimal"
                min="0"
                step="0.1"
                placeholder="kg"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
              />
            </label>
          </div>

          <div>
            <p className="mb-2 text-sm font-black">{t.mood}</p>
            <div className="flex gap-1.5" role="group" aria-label={t.mood}>
              {MOODS.map((option) => {
                const active = mood === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-label={fill(t.moodAria, { label: t[option.labelKey] })}
                    aria-pressed={active}
                    onClick={() => setMood(active ? 0 : option.value)}
                    className="flex flex-1 flex-col items-center gap-0.5 rounded-xl border-[1.5px] py-2 transition-all active:scale-95"
                    style={{
                      borderColor: active ? "var(--ink)" : "var(--border)",
                      background: active ? "#fdeed3" : "#fff",
                      boxShadow: active ? "3px 3px 0 0 rgba(29,42,61,.85)" : "none",
                      minHeight: 56,
                    }}
                  >
                    {option.icon}
                    <span className="text-[11px] font-black">{t[option.labelKey]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <input
            className="field"
            aria-label={t.healthNoteAria}
            placeholder={t.healthNotePh}
            maxLength={200}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />

          <button type="submit" className="cta w-full px-5 py-3" style={{ background: "var(--sky)" }}>
            {savedTick ? (
              <>
                <Check size={17} strokeWidth={3} className="pop" /> {t.savedWord}
              </>
            ) : existing ? (
              <>
                {t.updateCheckin} <ArrowRight size={17} strokeWidth={3} className="rtl:-scale-x-100" />
              </>
            ) : (
              <>
                {t.saveCheckin} <ArrowRight size={17} strokeWidth={3} className="rtl:-scale-x-100" />
              </>
            )}
          </button>
        </div>
      </form>

      <section className="paper-soft rise rise-3 mt-6 p-5">
        <h3 className="font-display mb-1 text-2xl font-semibold">
          <Pair value={t.last7} accent="var(--sage)" />
        </h3>
        <p className="mb-4 text-xs font-bold text-[var(--dim)]">{t.last7Caption}</p>
        <div className="flex items-end gap-2">
          {last7.map(({ day, entry }) => (
            <div key={day} className="flex flex-1 flex-col items-center gap-1.5">
              <span className="text-[11px] font-black text-[var(--dim)]">
                {entry && entry.steps > 0 ? `${Math.round(entry.steps / 100) / 10}k` : ""}
              </span>
              <div className="flex h-28 w-full items-end rounded-xl bg-[var(--surface-2)] p-1">
                <div
                  className="w-full rounded-lg transition-all duration-700"
                  style={{
                    height: `${entry ? Math.max(4, Math.round((entry.steps / maxSteps) * 100)) : 0}%`,
                    background:
                      day === today
                        ? "linear-gradient(to top, var(--sage), #8fbc9c)"
                        : "var(--sage)",
                    opacity: day === today ? 1 : 0.55,
                  }}
                />
              </div>
              <span className="flex gap-0.5" aria-hidden="true">
                {Array.from({ length: Math.min(8, entry?.water ?? 0) }, (_, i) => (
                  <span key={i} className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--sky)" }} />
                ))}
                {(entry?.water ?? 0) === 0 && <span className="h-1.5 w-1.5" />}
              </span>
              <span
                className="text-[11px] font-black uppercase"
                style={{ color: day === today ? "var(--coral)" : "var(--dim)" }}
              >
                {weekdayNarrow(lang, day)}
              </span>
            </div>
          ))}
        </div>
      </section>

      {history.length > 0 && (
        <section className="mt-6">
          <h3 className="font-display mb-3 text-2xl font-semibold">
            <Pair value={t.recentCheckins} accent="var(--sky)" />
          </h3>
          <ul className="paper-soft divide-y divide-[var(--border)] px-4">
            {history.map((entry) => (
              <li key={entry.id} className="flex items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-bold">
                    {entry.date === today ? t.todayWord : fmtDay(lang, entry.date)}
                    {entry.note && (
                      <span className="ms-2 font-medium italic text-[var(--dim)]">{entry.note}</span>
                    )}
                  </p>
                  <p className="text-xs font-bold text-[var(--dim)]">
                    {[
                      entry.steps > 0
                        ? fill(t.stepsUnit, { n: entry.steps.toLocaleString() })
                        : null,
                      entry.sleep > 0 ? fill(t.sleepUnit, { n: entry.sleep }) : null,
                      entry.water > 0 ? fill(t.glassesUnit, { n: entry.water }) : null,
                      entry.mood > 0
                        ? fill(t.moodUnit, {
                            label: t[MOODS[entry.mood - 1]?.labelKey ?? "moodOkay"],
                          })
                        : null,
                      entry.weight ? `${entry.weight} kg` : null,
                    ]
                      .filter(Boolean)
                      .join(" · ") || t.logged}
                  </p>
                </div>
                <DeleteButton
                  label={fill(t.deleteHealthAria, { date: fmtDay(lang, entry.date) })}
                  onDelete={() =>
                    update((d) => ({ ...d, health: d.health.filter((h) => h.id !== entry.id) }))
                  }
                />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

/* ---------- Content ---------- */

const CONTENT_STATUSES: {
  id: ContentItem["status"];
  labelKey: keyof Strings;
  color: string;
  icon: ReactNode;
}[] = [
  { id: "idea", labelKey: "statusIdea", color: "amber", icon: <Lightbulb size={16} /> },
  { id: "draft", labelKey: "statusDraft", color: "sky", icon: <FilePen size={16} /> },
  { id: "scheduled", labelKey: "statusScheduled", color: "lavender", icon: <Send size={16} /> },
  { id: "published", labelKey: "statusPublished", color: "sage", icon: <BadgeCheck size={16} /> },
];

const PLATFORMS = ["X", "Instagram", "YouTube", "TikTok", "Blog", "Other"];

function ContentSection({
  doc,
  update,
  today,
}: {
  doc: Doc;
  update: Update;
  today: string;
}) {
  const { lang, t } = useLang();
  const [title, setTitle] = useState("");
  const [platform, setPlatform] = useState("X");
  const [status, setStatus] = useState<ContentItem["status"]>("idea");
  const [date, setDate] = useState("");
  const [error, setError] = useState("");

  const addItem = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim()) {
      setError(t.contentError);
      return;
    }
    setError("");
    const created: ContentItem = {
      id: uid(),
      title: title.trim(),
      platform,
      status,
      date: date || null,
      note: "",
    };
    update((d) => ({ ...d, content: [created, ...d.content] }));
    setTitle("");
    setDate("");
    setStatus("idea");
  };

  const move = (item: ContentItem, delta: number) => {
    const index = CONTENT_STATUSES.findIndex((s) => s.id === item.status);
    const next = CONTENT_STATUSES[index + delta];
    if (!next) return;
    update((d) => ({
      ...d,
      content: d.content.map((c) =>
        c.id === item.id
          ? {
              ...c,
              status: next.id,
              date: next.id === "published" && !c.date ? today : c.date,
            }
          : c,
      ),
    }));
  };

  const publishedCount = doc.content.filter((c) => c.status === "published").length;

  return (
    <div>
      <SectionHeader kicker={t.contentKicker} title={t.secContent} accent="var(--rose)">
        <p className="mt-1 text-[15px] font-medium text-[var(--dim)]">
          {fill(t.contentIntro, { n: publishedCount })}
        </p>
      </SectionHeader>

      <form onSubmit={addItem} className="paper-soft rise rise-1 mb-6 p-5">
        <h3 className="font-display mb-4 text-2xl font-semibold">
          <Pair value={t.newPiece} accent="var(--rose)" />
        </h3>
        <div className="space-y-2.5">
          <input
            className="field"
            aria-label={t.contentTitleAria}
            placeholder={t.contentTitlePh}
            maxLength={200}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <div className="flex gap-2">
            <select
              className="field flex-1"
              aria-label={t.platformAria}
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
            >
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {categoryLabel(lang, p)}
                </option>
              ))}
            </select>
            <select
              className="field flex-1"
              aria-label={t.statusAria}
              value={status}
              onChange={(e) => setStatus(e.target.value as ContentItem["status"])}
            >
              {CONTENT_STATUSES.map((stage) => (
                <option key={stage.id} value={stage.id}>
                  {t[stage.labelKey]}
                </option>
              ))}
            </select>
            <input
              className="field w-[148px] shrink-0"
              aria-label={t.contentDateAria}
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <button type="submit" className="cta w-full px-5 py-3" style={{ background: "var(--rose)" }}>
            {t.addToPipeline} <ArrowRight size={17} strokeWidth={3} className="rtl:-scale-x-100" />
          </button>
          {error && <p className="text-sm font-semibold text-[#c0392b]">{error}</p>}
        </div>
      </form>

      {doc.content.length === 0 ? (
        <EmptyState
          icon={<Clapperboard size={22} />}
          title={t.pipelineEmptyTitle}
          body={t.pipelineEmptyBody}
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {CONTENT_STATUSES.map((stage, stageIndex) => {
            const items = doc.content.filter((c) => c.status === stage.id);
            const palette = paletteFor(stage.color);
            return (
              <section
                key={stage.id}
                className="rise rounded-[var(--radius)] border-[1.5px] p-4"
                style={{
                  borderColor: "var(--border)",
                  background: palette.tint,
                  animationDelay: `${stageIndex * 0.06}s`,
                }}
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <h3 className="flex items-center gap-2 text-[15px] font-black uppercase tracking-widest">
                    <span style={{ color: palette.hex }}>{stage.icon}</span>
                    {t[stage.labelKey]}
                  </h3>
                  <span className="chip bg-white">{items.length}</span>
                </div>
                {items.length === 0 ? (
                  <p className="px-1 pb-2 text-sm font-semibold text-[var(--dim)]">
                    {t.nothingHere}
                  </p>
                ) : (
                  <ul className="space-y-2.5">
                    {items.map((item) => (
                      <li
                        key={item.id}
                        className="rounded-2xl border-[1.5px] border-[var(--ink)] bg-white p-3.5"
                        style={{ boxShadow: "3px 3px 0 0 rgba(29,42,61,.85)" }}
                      >
                        <p className="text-[15px] font-bold leading-snug">{item.title}</p>
                        <p className="mt-1 text-xs font-bold text-[var(--dim)]">
                          {categoryLabel(lang, item.platform)}
                          {item.date ? ` · ${fmtDay(lang, item.date)}` : ""}
                        </p>
                        <div className="mt-3 flex items-center gap-2">
                          <button
                            type="button"
                            aria-label={fill(t.moveBackAria, { text: item.title })}
                            disabled={stageIndex === 0}
                            onClick={() => move(item, -1)}
                            className="flex h-9 w-9 items-center justify-center rounded-full border-[1.5px] border-[var(--border)] bg-white active:scale-90 disabled:opacity-30"
                            style={{ minHeight: 36 }}
                          >
                            <ChevronLeft size={16} strokeWidth={3} className="rtl:-scale-x-100" />
                          </button>
                          <button
                            type="button"
                            aria-label={fill(t.moveForwardAria, { text: item.title })}
                            disabled={stageIndex === CONTENT_STATUSES.length - 1}
                            onClick={() => move(item, 1)}
                            className="flex h-9 flex-1 items-center justify-center gap-1 rounded-full border-[1.5px] border-[var(--ink)] text-sm font-black text-white active:scale-95 disabled:opacity-30"
                            style={{ background: palette.hex, minHeight: 36 }}
                          >
                            {stageIndex < CONTENT_STATUSES.length - 1
                              ? fill(t.toStage, {
                                  stage: t[CONTENT_STATUSES[stageIndex + 1]!.labelKey],
                                })
                              : t.publishedWord}
                            <ChevronRight size={15} strokeWidth={3} className="rtl:-scale-x-100" />
                          </button>
                          <DeleteButton
                            label={fill(t.deleteContentAria, { text: item.title })}
                            onDelete={() =>
                              update((d) => ({
                                ...d,
                                content: d.content.filter((c) => c.id !== item.id),
                              }))
                            }
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ---------- Vision ---------- */

function VisionSection({ doc, update }: { doc: Doc; update: Update }) {
  const { lang, t } = useLang();
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [color, setColor] = useState("lavender");
  const [error, setError] = useState("");

  const addCard = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim()) {
      setError(t.visionError);
      return;
    }
    setError("");
    const created: VisionCard = {
      id: uid(),
      title: title.trim(),
      note: note.trim(),
      color,
    };
    update((d) => ({ ...d, vision: [created, ...d.vision] }));
    setTitle("");
    setNote("");
  };

  return (
    <div>
      <SectionHeader kicker={t.visionKicker} title={t.secVision} accent="var(--lavender)">
        <p className="mt-1 text-[15px] font-medium text-[var(--dim)]">{t.visionIntro}</p>
      </SectionHeader>

      <section className="paper rise rise-1 relative overflow-hidden">
        <ShaderMesh />
        <div className="relative px-5 py-6 text-center sm:px-8">
          <p className="kicker text-[var(--ink)]/55">{t.wordOf2027}</p>
          <input
            aria-label={t.wordAria}
            className="font-display mt-1 w-full bg-transparent text-center text-5xl font-bold italic outline-none placeholder:text-[var(--ink)]/30 sm:text-6xl"
            placeholder={t.wordPh}
            maxLength={40}
            value={doc.settings.word}
            onChange={(e) =>
              update((d) => ({ ...d, settings: { ...d.settings, word: e.target.value } }))
            }
          />
          <input
            aria-label={t.mantraAria}
            className="mx-auto mt-2 w-full max-w-md bg-transparent text-center text-[15px] font-semibold text-[var(--ink)]/70 outline-none placeholder:text-[var(--ink)]/35"
            placeholder={t.mantraPh}
            maxLength={200}
            value={doc.settings.mantra}
            onChange={(e) =>
              update((d) => ({ ...d, settings: { ...d.settings, mantra: e.target.value } }))
            }
          />
        </div>
      </section>

      <form onSubmit={addCard} className="paper-soft rise rise-2 mt-6 p-5">
        <h3 className="font-display mb-4 text-2xl font-semibold">
          <Pair value={t.pinVision} accent="var(--lavender)" />
        </h3>
        <div className="space-y-2.5">
          <input
            className="field"
            aria-label={t.visionTitleAria}
            placeholder={t.visionTitlePh}
            maxLength={200}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <input
            className="field"
            aria-label={t.visionNoteAria}
            placeholder={t.visionNotePh}
            maxLength={1000}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-black uppercase tracking-widest text-[var(--dim)]">
              {t.colour}
            </span>
            {PALETTE.map((palette) => (
              <button
                key={palette.name}
                type="button"
                aria-label={fill(t.visionColourAria, { name: categoryLabel(lang, palette.name) })}
                aria-pressed={color === palette.name}
                onClick={() => setColor(palette.name)}
                className="h-8 w-8 rounded-full border-2 transition-transform active:scale-90"
                style={{
                  background: palette.hex,
                  borderColor: color === palette.name ? "var(--ink)" : "transparent",
                  minHeight: 32,
                }}
              />
            ))}
            <button
              type="submit"
              className="cta ms-auto px-5 py-2.5"
              style={{ background: "var(--lavender)" }}
            >
              {t.pinIt} <Sparkles size={16} strokeWidth={3} />
            </button>
          </div>
          {error && <p className="text-sm font-semibold text-[#c0392b]">{error}</p>}
        </div>
      </form>

      {doc.vision.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={<Eye size={22} />}
            title={t.boardEmptyTitle}
            body={t.boardEmptyBody}
          />
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {doc.vision.map((card, index) => {
            const palette = paletteFor(card.color);
            return (
              <article
                key={card.id}
                className="paper rise relative p-5"
                style={{
                  background: palette.tint,
                  transform: `rotate(${index % 2 === 0 ? -0.8 : 0.8}deg)`,
                  animationDelay: `${Math.min(index, 5) * 0.05}s`,
                }}
              >
                <span
                  className="absolute -top-2.5 left-1/2 flex h-6 w-6 -translate-x-1/2 items-center justify-center rounded-full border-[1.5px] border-[var(--ink)] text-white"
                  style={{ background: palette.hex }}
                  aria-hidden="true"
                >
                  <Star size={12} fill="currentColor" />
                </span>
                <h3 className="font-display mt-1 text-[24px] font-semibold leading-tight">
                  {card.title}
                </h3>
                {card.note && (
                  <p className="mt-2 text-sm font-medium leading-relaxed text-[var(--ink)]/70">
                    {card.note}
                  </p>
                )}
                <div className="mt-3 flex justify-end">
                  <DeleteButton
                    label={fill(t.removeVisionAria, { text: card.title })}
                    onDelete={() =>
                      update((d) => ({
                        ...d,
                        vision: d.vision.filter((v) => v.id !== card.id),
                      }))
                    }
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ---------- Review ---------- */

function ReviewSection({
  doc,
  update,
  today,
}: {
  doc: Doc;
  update: Update;
  today: string;
}) {
  const { lang, t } = useLang();
  const stats = computeStats(doc, today);
  const [winText, setWinText] = useState("");
  const [winError, setWinError] = useState("");
  const [month, setMonth] = useState(today.slice(0, 7));
  const existingReview = doc.reviews.find((r) => r.month === month) ?? null;
  const [highlight, setHighlight] = useState("");
  const [lesson, setLesson] = useState("");
  const [focus, setFocus] = useState("");
  const [savedTick, setSavedTick] = useState(false);

  useEffect(() => {
    const review = doc.reviews.find((r) => r.month === month);
    setHighlight(review?.highlight ?? "");
    setLesson(review?.lesson ?? "");
    setFocus(review?.focus ?? "");
    // Only re-load when the chosen month changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [month]);

  const addWin = (event: FormEvent) => {
    event.preventDefault();
    if (!winText.trim()) {
      setWinError(t.winError);
      return;
    }
    setWinError("");
    update((d) => ({
      ...d,
      wins: [{ id: uid(), text: winText.trim(), date: today }, ...d.wins],
    }));
    setWinText("");
  };

  const saveReview = (event: FormEvent) => {
    event.preventDefault();
    const review = {
      id: existingReview?.id ?? uid(),
      month,
      highlight: highlight.trim(),
      lesson: lesson.trim(),
      focus: focus.trim(),
    };
    update((d) => ({
      ...d,
      reviews: existingReview
        ? d.reviews.map((r) => (r.id === existingReview.id ? review : r))
        : [review, ...d.reviews],
    }));
    setSavedTick(true);
    window.setTimeout(() => setSavedTick(false), 1800);
  };

  const habitCompletion =
    doc.habits.length > 0
      ? Math.round(
          (doc.habitLogs.filter((l) => l.date > addDays(today, -30)).length /
            Math.max(1, doc.habits.length * 30)) *
            100,
        )
      : 0;

  const yearStats = [
    { label: t.statPoints, value: String(stats.points), icon: <Zap size={16} />, color: "var(--amber)" },
    { label: t.statLevel, value: String(stats.level), icon: <Crown size={16} />, color: "var(--lavender)" },
    { label: t.statStreak, value: String(stats.streak), icon: <Flame size={16} />, color: "var(--coral)" },
    { label: t.statWins, value: String(doc.wins.length), icon: <PartyPopper size={16} />, color: "var(--rose)" },
    {
      label: t.statGoalsReached,
      value: `${doc.goals.filter((g) => g.reached).length}/${doc.goals.length}`,
      icon: <Target size={16} />,
      color: "var(--sage)",
    },
    {
      label: t.statPublished,
      value: String(doc.content.filter((c) => c.status === "published").length),
      icon: <BadgeCheck size={16} />,
      color: "var(--sky)",
    },
    {
      label: t.statHabits30,
      value: doc.habits.length > 0 ? `${habitCompletion}%` : "—",
      icon: <CircleDashed size={16} />,
      color: "var(--sage)",
    },
    {
      label: t.statTodosDone,
      value: String(doc.todos.filter((t) => t.done).length),
      icon: <Check size={16} />,
      color: "var(--sky)",
    },
  ];

  const sortedReviews = [...doc.reviews].sort((a, b) => b.month.localeCompare(a.month));

  return (
    <div>
      <SectionHeader kicker={t.reviewKicker} title={t.secReview} accent="var(--amber)">
        <p className="mt-1 text-[15px] font-medium text-[var(--dim)]">{t.reviewIntro}</p>
      </SectionHeader>

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {yearStats.map((stat, index) => (
          <div
            key={stat.label}
            className="paper-soft rise p-4"
            style={{ animationDelay: `${index * 0.04}s` }}
          >
            <p
              className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest"
              style={{ color: stat.color }}
            >
              {stat.icon} {stat.label}
            </p>
            <p className="font-display mt-1.5 text-[28px] font-bold leading-none">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="paper-soft rise rise-1 p-5">
          <h3 className="font-display mb-4 text-2xl font-semibold">
            <Pair value={t.winsWall} accent="var(--rose)" />
          </h3>
          <form onSubmit={addWin} className="mb-2 flex gap-2">
            <input
              className="field flex-1"
              aria-label={t.newWinAria}
              placeholder={t.winPh}
              maxLength={200}
              value={winText}
              onChange={(e) => setWinText(e.target.value)}
            />
            <button type="submit" className="cta px-4" style={{ background: "var(--rose)" }} aria-label={t.addWinAria}>
              <PartyPopper size={17} strokeWidth={2.5} />
            </button>
          </form>
          {winError && <p className="mb-2 text-sm font-semibold text-[#c0392b]">{winError}</p>}
          <p className="mb-3 text-xs font-bold text-[var(--dim)]">{t.ptsPerWin}</p>
          {doc.wins.length === 0 ? (
            <EmptyState
              icon={<Trophy size={22} />}
              title={t.winsEmptyTitle}
              body={t.winsEmptyBody}
            />
          ) : (
            <ul className="space-y-2.5">
              {doc.wins.map((win, index) => {
                const palette = PALETTE[index % PALETTE.length]!;
                return (
                  <li
                    key={win.id}
                    className="flex items-center gap-3 rounded-2xl border-[1.5px] border-[var(--ink)] px-3.5 py-3"
                    style={{
                      background: palette.tint,
                      boxShadow: "3px 3px 0 0 rgba(29,42,61,.85)",
                      transform: `rotate(${index % 2 === 0 ? -0.5 : 0.5}deg)`,
                    }}
                  >
                    <Star size={17} style={{ color: palette.hex }} fill="currentColor" className="shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-[15px] font-bold leading-snug">{win.text}</p>
                      <p className="text-xs font-bold text-[var(--dim)]">
                        {win.date === today ? t.todayWord : fmtDay(lang, win.date)}
                      </p>
                    </div>
                    <DeleteButton
                      label={fill(t.deleteWinAria, { text: win.text })}
                      onDelete={() =>
                        update((d) => ({ ...d, wins: d.wins.filter((w) => w.id !== win.id) }))
                      }
                    />
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <div className="space-y-6">
          <form onSubmit={saveReview} className="paper rise rise-2 p-5" style={{ background: "#fff8ec" }}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-2xl font-semibold">
                <Pair value={t.monthlyReview} accent="var(--amber)" />
              </h3>
              <input
                className="field w-[160px]"
                aria-label={t.reviewMonthAria}
                type="month"
                value={month}
                onChange={(e) => setMonth(e.target.value || today.slice(0, 7))}
              />
            </div>
            <div className="space-y-3">
              <label className="block">
                <span className="mb-1.5 block text-sm font-black">{t.highlightLabel}</span>
                <textarea
                  className="field"
                  aria-label={t.highlightLabel}
                  rows={2}
                  maxLength={1000}
                  placeholder={t.highlightPh}
                  value={highlight}
                  onChange={(e) => setHighlight(e.target.value)}
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-black">{t.lessonLabel}</span>
                <textarea
                  className="field"
                  aria-label={t.lessonLabel}
                  rows={2}
                  maxLength={1000}
                  placeholder={t.lessonPh}
                  value={lesson}
                  onChange={(e) => setLesson(e.target.value)}
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-black">{t.focusLabel}</span>
                <textarea
                  className="field"
                  aria-label={t.focusLabel}
                  rows={2}
                  maxLength={1000}
                  placeholder={t.focusPh}
                  value={focus}
                  onChange={(e) => setFocus(e.target.value)}
                />
              </label>
              <button
                type="submit"
                className="cta w-full px-5 py-3"
                style={{ background: "var(--amber)", color: "var(--ink)" }}
              >
                {savedTick ? (
                  <>
                    <Check size={17} strokeWidth={3} className="pop" /> {t.savedWord}
                  </>
                ) : existingReview ? (
                  <>
                    {t.updateReview} <ArrowRight size={17} strokeWidth={3} className="rtl:-scale-x-100" />
                  </>
                ) : (
                  <>
                    {t.saveReview} <BookOpen size={17} strokeWidth={2.5} />
                  </>
                )}
              </button>
            </div>
          </form>

          {sortedReviews.length > 0 && (
            <section className="paper-soft rise rise-3 p-5">
              <h3 className="font-display mb-4 text-2xl font-semibold">
                <Pair value={t.pastReviews} accent="var(--amber)" />
              </h3>
              <div className="space-y-4">
                {sortedReviews.map((review) => {
                  const [y = 2027, m = 1] = review.month.split("-").map(Number);
                  return (
                    <article key={review.id} className="border-s-4 border-[var(--amber)] ps-4">
                      <p className="font-display text-lg font-semibold italic">
                        {monthName(lang, m - 1)} {y}
                      </p>
                      {review.highlight && (
                        <p className="mt-1 text-sm font-medium">
                          <strong>{t.highlightWord}</strong> {review.highlight}
                        </p>
                      )}
                      {review.lesson && (
                        <p className="mt-1 text-sm font-medium">
                          <strong>{t.lessonWord}</strong> {review.lesson}
                        </p>
                      )}
                      {review.focus && (
                        <p className="mt-1 text-sm font-medium">
                          <strong>{t.nextFocusWord}</strong> {review.focus}
                        </p>
                      )}
                      <button
                        type="button"
                        className="mt-1.5 text-xs font-black text-[var(--dim)] underline underline-offset-2"
                        onClick={() => setMonth(review.month)}
                      >
                        {t.editReview}
                      </button>
                    </article>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- App shell ---------- */

export function App() {
  const { date: today, hour } = useMemo(() => riyadhNow(), []);
  const [lang, setLang] = useState<Lang>(() => {
    try {
      return window.localStorage.getItem("planner-2027-lang") === "ar" ? "ar" : "en";
    } catch {
      return "en";
    }
  });
  const t = STRINGS[lang];
  const dir = lang === "ar" ? "rtl" : "ltr";
  const [section, setSection] = useState<Section>("today");
  const [menuOpen, setMenuOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [quickTodo, setQuickTodo] = useState("");
  const [doc, setDoc] = useState<Doc | null>(null);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const initializedRef = useRef(false);
  const saveTimerRef = useRef<number | null>(null);

  const query = useQuery({
    queryKey: ["planner-state"],
    queryFn: () => api.getState({}),
  });

  const saveMutation = useMutation({
    mutationFn: (next: Doc) => api.saveState({ doc: next }),
    onSuccess: () => setSaveState("saved"),
    onError: () => setSaveState("error"),
  });
  const saveMutateRef = useRef(saveMutation.mutate);
  saveMutateRef.current = saveMutation.mutate;

  useEffect(() => {
    if (query.data && !initializedRef.current) {
      initializedRef.current = true;
      const loaded = query.data.doc ?? EMPTY_DOC;
      setDoc(loaded);
      if (loaded.settings.lang) setLang(loaded.settings.lang);
    }
  }, [query.data]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    try {
      window.localStorage.setItem("planner-2027-lang", lang);
    } catch {
      /* storage unavailable; the saved document still carries the choice */
    }
  }, [lang, dir]);

  useEffect(() => {
    if (!doc || !initializedRef.current) return;
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    setSaveState("saving");
    saveTimerRef.current = window.setTimeout(() => {
      saveMutateRef.current(doc);
    }, 600);
    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, [doc]);

  const update: Update = (fn) => {
    setDoc((current) => (current ? fn(current) : current));
  };

  const toggleLang = () => {
    const next: Lang = lang === "en" ? "ar" : "en";
    setLang(next);
    update((d) => ({ ...d, settings: { ...d.settings, lang: next } }));
  };

  const go = (next: Section) => {
    setSection(next);
    setMenuOpen(false);
    setQuickOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (query.isPending || !doc) {
    return (
      <div dir={dir} className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-6">
        <div className="paper relative w-full max-w-sm overflow-hidden p-8 text-center">
          <ShaderMesh />
          <div className="relative">
            <p className="font-display text-6xl font-bold italic">2027</p>
            <p className="mt-2 text-sm font-bold text-[var(--dim)]">{t.loading}</p>
          </div>
        </div>
      </div>
    );
  }

  if (query.isError) {
    return (
      <div dir={dir} className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-6">
        <div className="paper w-full max-w-sm p-8 text-center">
          <p className="font-display text-3xl font-semibold">{t.loadErrorTitle}</p>
          <p className="mt-2 text-sm font-medium text-[var(--dim)]">{t.loadErrorBody}</p>
          <button
            type="button"
            className="cta mt-5 px-6 py-3"
            onClick={() => query.refetch()}
          >
            {t.tryAgain} <RotateCcw size={16} strokeWidth={3} />
          </button>
        </div>
      </div>
    );
  }

  const stats = computeStats(doc, today);
  const activeSection = SECTIONS.find((s) => s.id === section) ?? SECTIONS[0]!;

  const quickAddTodo = (event: FormEvent) => {
    event.preventDefault();
    if (!quickTodo.trim()) return;
    update((d) => ({
      ...d,
      todos: [
        ...d.todos,
        { id: uid(), text: quickTodo.trim(), date: today, done: false, doneDate: null },
      ],
    }));
    setQuickTodo("");
    go("today");
  };

  const dockItems: { id: Section | "more"; label: string; icon: ReactNode }[] = [
    { id: "today", label: t.secToday, icon: <Sun size={21} /> },
    { id: "goals", label: t.secGoals, icon: <Target size={21} /> },
    { id: "calendar", label: t.secCalendar, icon: <CalendarDays size={21} /> },
    { id: "more", label: t.more, icon: <Menu size={21} /> },
  ];

  return (
    <LangContext.Provider value={{ lang, t }}>
    <div dir={dir} className="min-h-screen overflow-x-clip bg-[var(--bg)] text-[var(--text)]">
      {/* Top bar */}
      <header className="sticky top-0 z-40 px-3 pt-safe sm:px-5">
        <div
          className="mx-auto mt-3 flex max-w-5xl items-center gap-2 rounded-full border-[1.5px] border-[var(--ink)] bg-[rgba(255,253,248,.92)] py-2 ps-2.5 pe-2 backdrop-blur sm:gap-3"
          style={{ boxShadow: "4px 4px 0 0 rgba(29,42,61,.9)" }}
        >
          <span className="font-display flex h-10 w-10 shrink-0 -rotate-3 items-center justify-center rounded-2xl bg-[var(--ink)] text-[15px] font-bold italic text-[#fdf6ea]">
            27
          </span>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="font-display truncate text-lg font-semibold italic">
              {t[activeSection.labelKey]}
              <span className="not-italic text-[var(--dim)]"> · {t.plannerName}</span>
            </p>
            <p className="truncate text-[11px] font-black uppercase tracking-widest text-[var(--dim)]">
              {fmtDay(lang, today)}
              {saveState === "saving" && ` · ${t.saving}`}
              {saveState === "saved" && ` · ${t.saved}`}
              {saveState === "error" && ` · ${t.saveFailed}`}
            </p>
          </div>
          <span className="chip hidden border-[var(--border)] sm:inline-flex">
            <Flame size={13} className="text-[var(--coral)]" /> {stats.streak}
          </span>
          <span className="chip hidden border-[var(--border)] sm:inline-flex">
            <Zap size={13} className="text-[var(--amber)]" /> {fill(t.pts, { n: stats.points })}
          </span>
          <button
            type="button"
            aria-label={t.switchLang}
            title={t.switchLang}
            onClick={toggleLang}
            className="flex h-10 shrink-0 items-center gap-1 rounded-full border-[1.5px] border-[var(--ink)] bg-white px-3 font-black transition-transform active:scale-95"
            style={{ minHeight: 40, boxShadow: "3px 3px 0 0 rgba(29,42,61,.85)" }}
          >
            <Globe size={16} strokeWidth={2.5} className="text-[var(--sky)]" />
            <span className="text-[15px] leading-none">{t.langToggleSymbol}</span>
          </button>
          <button
            type="button"
            aria-label={t.openMenu}
            onClick={() => setMenuOpen(true)}
            className="flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-[var(--coral)] px-3.5 font-black text-white transition-transform active:scale-95 sm:px-4"
            style={{ minHeight: 40 }}
          >
            <Menu size={17} strokeWidth={3} />
            <span className="hidden sm:inline">{t.menu}</span>
          </button>
        </div>
      </header>

      {saveState === "error" && (
        <div className="mx-auto mt-3 max-w-5xl px-3 sm:px-5">
          <div className="flex items-center justify-between gap-3 rounded-2xl border-[1.5px] border-[#c0392b] bg-[#fdecea] px-4 py-3">
            <p className="text-sm font-bold text-[#c0392b]">{t.saveErrorBanner}</p>
            <button
              type="button"
              className="shrink-0 rounded-full bg-[#c0392b] px-4 py-1.5 text-sm font-black text-white active:scale-95"
              onClick={() => saveMutation.mutate(doc)}
            >
              {t.retry}
            </button>
          </div>
        </div>
      )}

      <main className="mx-auto max-w-5xl px-3 pb-36 pt-5 sm:px-5">
        {section === "today" && (
          <TodaySection doc={doc} update={update} today={today} hour={hour} go={go} />
        )}
        {section === "goals" && <GoalsSection doc={doc} update={update} today={today} />}
        {section === "calendar" && (
          <CalendarSection doc={doc} update={update} today={today} />
        )}
        {section === "money" && <MoneySection doc={doc} update={update} today={today} />}
        {section === "health" && <HealthSection doc={doc} update={update} today={today} />}
        {section === "content" && (
          <ContentSection doc={doc} update={update} today={today} />
        )}
        {section === "vision" && <VisionSection doc={doc} update={update} />}
        {section === "review" && <ReviewSection doc={doc} update={update} today={today} />}

        <footer className="mt-12 text-center">
          <p className="font-display text-lg italic text-[var(--dim)]">
            {doc.settings.mantra.trim() || t.footerMantra}
          </p>
          <p className="mt-1 text-[11px] font-black uppercase tracking-widest text-[var(--dim)]">
            {t.plannerName} · {fill(t.dayN, { n: diffDays(today, `${today.slice(0, 4)}-01-01`) + 1 })}
          </p>
        </footer>
      </main>

      {/* Bottom dock */}
      <nav
        aria-label={t.plannerSectionsAria}
        className="fixed inset-x-0 bottom-0 z-40 px-3 pb-safe sm:px-5"
      >
        <div
          className="mx-auto mb-3 flex max-w-md items-end justify-between rounded-[28px] border-[1.5px] border-[var(--ink)] bg-[var(--ink)] px-2 py-2"
          style={{ boxShadow: "5px 5px 0 0 rgba(255,107,74,.85)" }}
        >
          {dockItems.slice(0, 2).map((item) => (
            <DockButton
              key={item.id}
              label={item.label}
              icon={item.icon}
              active={section === item.id}
              onClick={() => go(item.id as Section)}
            />
          ))}
          <button
            type="button"
            aria-label={t.quickAddAria}
            onClick={() => setQuickOpen(true)}
            className="cta -mt-7 h-14 w-14 shrink-0 rounded-full"
            style={{ minHeight: 56 }}
          >
            <Plus size={27} strokeWidth={3} />
          </button>
          {dockItems.slice(2).map((item) => (
            <DockButton
              key={item.id}
              label={item.label}
              icon={item.icon}
              active={item.id !== "more" && section === item.id}
              onClick={() =>
                item.id === "more" ? setMenuOpen(true) : go(item.id as Section)
              }
            />
          ))}
        </div>
      </nav>

      {/* Editorial overlay menu */}
      {menuOpen && (
        <div className="fade-in fixed inset-0 z-50 overflow-y-auto bg-[var(--bg)]">
          <div className="dot-grid min-h-full px-5 pb-16 pt-safe">
            <div className="mx-auto max-w-2xl">
              <div className="mt-4 flex items-center justify-between">
                <p className="kicker text-[var(--coral)]">{t.plannerName} · {t.menu}</p>
                <button
                  type="button"
                  aria-label={t.closeMenu}
                  onClick={() => setMenuOpen(false)}
                  className="flex h-11 w-11 items-center justify-center rounded-full border-[1.5px] border-[var(--ink)] bg-white active:scale-90"
                  style={{ boxShadow: "3px 3px 0 0 rgba(29,42,61,.85)", minHeight: 44 }}
                >
                  <X size={20} strokeWidth={3} />
                </button>
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                <span className="chip border-[var(--ink)]/25">
                  <Flame size={13} className="text-[var(--coral)]" />{' '}
                  {fill(t.streakDays, { n: stats.streak })}
                </span>
                <span className="chip border-[var(--ink)]/25">
                  <Zap size={13} className="text-[var(--amber)]" />{' '}
                  {fill(t.points, { n: stats.points })}
                </span>
                <span className="chip border-[var(--ink)]/25">
                  <Crown size={13} className="text-[var(--lavender)]" />{' '}
                  {fill(t.level, { n: stats.level })}
                </span>
                {doc.settings.word.trim() && (
                  <span className="chip border-[var(--ink)]/25">
                    <Sparkles size={13} className="text-[var(--amber)]" /> {doc.settings.word.trim()}
                  </span>
                )}
              </div>

              <nav aria-label={t.allSectionsAria} className="mt-6">
                {SECTIONS.map((item, index) => {
                  const palette = PALETTE[index % PALETTE.length]!;
                  const active = section === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => go(item.id)}
                      className="rise group flex w-full items-center gap-4 border-b border-[var(--border)] py-4 text-start"
                      style={{ animationDelay: `${index * 0.045}s` }}
                      aria-current={active ? "page" : undefined}
                    >
                      <span className="font-display w-9 shrink-0 text-lg italic text-[var(--dim)]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-[1.5px] border-[var(--ink)] transition-transform group-active:scale-90"
                        style={{
                          background: palette.tint,
                          color: palette.hex,
                          transform: `rotate(${index % 2 === 0 ? -3 : 3}deg)`,
                          boxShadow: "3px 3px 0 0 rgba(29,42,61,.85)",
                        }}
                      >
                        {item.icon}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span
                          className="font-display block text-[30px] font-semibold leading-none"
                          style={{ color: active ? palette.hex : "var(--text)" }}
                        >
                          {t[item.labelKey]}
                        </span>
                        <span className="mt-1 block text-sm font-semibold text-[var(--dim)]">
                          {t[item.taglineKey]}
                        </span>
                      </span>
                      <ArrowUpRight
                        size={22}
                        className="shrink-0 text-[var(--dim)] rtl:-scale-x-100"
                        strokeWidth={2.5}
                      />
                    </button>
                  );
                })}
              </nav>

              <div className="paper-soft mt-8 p-5">
                <label className="kicker text-[var(--dim)]" htmlFor="planner-name">
                  {t.nameLabel}
                </label>
                <input
                  id="planner-name"
                  className="field mt-2"
                  placeholder={t.namePh}
                  maxLength={60}
                  value={doc.settings.name}
                  onChange={(e) =>
                    update((d) => ({
                      ...d,
                      settings: { ...d.settings, name: e.target.value },
                    }))
                  }
                />
              </div>

              <button
                type="button"
                aria-label={t.switchLang}
                onClick={toggleLang}
                className="paper-soft mt-4 flex w-full items-center gap-3 p-5 text-start transition-transform active:scale-[0.99]"
              >
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-[1.5px] border-[var(--ink)] bg-[#ddebf5] text-[var(--sky)]"
                  style={{ boxShadow: "3px 3px 0 0 rgba(29,42,61,.85)" }}
                >
                  <Globe size={20} strokeWidth={2.5} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="font-display block text-xl font-semibold leading-tight">
                    {lang === "en" ? "العربية" : "English"}
                  </span>
                  <span className="block text-sm font-semibold text-[var(--dim)]">
                    {t.switchLang}
                  </span>
                </span>
                <span className="chip border-[var(--ink)]/25 text-[15px]">{t.langToggleSymbol}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick-add sheet */}
      {quickOpen && (
        <div className="fixed inset-0 z-50">
          <button
            type="button"
            aria-label={t.closeQuickAdd}
            className="fade-in absolute inset-0 h-full w-full bg-[rgba(29,42,61,.45)]"
            onClick={() => setQuickOpen(false)}
          />
          <div className="sheet-up absolute inset-x-0 bottom-0 px-3 pb-safe sm:px-5">
            <div className="paper mx-auto mb-3 max-w-md p-5">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-display text-2xl font-semibold">
                  <Pair value={t.quickAdd} accent="var(--coral)" />
                </h3>
                <button
                  type="button"
                  aria-label={t.closeQuickAdd}
                  onClick={() => setQuickOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border-[1.5px] border-[var(--border)] active:scale-90"
                  style={{ minHeight: 36 }}
                >
                  <X size={17} strokeWidth={3} />
                </button>
              </div>
              <form onSubmit={quickAddTodo} className="flex gap-2">
                <input
                  className="field flex-1"
                  aria-label={t.quickTodoAria}
                  placeholder={t.quickTodoPh}
                  maxLength={200}
                  value={quickTodo}
                  onChange={(e) => setQuickTodo(e.target.value)}
                />
                <button type="submit" className="cta px-5">
                  {t.add} <ArrowRight size={16} strokeWidth={3} className="rtl:-scale-x-100" />
                </button>
              </form>
              <div className="mt-4 grid grid-cols-3 gap-2">
                {[
                  { label: t.shortcutEvent, icon: <CalendarPlus size={19} />, target: "calendar" as Section, color: "lavender" },
                  { label: t.shortcutGoal, icon: <Target size={19} />, target: "goals" as Section, color: "amber" },
                  { label: t.shortcutMoney, icon: <Wallet size={19} />, target: "money" as Section, color: "sage" },
                  { label: t.shortcutHealth, icon: <HeartPulse size={19} />, target: "health" as Section, color: "sky" },
                  { label: t.shortcutContent, icon: <PenLine size={19} />, target: "content" as Section, color: "rose" },
                  { label: t.shortcutWin, icon: <Trophy size={19} />, target: "review" as Section, color: "coral" },
                ].map((shortcut) => {
                  const palette = paletteFor(shortcut.color);
                  return (
                    <button
                      key={shortcut.label}
                      type="button"
                      onClick={() => go(shortcut.target)}
                      className="flex flex-col items-center gap-1.5 rounded-2xl border-[1.5px] border-[var(--ink)] py-3.5 font-black transition-transform active:scale-95"
                      style={{
                        background: palette.tint,
                        color: "var(--ink)",
                        boxShadow: "3px 3px 0 0 rgba(29,42,61,.85)",
                        minHeight: 72,
                      }}
                    >
                      <span style={{ color: palette.hex }}>{shortcut.icon}</span>
                      <span className="text-sm">{shortcut.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
    </LangContext.Provider>
  );
}

function DockButton({
  label,
  icon,
  active,
  onClick,
}: {
  label: string;
  icon: ReactNode;
  active: boolean;
  onClick: () => void;
}) {
  const { t } = useLang();
  return (
    <button
      type="button"
      aria-label={fill(t.openSection, { label })}
      aria-current={active ? "page" : undefined}
      onClick={onClick}
      className="flex flex-1 flex-col items-center gap-0.5 rounded-3xl px-1 py-2 transition-all active:scale-95"
      style={{
        color: active ? "#fdf6ea" : "rgba(253,246,234,.55)",
        background: active ? "rgba(255,107,74,.9)" : "transparent",
        minHeight: 52,
      }}
    >
      {icon}
      <span className="text-[10px] font-black uppercase tracking-widest">{label}</span>
    </button>
  );
}
