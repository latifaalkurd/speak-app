// All practice situations live here. To add a new one, copy an entry and change it.
// `role`, `goal`, `opener` and `words` are in English (they go to the AI).
// `title`, `desc`, `roleAr` are in Arabic (they show in the app).

export type Scenario = {
  id: string;
  group: "daily" | "g10" | "g11" | "g12";
  tag: string; // small label on the card
  title: string;
  desc: string;
  roleAr: string;
  role: string;
  goal: string;
  opener: string;
  words?: string[];
  // Only for textbook conversations (English for Palestine):
  grade?: 10 | 11 | 12;
  unit?: number;
  lesson?: string; // e.g. "Reading", "Listening", "Speaking task"
  grammar?: string; // the unit's grammar point, in English, e.g. "used to / be used to"
};

export const SCENARIOS: Scenario[] = [
  // ---------- Daily life ----------
  {
    id: "cafe",
    group: "daily",
    tag: "حياة يومية",
    title: "طلب في كافيه",
    desc: "اطلب مشروبك وشي تاكله، واسأل عن السعر.",
    roleAr: "زقزوق، موظف في كافيه",
    role: "Zaqzooq, a friendly café worker",
    goal: "order a drink and a snack, ask the price, and pay",
    opener: "Hi there! Welcome to Sunrise Café. What can I get for you today?",
  },
  {
    id: "directions",
    group: "daily",
    tag: "حياة يومية",
    title: "تسأل عن الطريق",
    desc: "أنت بمدينة جديدة وبدك توصل للمتحف.",
    roleAr: "زقزوق، واحد من أهل البلد",
    role: "Zaqzooq, a helpful local person on the street",
    goal: "ask how to get to the city museum, understand the directions, and say thank you",
    opener: "Hey, you look a little lost. Can I help you find something?",
  },
  {
    id: "new-friend",
    group: "daily",
    tag: "حياة يومية",
    title: "تتعرف على صديق جديد",
    desc: "عرّف عن حالك: اسمك، من وين، وشو بتحب تعمل.",
    roleAr: "زقزوق، طالب في دورة صيفية",
    role: "Zaqzooq, a friendly student at a summer course",
    goal: "introduce yourself, say where you are from, and talk about hobbies",
    opener: "Hi! I'm Zaqzooq. I don't think we've met. What's your name?",
  },
  {
    id: "clothes",
    group: "daily",
    tag: "حياة يومية",
    title: "تشتري ملابس",
    desc: "بدك جاكيت بمقاس ولون معين، واسأل إذا في خصم.",
    roleAr: "زقزوق، بيّاع في محل ملابس",
    role: "Zaqzooq, a shop assistant in a clothes shop",
    goal: "find a jacket in the right size and colour, try it on, and ask about a discount",
    opener: "Hello! Are you looking for anything special today?",
  },
  {
    id: "pharmacy",
    group: "daily",
    tag: "حياة يومية",
    title: "في الصيدلية",
    desc: "عندك صداع وزكام، احكي للصيدلي شو بتحس.",
    roleAr: "زقزوق، صيدلاني",
    role: "Zaqzooq, a kind pharmacist",
    goal: "describe a headache and a cold, understand how to take the medicine",
    opener: "Good morning! How can I help you? Are you feeling okay?",
  },
  {
    id: "restaurant-call",
    group: "daily",
    tag: "حياة يومية",
    title: "تحجز طاولة بالتلفون",
    desc: "احجز طاولة لعيلتك: اليوم، الساعة، وعدد الأشخاص.",
    roleAr: "زقزوق، موظف في مطعم",
    role: "Zaqzooq, a restaurant employee answering the phone",
    goal: "book a table: give the day, time, number of people and your name",
    opener: "Good evening, Olive Tree Restaurant. How can I help you?",
  },
  {
    id: "airport",
    group: "daily",
    tag: "حياة يومية",
    title: "في المطار",
    desc: "عند مكتب السفر: جوازك، شنطتك، ورقم البوابة.",
    roleAr: "زقزوق، موظف في المطار",
    role: "Zaqzooq, an airline check-in agent at the airport",
    goal: "check in for a flight, answer questions about bags, and ask about the gate",
    opener: "Good morning! Can I see your passport, please? Where are you flying today?",
  },
  {
    id: "hotel",
    group: "daily",
    tag: "حياة يومية",
    title: "في الفندق",
    desc: "توصل الفندق، تسجّل دخول، وتسأل عن الواي فاي والفطور.",
    roleAr: "زقزوق، موظف استقبال",
    role: "Zaqzooq, a hotel receptionist",
    goal: "check in to the hotel and ask about wifi and breakfast time",
    opener: "Welcome to the Grand Hotel! Do you have a reservation?",
  },

  // ---------- English for Palestine, Grade 12 ----------
  {
    id: "g12-u1",
    group: "g12",
    grade: 12,
    unit: 1,
    tag: "من كتابك · الوحدة 1",
    title: "أول يوم في الجامعة",
    desc: "تعرّف على زميل جديد واحكي عن اهتماماتك.",
    roleAr: "زقزوق، طالب جديد من بلد ثاني",
    role: "Zaqzooq, a new university student from another country",
    goal: "introduce yourself, talk about what you will study and your hobbies",
    opener: "Hi! Is this your first day too? What are you going to study?",
    words: ["get used to", "confident", "like-minded", "participate in", "comfort zone"],
  },
  {
    id: "g12-u2",
    group: "g12",
    grade: 12,
    unit: 2,
    tag: "من كتابك · الوحدة 2",
    title: "صديق متوتر قبل الامتحانات",
    desc: "صاحبك خايف من التوجيهي. تبادلوا نصائح وتنظيم الوقت.",
    roleAr: "زقزوق، صاحبك المتوتر",
    role: "Zaqzooq, a classmate who feels stressed before the Tawjihi exams",
    goal: "share advice about stress and managing study time",
    opener: "I can't sleep, there's so much to revise. How do you deal with the stress?",
    words: ["revise", "priority", "persevere", "patient", "reward"],
  },
  {
    id: "g12-u3",
    group: "g12",
    grade: 12,
    unit: 3,
    tag: "من كتابك · الوحدة 3",
    title: "موقف مضحك صار معك",
    desc: "احكي لصاحبك عن صدفة غريبة أو موقف مضحك.",
    roleAr: "زقزوق، صاحبك اللي بحب القصص",
    role: "Zaqzooq, a friend who loves funny stories",
    goal: "tell a short story about a funny thing or a strange coincidence that happened to you",
    opener: "Guess who I ran into yesterday! Has anything funny happened to you lately?",
    words: ["coincidence", "run into", "misunderstanding", "turn out", "keep in touch"],
  },
  {
    id: "g12-u4",
    group: "g12",
    grade: 12,
    unit: 4,
    tag: "من كتابك · الوحدة 4",
    title: "هل إحنا مدمنين على الموبايل؟",
    desc: "طالب بعمل استبيان عن الموبايل ووسائل التواصل.",
    roleAr: "زقزوق، طالب بعمل استبيان",
    role: "Zaqzooq, a student doing a school questionnaire about phones and social media",
    goal: "answer questions about how you use your phone and social media, and give your opinion",
    opener: "Can I ask you a few questions for my school questionnaire? How many hours a day are you online?",
    words: ["addicted to", "network", "remote", "trend", "will probably"],
  },
  {
    id: "g12-u5",
    group: "g12",
    grade: 12,
    unit: 5,
    tag: "من كتابك · الوحدة 5",
    title: "وظيفة أحلامك",
    desc: "احكي عن الشغل اللي بتحلم فيه واسأل عن تدريب صيفي.",
    roleAr: "زقزوق، مرشد مهني",
    role: "Zaqzooq, a careers advisor",
    goal: "talk about your dream job and why you like it, then ask about a summer internship",
    opener: "So, what's your dream job? Why does it appeal to you?",
    words: ["make a living", "prospects", "job security", "stage fright", "worth"],
  },
  {
    id: "g12-u6",
    group: "g12",
    grade: 12,
    unit: 6,
    tag: "من كتابك · الوحدة 6",
    title: "فكرة مشروع صغير",
    desc: "اشرح فكرة مشروعك لصاحبك اللي بده يشاركك.",
    roleAr: "زقزوق، صاحبك المتردد اللي بسأل كثير",
    role: "Zaqzooq, a careful friend who might join your small business",
    goal: "explain your small business idea and answer questions about it",
    opener: "I heard you want to start a small business. What's the idea?",
    words: ["marketing", "run a business", "lack", "attempt", "currently"],
  },
  {
    id: "g12-u7",
    group: "g12",
    grade: 12,
    unit: 7,
    tag: "من كتابك · الوحدة 7",
    title: "مباراة امبارح",
    desc: "نقاش عن مباراة كرة قدم ورواتب اللاعبين.",
    roleAr: "زقزوق، مشجع رياضي متحمس",
    role: "Zaqzooq, an excited football fan",
    goal: "talk about last night's match, give your opinion on players' salaries, and mention something you regret",
    opener: "Did you watch the match last night? Do you think players earn too much?",
    words: ["promising", "amateur", "I wish I had", "should have", "astonishing"],
  },
  {
    id: "g12-u8",
    group: "g12",
    grade: 12,
    unit: 8,
    tag: "من كتابك · الوحدة 8",
    title: "زائر أجنبي في فلسطين",
    desc: "عرّفه على عاداتنا واحكيله عن أول يوم إلك بالمدرسة.",
    roleAr: "زقزوق، زائر أجنبي",
    role: "Zaqzooq, a foreign visitor in his first week in Palestine",
    goal: "explain Palestinian life and traditions, and talk about your first day at school",
    opener: "It's my first week here. What should I know about life and traditions in Palestine?",
    words: ["accustomed to", "accent", "fluent", "essential", "used to"],
  },
];

export function getScenario(id: string): Scenario | undefined {
  return SCENARIOS.find((s) => s.id === id);
}

/** Conversations of one textbook unit. */
export function unitScenarios(grade: number, unit: number): Scenario[] {
  return SCENARIOS.filter((s) => s.grade === grade && s.unit === unit);
}

/** Where the "back" button of a conversation should go. */
export function backHref(s: Scenario): string {
  return s.grade && s.unit ? `/book/${s.grade}/${s.unit}` : "/";
}
