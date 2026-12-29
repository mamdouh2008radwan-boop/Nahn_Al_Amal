(function (window) {
  'use strict';

  const VOCAB_GROUPS = [
  {
    "id": 1,
    "titleAr": "المجموعة 1: الإيميلات الرسمية وشبه الرسمية وإطار CRAFT",
    "titleEn": "Formal & Semi-Formal Emails & AI Prompting",
    "descAr": "30 كلمة ومصطلحاً أساسياً من Unit 2.5 وإصلاح الإيميلات ونبرة الرسمية",
    "accent": "#00f0ff",
    "gateScore": 45
  },
  {
    "id": 2,
    "titleAr": "المجموعة 2: كتابة السيرة الذاتية وأنظمة ATS",
    "titleEn": "CV Writing, ATS & Engineering Recruitment",
    "descAr": "30 مصطلحاً هندسياً وتقنياً لكتابة CV احترافي وتجاوز بوابة الـ ATS",
    "accent": "#38bdf8",
    "gateScore": 45
  },
  {
    "id": 3,
    "titleAr": "المجموعة 3: أفعال الإنجاز القوية وخطاب التغطية",
    "titleEn": "High-Impact Action Verbs & Cover Letters",
    "descAr": "30 فعل حركة هندسياً ومصطلحاً لكتابة Cover Letter مقنع وخالٍ من الأخطاء",
    "accent": "#a855f7",
    "gateScore": 45
  },
  {
    "id": 4,
    "titleAr": "المجموعة 4: إعداد لينكدإن ومقابلات العمل (STAR)",
    "titleEn": "LinkedIn Optimization & Job Interviews",
    "descAr": "30 مصطلحاً محورياً للظهور في بحث الريكروتر واجتياز المقابلات بمنهجية STAR",
    "accent": "#10b981",
    "gateScore": 45
  },
  {
    "id": 5,
    "titleAr": "المجموعة 5: التقييم البنّاء (Feedback) والأفعال المركبة",
    "titleEn": "Leadership Feedback & Essential Phrasal Verbs",
    "descAr": "30 تعبيراً وفعلًا مركباً (Phrasal Verbs) من Unit 8 وبقية وحدات المنهج",
    "accent": "#f59e0b",
    "gateScore": 45
  },
  {
    "id": 6,
    "titleAr": "المجموعة 6: استراتيجية الأعمال وPESTLE وعرض البيانات",
    "titleEn": "Business Strategy, PESTLE, Data & Luxury",
    "descAr": "30 مصطلحاً ومتلازمة من PEST وFood Industry وFairphone وLuxury والرسوم البيانية",
    "accent": "#f43f5e",
    "gateScore": 45
  }
];

  const VOCAB_WORDS = [
  {
    "id": 1,
    "group": 1,
    "word": "Subject line",
    "pos": "Noun",
    "level": "B1+",
    "enDef": "The short title of an email stating its exact topic and purpose",
    "arMeaning": "عنوان الإيميل",
    "example": "A clear subject line includes the event name, day, and exact time.",
    "examCue": "S_______ l___ (Block #1 of any formal email)",
    "collocations": [
      "clear subject line",
      "vague subject line"
    ]
  },
  {
    "id": 2,
    "group": 1,
    "word": "Recipient",
    "pos": "Noun",
    "level": "B2",
    "enDef": "The person who receives an email, letter, or message",
    "arMeaning": "المُستلِم / المُرسل إليه",
    "example": "Always address the recipient formally using Dear Mr./Ms./Dr. + Surname.",
    "examCue": "R________ (Who receives your email)",
    "collocations": [
      "email recipient",
      "intended recipient"
    ]
  },
  {
    "id": 3,
    "group": 1,
    "word": "Salutation",
    "pos": "Noun",
    "level": "B2",
    "enDef": "The formal opening greeting at the start of an email or letter",
    "arMeaning": "التحية الافتتاحية",
    "example": "Begin a formal email with a polite salutation such as Dear Ms. Nabil.",
    "examCue": "S_________ / Greeting (Block #2)",
    "collocations": [
      "formal salutation",
      "appropriate salutation"
    ]
  },
  {
    "id": 4,
    "group": 1,
    "word": "Purpose",
    "pos": "Noun",
    "level": "B1+",
    "enDef": "The clear reason why you are writing, stated in the first 1-2 sentences",
    "arMeaning": "الغرض من الرسالة",
    "example": "State your purpose directly: I am writing to confirm my interview.",
    "examCue": "P______ (Block #3 of a formal email)",
    "collocations": [
      "opening purpose",
      "clear purpose"
    ]
  },
  {
    "id": 5,
    "group": 1,
    "word": "Call to action",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "The exact next step or response you want the reader to take",
    "arMeaning": "طلب الإجراء المطلوب",
    "example": "Include a polite call to action such as Please let me know if I need to bring my portfolio.",
    "examCue": "C___ t_ a_____ (CTA — Block #5)",
    "collocations": [
      "clear call to action",
      "polite call to action"
    ]
  },
  {
    "id": 6,
    "group": 1,
    "word": "Closing line",
    "pos": "Noun",
    "level": "B1+",
    "enDef": "The polite sign-off phrase right before your signature",
    "arMeaning": "عبارة الختام",
    "example": "Use Kind regards or Best regards as a formal closing line.",
    "examCue": "C______ l___ (Block #6 before signature)",
    "collocations": [
      "formal closing line",
      "professional closing"
    ]
  },
  {
    "id": 7,
    "group": 1,
    "word": "Signature",
    "pos": "Noun",
    "level": "B1+",
    "enDef": "Your full name, title/position, and contact details at the end of an email",
    "arMeaning": "التوقيع المهني",
    "example": "Never leave a placeholder like [Your Name] in your email signature.",
    "examCue": "S________ (Block #7 — Full name + title + phone)",
    "collocations": [
      "email signature",
      "professional signature"
    ]
  },
  {
    "id": 8,
    "group": 1,
    "word": "Register",
    "pos": "Noun",
    "level": "B2",
    "enDef": "The level of formality and language style appropriate for a specific audience",
    "arMeaning": "مستوى الرسمية / السجل اللغوي",
    "example": "Using slang like lol and u breaks the formal register required with professors.",
    "examCue": "R_______ (Formal vs. Semi-formal vs. Informal)",
    "collocations": [
      "formal register",
      "distinguish register"
    ]
  },
  {
    "id": 9,
    "group": 1,
    "word": "Tone",
    "pos": "Noun",
    "level": "B1+",
    "enDef": "The attitude, voice, and emotional style conveyed in writing",
    "arMeaning": "النبرة / الأسلوب",
    "example": "Maintain a polite, respectful tone even when declining an invitation.",
    "examCue": "T___ (The 'T' in CRAFT prompting)",
    "collocations": [
      "formal tone",
      "professional tone",
      "abrupt tone"
    ]
  },
  {
    "id": 10,
    "group": 1,
    "word": "Concise",
    "pos": "Adjective",
    "level": "B2",
    "enDef": "Short, direct, and expressing key information without unnecessary words",
    "arMeaning": "موجز ومختصر بدقة",
    "example": "Formal business emails must be polite yet concise, avoiding robotic fluff.",
    "examCue": "C______ (Opposite of overly long/wordy)",
    "collocations": [
      "concise language",
      "clear and concise"
    ]
  },
  {
    "id": 11,
    "group": 1,
    "word": "Vague",
    "pos": "Adjective",
    "level": "B2",
    "enDef": "Unclear, unspecific, and lacking concrete details or topics",
    "arMeaning": "غامض / غير محدد",
    "example": "Delete subject lines like 'Regarding the Matter We Discussed' because they are too vague.",
    "examCue": "V____ (Why 'Meeting' or 'Document' gets deleted)",
    "collocations": [
      "vague subject line",
      "vague claim"
    ]
  },
  {
    "id": 12,
    "group": 1,
    "word": "Cluttered",
    "pos": "Adjective",
    "level": "B2",
    "enDef": "Messy and crowded with unnecessary text, chains, or symbols",
    "arMeaning": "مزدحم وفوضوي",
    "example": "A subject line like 're: re: fwd: FWD:' looks cluttered and unprofessional.",
    "examCue": "C________ (Describes messy forwarded email chains)",
    "collocations": [
      "cluttered chain",
      "cluttered layout"
    ]
  },
  {
    "id": 13,
    "group": 1,
    "word": "Hype",
    "pos": "Noun",
    "level": "B2",
    "enDef": "Exaggerated language or excess punctuation that makes an email look like spam",
    "arMeaning": "مبالغة دعائية / تهويل",
    "example": "Subject lines full of hype like 'URGENT!!! You Won't Believe This' get deleted immediately.",
    "examCue": "H___ + excess punctuation = spam",
    "collocations": [
      "marketing hype",
      "avoid hype"
    ]
  },
  {
    "id": 14,
    "group": 1,
    "word": "Delighted",
    "pos": "Adjective",
    "level": "B2",
    "enDef": "Very pleased and honored (used in formal invitations and acceptances)",
    "arMeaning": "مسرور جداً / يُسعدنا (رسمي)",
    "example": "I would be delighted to accept your invitation to the corporate summit.",
    "examCue": "D________ (Formal marker in F vs. SF questions)",
    "collocations": [
      "delighted to invite",
      "delighted to accept"
    ]
  },
  {
    "id": 15,
    "group": 1,
    "word": "Unable to attend",
    "pos": "Phrase",
    "level": "B2",
    "enDef": "Formal expression meaning you cannot come to an event or meeting",
    "arMeaning": "غير قادر على الحضور (رسمي)",
    "example": "I am afraid that I will be unable to attend tomorrow's workshop.",
    "examCue": "U_____ t_ a_____ (Formal equivalent of 'can't make it')",
    "collocations": [
      "unable to attend",
      "regret being unable to attend"
    ]
  },
  {
    "id": 16,
    "group": 1,
    "word": "Make other arrangements",
    "pos": "Phrase",
    "level": "B2",
    "enDef": "Formal way to decline because you already have another commitment",
    "arMeaning": "لديه ارتباطات أخرى مسبقة",
    "example": "Unfortunately, I have already made other arrangements for Thursday.",
    "examCue": "m___ o____ a___________ (Formal decline phrase)",
    "collocations": [
      "already made other arrangements"
    ]
  },
  {
    "id": 17,
    "group": 1,
    "word": "Take someone's place",
    "pos": "Phrase",
    "level": "B1+",
    "enDef": "To attend an event or perform a role on behalf of someone else",
    "arMeaning": "ينوب عن شخص / يحل محله",
    "example": "Although Mr. Tarek is unable to attend, Ms. Nada will be happy to take his place.",
    "examCue": "t___ h__ p____ (Formal delegation phrase)",
    "collocations": [
      "happy to take his place"
    ]
  },
  {
    "id": 18,
    "group": 1,
    "word": "Locate",
    "pos": "Verb",
    "level": "B2",
    "enDef": "Formal verb meaning to find a missing file, document, or item",
    "arMeaning": "يعثر على / يحدد موقع",
    "example": "Unfortunately, I am unable to locate the copy of the final assignment document.",
    "examCue": "L_____ (Formal upgrade for 'can't find')",
    "collocations": [
      "locate a document",
      "unable to locate"
    ]
  },
  {
    "id": 19,
    "group": 1,
    "word": "In advance",
    "pos": "Phrase",
    "level": "B1+",
    "enDef": "Before a specific time, meeting, or event occurs",
    "arMeaning": "مُقدَّماً / مسبقاً",
    "example": "I wanted to let you know about Thursday's social in advance.",
    "examCue": "i_ a______ (Used in polite notifications)",
    "collocations": [
      "thank you in advance",
      "notify in advance"
    ]
  },
  {
    "id": 20,
    "group": 1,
    "word": "Confirm",
    "pos": "Verb",
    "level": "B1+",
    "enDef": "To officially verify or agree on a date, time, or appointment",
    "arMeaning": "يُؤكّد رسمياً",
    "example": "I am writing to confirm my interview for the Digital Marketing Coordinator role.",
    "examCue": "C______ (Common formal email purpose verb)",
    "collocations": [
      "confirm attendance",
      "interview confirmation"
    ]
  },
  {
    "id": 21,
    "group": 1,
    "word": "Anticipated absence",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "Expected or planned non-attendance at a lecture or meeting",
    "arMeaning": "غياب متوقَّع",
    "example": "Inform your professor politely before any anticipated absence.",
    "examCue": "a__________ a______ (From Email Detective #3)",
    "collocations": [
      "excuse my absence",
      "anticipated absence"
    ]
  },
  {
    "id": 22,
    "group": 1,
    "word": "Adverse impact",
    "pos": "Noun Phrase",
    "level": "C1",
    "enDef": "A harmful, negative effect on academic or business performance",
    "arMeaning": "تأثير سلبي / ضار",
    "example": "I will review all lecture notes so my absence has no adverse impact on my performance.",
    "examCue": "a______ i_____ (Formal C1 collocation)",
    "collocations": [
      "have an adverse impact on"
    ]
  },
  {
    "id": 23,
    "group": 1,
    "word": "Inconvenience",
    "pos": "Noun",
    "level": "B2",
    "enDef": "Trouble, difficulty, or disruption caused to another person",
    "arMeaning": "إزعاج / مضايقة",
    "example": "I sincerely apologize for any inconvenience my absence may cause.",
    "examCue": "I____________ (Standard formal apology noun)",
    "collocations": [
      "apologize for any inconvenience",
      "cause inconvenience"
    ]
  },
  {
    "id": 24,
    "group": 1,
    "word": "CRAFT Framework",
    "pos": "Noun",
    "level": "B2",
    "enDef": "AI prompt structure: Context, Role, Action, Format, Tone",
    "arMeaning": "إطار صياغة أوامر AI (CRAFT)",
    "example": "Use the CRAFT framework to refine generic AI prompts into clear business emails.",
    "examCue": "C____ = Context, Role, Action, Format, Tone",
    "collocations": [
      "CRAFT prompting",
      "5 CRAFT blocks"
    ]
  },
  {
    "id": 25,
    "group": 1,
    "word": "Context",
    "pos": "Noun",
    "level": "B1+",
    "enDef": "Essential background details that help an AI or reader understand the situation",
    "arMeaning": "السياق والخلفية",
    "example": "The 'C' in CRAFT stands for Context—giving the exact event and audience details.",
    "examCue": "C______ (First letter of CRAFT)",
    "collocations": [
      "essential context",
      "provide context"
    ]
  },
  {
    "id": 26,
    "group": 1,
    "word": "Generic",
    "pos": "Adjective",
    "level": "B2",
    "enDef": "Too general, robotic, and lacking real personal or event-specific details",
    "arMeaning": "عام / نمطي غير مخصص",
    "example": "Always edit AI-generated emails so they do not sound generic or robotic.",
    "examCue": "G______ (Flaw of unedited AI emails)",
    "collocations": [
      "too generic",
      "generic phrasing"
    ]
  },
  {
    "id": 27,
    "group": 1,
    "word": "Personalize",
    "pos": "Verb",
    "level": "B2",
    "enDef": "To tailor and adapt a message with real details so it sounds authentic",
    "arMeaning": "يُخصِّص الرسالة لتبدو حقيقية",
    "example": "Revise and personalize your AI draft with real event dates and your own name.",
    "examCue": "P__________ (Final step after AI drafting)",
    "collocations": [
      "personalize an email",
      "personalization"
    ]
  },
  {
    "id": 28,
    "group": 1,
    "word": "Placeholder",
    "pos": "Noun",
    "level": "B2",
    "enDef": "Temporary bracketed text like [Your Name] that must be replaced before sending",
    "arMeaning": "نص مؤقت يجب استبداله",
    "example": "Leaving [Your Name] at the end of an email is a classic unedited-AI mistake.",
    "examCue": "P__________ (Error in Email Detective #3)",
    "collocations": [
      "replace placeholders",
      "empty placeholder"
    ]
  },
  {
    "id": 29,
    "group": 1,
    "word": "Can't make it",
    "pos": "Phrase",
    "level": "B1+",
    "enDef": "Semi-formal expression meaning you are unable to attend an event",
    "arMeaning": "لن أتمكن من الحضور (شبه رسمي)",
    "example": "I'm afraid I can't make it on Thursday—see you next week!",
    "examCue": "c__'t m___ i_ (Always SF in F vs. SF questions!)",
    "collocations": [
      "I'm afraid I can't make it"
    ]
  },
  {
    "id": 30,
    "group": 1,
    "word": "Kind regards",
    "pos": "Phrase",
    "level": "B1+",
    "enDef": "Standard polite formal sign-off suitable for business and academic emails",
    "arMeaning": "مع أطيب التحيات (رسمي)",
    "example": "Close formal emails to managers or professors with Kind regards or Best regards.",
    "examCue": "K___ r______ (Formal; vs. All the best = SF)",
    "collocations": [
      "Kind regards",
      "Best regards"
    ]
  },
  {
    "id": 31,
    "group": 2,
    "word": "ATS",
    "pos": "Acronym",
    "level": "B2",
    "enDef": "Applicant Tracking System—software that scans, filters, and ranks CVs by keywords",
    "arMeaning": "نظام تتبع وفرز المتقدمين",
    "example": "Most engineering companies use ATS software to filter CVs before a human sees them.",
    "examCue": "A__ = Applicant Tracking System",
    "collocations": [
      "ATS-friendly CV",
      "ATS parsing",
      "pass the ATS"
    ]
  },
  {
    "id": 32,
    "group": 2,
    "word": "CV Gatekeeper",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "Automated software filter deciding which top 10%-20% of CVs reach a human recruiter",
    "arMeaning": "البوابة الآلية لفرز السير",
    "example": "Understanding the CV gatekeeper helps you include exact technical keywords.",
    "examCue": "C_ G_________ (Filters 80-90% of CVs)",
    "collocations": [
      "automated gatekeeper"
    ]
  },
  {
    "id": 33,
    "group": 2,
    "word": "Recruiter",
    "pos": "Noun",
    "level": "B1+",
    "enDef": "A hiring specialist who screens applications and selects candidates for interviews",
    "arMeaning": "مسؤول التوظيف",
    "example": "Recruiters spend an average of only 6 seconds on an initial CV scan.",
    "examCue": "R________ (6-second initial scan rule)",
    "collocations": [
      "technical recruiter",
      "hiring manager"
    ]
  },
  {
    "id": 34,
    "group": 2,
    "word": "Professional Profile",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "Focused 3-4 line summary at the top of a CV highlighting specialization and value offered",
    "arMeaning": "الملخص المهني (بديل الهدف)",
    "example": "Use a Professional Profile instead of an outdated Career Objective.",
    "examCue": "P___________ P______ (Replaces Career Objective)",
    "collocations": [
      "Professional Profile",
      "Career Profile Summary"
    ]
  },
  {
    "id": 35,
    "group": 2,
    "word": "Career Objective",
    "pos": "Noun Phrase",
    "level": "B1+",
    "enDef": "Outdated CV intro focusing only on what the applicant wants (salary/learning)—avoid it",
    "arMeaning": "الهدف الوظيفي (أسلوب قديم)",
    "example": "Rami's Career Objective sounded like a wish-list rather than an engineering pitch.",
    "examCue": "C_____ O________ (Exam trap: avoid on modern CVs)",
    "collocations": [
      "avoid Career Objective"
    ]
  },
  {
    "id": 36,
    "group": 2,
    "word": "Reverse-chronological",
    "pos": "Adjective",
    "level": "B2",
    "enDef": "Ordered from the most recent date backward to the oldest experience",
    "arMeaning": "بترتيب زمني عكسي (الأحدث فالأقدم)",
    "example": "List your 2025 role above your 2024 and 2023 internships in reverse-chronological order.",
    "examCue": "R______-c____________ (Key rule for CV Q2 ordering!)",
    "collocations": [
      "reverse-chronological order"
    ]
  },
  {
    "id": 37,
    "group": 2,
    "word": "Quantified result",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "A measurable achievement backed by specific numbers, percentages, or scores",
    "arMeaning": "نتيجة مُقاسة بالأرقام",
    "example": "Pair every CV action verb with a quantified result like 'achieving a 96.7% F1-score'.",
    "examCue": "Q_________ r_____ / Metric",
    "collocations": [
      "quantified metric",
      "measurable outcome"
    ]
  },
  {
    "id": 38,
    "group": 2,
    "word": "Action verb",
    "pos": "Noun Phrase",
    "level": "B1+",
    "enDef": "A strong past-tense verb showing ownership and impact (Engineered, Deployed, Grew)",
    "arMeaning": "فعل حركة وإنجاز قوي",
    "example": "Start every CV bullet point with a strong past-tense action verb and never use 'I'.",
    "examCue": "A_____ v___ (Worth 1/3 marks in CV bullet rubric)",
    "collocations": [
      "strong action verb",
      "past-tense action verb"
    ]
  },
  {
    "id": 39,
    "group": 2,
    "word": "Passive language",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "Weak duty-based wording such as 'was responsible for' or 'my duties included'",
    "arMeaning": "لغة سلبية تصف الواجب لا الإنجاز",
    "example": "Replace passive language like 'helped fix bugs when asked' with active achievements.",
    "examCue": "P______ l_______ (Error in ATS Nightmare activity)",
    "collocations": [
      "passive labels",
      "duty-focused language"
    ]
  },
  {
    "id": 40,
    "group": 2,
    "word": "Scan-ability",
    "pos": "Noun",
    "level": "B2",
    "enDef": "How effortlessly a busy recruiter can spot roles, dates, and impact in seconds",
    "arMeaning": "سهولة المسح البصري السريع",
    "example": "Clean spacing, bold titles, and short bullets dramatically improve CV scan-ability.",
    "examCue": "S___-a______ (Beats walls of text)",
    "collocations": [
      "visual scan-ability"
    ]
  },
  {
    "id": 41,
    "group": 2,
    "word": "Wall of text",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "A dense, unbroken paragraph block that discourages recruiters from reading a CV",
    "arMeaning": "كتلة نصية كثيفة مُنفّرة",
    "example": "Use 1-to-2-line bullet points instead of a wall of text in your experience section.",
    "examCue": "W___ o_ t___ (CV formatting flaw)",
    "collocations": [
      "avoid walls of text"
    ]
  },
  {
    "id": 42,
    "group": 2,
    "word": "Bias",
    "pos": "Noun",
    "level": "B2",
    "enDef": "Unfair prejudice; omitting DOB, marital status, and nationality prevents hiring bias",
    "arMeaning": "تحيّز في التوظيف",
    "example": "Modern ATS-friendly CVs omit personal data to prevent bias and save space.",
    "examCue": "B___ (Why DOB & marital status are removed)",
    "collocations": [
      "prevent bias",
      "unconscious bias"
    ]
  },
  {
    "id": 43,
    "group": 2,
    "word": "Marital status",
    "pos": "Noun Phrase",
    "level": "B1+",
    "enDef": "Whether a candidate is single or married—must be removed from modern CVs",
    "arMeaning": "الحالة الاجتماعية",
    "example": "Details such as Date of Birth, Marital Status, and Nationality should be excluded.",
    "examCue": "M______ s_____ (True/False Q1 trap)",
    "collocations": [
      "remove marital status"
    ]
  },
  {
    "id": 44,
    "group": 2,
    "word": "Customized URL",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "A clean, personalized web link like linkedin.com/in/your-name in your CV header",
    "arMeaning": "رابط مخصص واحترافي",
    "example": "Adding a customized LinkedIn URL to your CV header is good professional practice.",
    "examCue": "C_________ U__ (True in Revision Sheet Q1)",
    "collocations": [
      "customized LinkedIn URL"
    ]
  },
  {
    "id": 45,
    "group": 2,
    "word": "Keywords",
    "pos": "Noun",
    "level": "B1+",
    "enDef": "Exact technical tools, skills, and terms from the job advert scanned by ATS",
    "arMeaning": "كلمات مفتاحية تقنية",
    "example": "Mirror exact keywords from the job advert such as Python, SQL, Canva, or Google Analytics.",
    "examCue": "K_______ (Tested directly in Revision Sheet Q3a)",
    "collocations": [
      "ATS keywords",
      "technical keywords"
    ]
  },
  {
    "id": 46,
    "group": 2,
    "word": "Tailored",
    "pos": "Adjective",
    "level": "B2",
    "enDef": "Customized specifically to match the requirements of one target job advert",
    "arMeaning": "مُفصَّل ومُخصَّص للوظيفة",
    "example": "Submit a tailored CV and cover letter rather than sending the same generic file everywhere.",
    "examCue": "T_______ (Tailored CV & Cover Letter)",
    "collocations": [
      "tailored resume",
      "tailored cover letter"
    ]
  },
  {
    "id": 47,
    "group": 2,
    "word": "Vacancy",
    "pos": "Noun",
    "level": "B2",
    "enDef": "An open, available job or internship position at a company",
    "arMeaning": "وظيفة شاغرة",
    "example": "Read every requirement in the internship vacancy before selecting your CV keywords.",
    "examCue": "V______ (Open job position)",
    "collocations": [
      "job vacancy",
      "fill a vacancy"
    ]
  },
  {
    "id": 48,
    "group": 2,
    "word": "Track record",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "A proven history of past achievements and reliable performance",
    "arMeaning": "سجل حافل بالإنجازات",
    "example": "Soliman highlighted his proven track record in engineering predictive ML models.",
    "examCue": "T____ r_____ (Strong Professional Profile phrase)",
    "collocations": [
      "proven track record"
    ]
  },
  {
    "id": 49,
    "group": 2,
    "word": "Hands-on experience",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "Practical, real-world experience gained by actually building or operating systems",
    "arMeaning": "خبرة عملية تطبيقية",
    "example": "Computer Engineering students gain hands-on experience through hardware and coding projects.",
    "examCue": "H____-o_ e_________ (Stronger than 'I know some coding')",
    "collocations": [
      "hands-on technical experience"
    ]
  },
  {
    "id": 50,
    "group": 2,
    "word": "Adept at",
    "pos": "Adjective Phrase",
    "level": "C1",
    "enDef": "Highly skilled and proficient in performing complex tasks",
    "arMeaning": "بارع / ماهر جداً في",
    "example": "Adept at transforming complex sensor datasets into actionable engineering solutions.",
    "examCue": "A____ a_ (+ verb-ing)",
    "collocations": [
      "adept at solving",
      "adept at transforming"
    ]
  },
  {
    "id": 51,
    "group": 2,
    "word": "Actionable",
    "pos": "Adjective",
    "level": "B2",
    "enDef": "Practical, specific, and ready to be implemented directly to solve a problem",
    "arMeaning": "عملي وقابل للتنفيذ",
    "example": "Turn raw datasets into actionable business insights and clear engineering fixes.",
    "examCue": "A_________ (Used in CV summary & feedback)",
    "collocations": [
      "actionable solutions",
      "actionable steps"
    ]
  },
  {
    "id": 52,
    "group": 2,
    "word": "Parsing",
    "pos": "Noun",
    "level": "B2",
    "enDef": "How ATS software automatically reads and extracts structured text from a CV",
    "arMeaning": "قراءة وتحليل النص آلياً",
    "example": "Emojis, fancy graphics, and complex multi-column tables break ATS parsing.",
    "examCue": "P______ (Why engineering CVs stay emoji-free)",
    "collocations": [
      "ATS parsing",
      "break parsing"
    ]
  },
  {
    "id": 53,
    "group": 2,
    "word": "Interdisciplinary",
    "pos": "Adjective",
    "level": "B2",
    "enDef": "Involving collaboration across multiple academic or engineering specializations",
    "arMeaning": "متعدد التخصصات",
    "example": "Collaborated with a 5-member interdisciplinary team across mechanical and software subsystems.",
    "examCue": "I________________ t___ (From Corrected Robotics CV)",
    "collocations": [
      "interdisciplinary team"
    ]
  },
  {
    "id": 54,
    "group": 2,
    "word": "Agency",
    "pos": "Noun",
    "level": "C1",
    "enDef": "Taking active initiative and ownership over outcomes rather than waiting to be told",
    "arMeaning": "المبادرة وتحمّل المسؤولية",
    "example": "Action verbs like Engineered and Architected show agency and technical ownership.",
    "examCue": "A_____ / Ownership (Phase 3 CV rule)",
    "collocations": [
      "show agency and ownership"
    ]
  },
  {
    "id": 55,
    "group": 2,
    "word": "Latency",
    "pos": "Noun",
    "level": "B2",
    "enDef": "The delay between a system input and its response time",
    "arMeaning": "زمن الاستجابة / التأخير",
    "example": "Programmed Arduino C++ motor control, reducing response latency by 30%.",
    "examCue": "L______ (Quantified metric in Robotics CV)",
    "collocations": [
      "reduce response latency"
    ]
  },
  {
    "id": 56,
    "group": 2,
    "word": "Specificity",
    "pos": "Noun",
    "level": "B2",
    "enDef": "Naming exact tools and frameworks (PyTorch, SQL) instead of vague words ('coding')",
    "arMeaning": "الدقة والتحديد التقني",
    "example": "Technical specificity helps both ATS bots and hiring engineers trust your skills.",
    "examCue": "S__________ (Soliman vs. Rami comparison)",
    "collocations": [
      "technical specificity"
    ]
  },
  {
    "id": 57,
    "group": 2,
    "word": "Optional",
    "pos": "Adjective",
    "level": "B1+",
    "enDef": "Not mandatory; allowed to be included or left out based on preference",
    "arMeaning": "اختياري (غير إجباري)",
    "example": "Contact labels like 'E-mail:' and 'Phone:' are optional, NOT mandatory!",
    "examCue": "O_______ (Key False trap in Revision Sheet Q1 #5)",
    "collocations": [
      "optional labels",
      "optional action"
    ]
  },
  {
    "id": 58,
    "group": 2,
    "word": "Country code",
    "pos": "Noun Phrase",
    "level": "B1+",
    "enDef": "International dialing prefix such as +20 before an Egyptian phone number",
    "arMeaning": "كود الدولة الدولي",
    "example": "Formatting your number with an international country code (+20) makes it clear to global recruiters.",
    "examCue": "C______ c___ (+20 — True in Q1 #4)",
    "collocations": [
      "international country code"
    ]
  },
  {
    "id": 59,
    "group": 2,
    "word": "Competence",
    "pos": "Noun",
    "level": "B2",
    "enDef": "The proven ability and skill to perform a technical job effectively",
    "arMeaning": "الكفاءة والجدارة",
    "example": "A clean, structured layout immediately signals technical competence in 6 seconds.",
    "examCue": "C_________ (First impression insight)",
    "collocations": [
      "technical competence"
    ]
  },
  {
    "id": 60,
    "group": 2,
    "word": "Credentials",
    "pos": "Noun",
    "level": "B2",
    "enDef": "Official qualifications, degrees, and certifications proving your expertise",
    "arMeaning": "المؤهلات والشهادات الرسمية",
    "example": "Place verified certifications and degrees clearly in your Education and Certifications sections.",
    "examCue": "C__________ (Degrees + Certificates)",
    "collocations": [
      "academic credentials",
      "verified credentials"
    ]
  },
  {
    "id": 61,
    "group": 3,
    "word": "Engineered",
    "pos": "Verb",
    "level": "B2",
    "enDef": "Designed, built, and optimized a technical system or working solution",
    "arMeaning": "هندس / صمّم وبنى نظاماً",
    "example": "Engineered a credit card churn prediction system achieving a 96.7% F1-score.",
    "examCue": "E_________ (Top engineering action verb)",
    "collocations": [
      "engineered a system",
      "engineered a prototype"
    ]
  },
  {
    "id": 62,
    "group": 3,
    "word": "Architected",
    "pos": "Verb",
    "level": "C1",
    "enDef": "Designed the high-level structure of complex software, models, or systems",
    "arMeaning": "صمّم البنية المعمارية لـ",
    "example": "Architected ensemble classification models with hyperparameter tuning.",
    "examCue": "A__________ (Senior-level engineering verb)",
    "collocations": [
      "architected models",
      "architected a pipeline"
    ]
  },
  {
    "id": 63,
    "group": 3,
    "word": "Deployed",
    "pos": "Verb",
    "level": "B2",
    "enDef": "Launched and put a software application or AI model into real-world operation",
    "arMeaning": "نشر وشغّل نظاماً عملياً",
    "example": "Deployed a RAG-based QA agent linking real-time sensors with SQL databases.",
    "examCue": "D_______ (Moving code to live production)",
    "collocations": [
      "deployed an app",
      "deployed an AI agent"
    ]
  },
  {
    "id": 64,
    "group": 3,
    "word": "Implemented",
    "pos": "Verb",
    "level": "B2",
    "enDef": "Put an algorithm, feature, or technical plan into working execution",
    "arMeaning": "نفّذ وطبّق تقنياً",
    "example": "Implemented ARIMA time-series models, boosting baseline forecast accuracy by 9.7%.",
    "examCue": "I__________ (Core CS/Engineering verb)",
    "collocations": [
      "implemented algorithms",
      "implemented models"
    ]
  },
  {
    "id": 65,
    "group": 3,
    "word": "Orchestrated",
    "pos": "Verb",
    "level": "C1",
    "enDef": "Coordinated complex workflows, data pipelines, or multi-part systems smoothly",
    "arMeaning": "نسّق وأدار منظومة متكاملة",
    "example": "Orchestrated robust data workflows connecting relational SQL with vector databases.",
    "examCue": "O___________ (Managing complex connected pipelines)",
    "collocations": [
      "orchestrated workflows"
    ]
  },
  {
    "id": 66,
    "group": 3,
    "word": "Forecasted",
    "pos": "Verb",
    "level": "B2",
    "enDef": "Predicted future operational or business trends using historical data models",
    "arMeaning": "تنبّأ بالاتجاهات المستقبلية",
    "example": "Forecasted customer behavior patterns using LSTM neural network architectures.",
    "examCue": "F_________ (Data science & finance verb)",
    "collocations": [
      "forecasted trends",
      "forecasted demand"
    ]
  },
  {
    "id": 67,
    "group": 3,
    "word": "Segmented",
    "pos": "Verb",
    "level": "B2",
    "enDef": "Divided customers, markets, or data into targeted analytical groups",
    "arMeaning": "قسّم الشرائح / البيانات",
    "example": "Segmented regional consumption patterns using K-Means clustering, raising accuracy by 12%.",
    "examCue": "S________ (Clustering & marketing verb)",
    "collocations": [
      "segmented customers",
      "segmented patterns"
    ]
  },
  {
    "id": 68,
    "group": 3,
    "word": "Resolved",
    "pos": "Verb",
    "level": "B2",
    "enDef": "Successfully solved a severe technical bug, imbalance, or operational issue",
    "arMeaning": "حلّ مشكلة جذرياً",
    "example": "Resolved severe class imbalance using oversampling and synthetic data generation.",
    "examCue": "R_______ (Stronger than 'fixed bugs')",
    "collocations": [
      "resolved an issue",
      "resolved imbalance"
    ]
  },
  {
    "id": 69,
    "group": 3,
    "word": "Streamlined",
    "pos": "Verb",
    "level": "B2",
    "enDef": "Simplified and improved a workflow to save time and boost efficiency",
    "arMeaning": "بسّط وحسّن كفاءة العمل",
    "example": "I will bear that in mind and streamline my export workflow next time.",
    "examCue": "S__________ (Efficiency action verb)",
    "collocations": [
      "streamline workflow",
      "streamlined operations"
    ]
  },
  {
    "id": 70,
    "group": 3,
    "word": "Troubleshot",
    "pos": "Verb",
    "level": "B2",
    "enDef": "Systematically diagnosed and repaired hardware, wiring, or software faults",
    "arMeaning": "شخّص وأصلح الأعطال",
    "example": "Troubleshot a critical power delivery fault under tight competition time pressure.",
    "examCue": "T__________ (Past tense of troubleshoot)",
    "collocations": [
      "troubleshot a fault",
      "troubleshooting"
    ]
  },
  {
    "id": 71,
    "group": 3,
    "word": "Boosted",
    "pos": "Verb",
    "level": "B1+",
    "enDef": "Significantly increased a measurable metric like accuracy, traffic, or followers",
    "arMeaning": "عزّز / رفع بنسبة",
    "example": "Boosted Instagram and TikTok followers by 150% in six months through daily reels.",
    "examCue": "B______ / Grew / Increased (Accepted in Q3b rubric)",
    "collocations": [
      "boosted followers",
      "boosted accuracy"
    ]
  },
  {
    "id": 72,
    "group": 3,
    "word": "Formulated",
    "pos": "Verb",
    "level": "B2",
    "enDef": "Created a structured mathematical model, strategy, or clear rule set",
    "arMeaning": "صاغ معادلة / استراتيجية",
    "example": "Formulated multi-period optimization models under cash-flow constraints.",
    "examCue": "F_________ (Analytical action verb)",
    "collocations": [
      "formulated a framework",
      "formulated a strategy"
    ]
  },
  {
    "id": 73,
    "group": 3,
    "word": "Collaborated",
    "pos": "Verb",
    "level": "B1+",
    "enDef": "Worked constructively with teammates across roles to deliver a shared goal",
    "arMeaning": "تعاون بفعالية مع فريق",
    "example": "Collaborated with a 5-member engineering team to integrate hardware and software.",
    "examCue": "C___________ (Stronger than 'worked with a team')",
    "collocations": [
      "collaborated with",
      "collaborative solutions"
    ]
  },
  {
    "id": 74,
    "group": 3,
    "word": "Instructed",
    "pos": "Verb",
    "level": "B2",
    "enDef": "Taught, guided, or delivered academic tutorials and workshops",
    "arMeaning": "درّس / قدّم شرحاً تدريبياً",
    "example": "Instructed mathematics and programming tutorials as a Junior Teaching Assistant at EUI.",
    "examCue": "I_________ (Teaching/mentoring action verb)",
    "collocations": [
      "instructed tutorials"
    ]
  },
  {
    "id": 75,
    "group": 3,
    "word": "Reconciled",
    "pos": "Verb",
    "level": "C1",
    "enDef": "Checked, matched, and verified records or datasets to ensure zero errors",
    "arMeaning": "طابق وراجع صحة البيانات",
    "example": "Built a computer vision pipeline to digitize and reconcile handwritten student IDs.",
    "examCue": "R_________ (Data verification verb)",
    "collocations": [
      "reconcile records",
      "reconcile data"
    ]
  },
  {
    "id": 76,
    "group": 3,
    "word": "Cover letter",
    "pos": "Noun",
    "level": "B1+",
    "enDef": "A formal 4-paragraph letter sent WITH a CV explaining motivation and role fit",
    "arMeaning": "خطاب التغطية / التقديم",
    "example": "Your CV tells employers what you have done; your cover letter explains why it matters.",
    "examCue": "C____ l_____ (Accompanies CV — NEVER replaces it!)",
    "collocations": [
      "tailored cover letter",
      "cover letter formula"
    ]
  },
  {
    "id": 77,
    "group": 3,
    "word": "Suitable candidate",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "An applicant whose skills and evidence strongly match the employer's requirements",
    "arMeaning": "مرشّح مناسب ومؤهّل",
    "example": "I believe my technical experience makes me a suitable candidate for this internship.",
    "examCue": "s_______ c________ (Formal upgrade for 'I think I'm perfect')",
    "collocations": [
      "suitable candidate"
    ]
  },
  {
    "id": 78,
    "group": 3,
    "word": "Valuable addition",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "Formal phrase expressing that you will contribute positively to the company team",
    "arMeaning": "إضافة قيّمة للفريق",
    "example": "As a Computer Engineering student at EUI, I believe I would be a valuable addition to your team.",
    "examCue": "v_______ a_______ (Model A opening phrase)",
    "collocations": [
      "valuable addition to your team"
    ]
  },
  {
    "id": 79,
    "group": 3,
    "word": "Aligns with",
    "pos": "Verb Phrase",
    "level": "B2",
    "enDef": "Matches closely with a company's mission, values, or job requirements",
    "arMeaning": "يتوافق / ينسجم مع",
    "example": "I believe my background in embedded AI aligns with your company's product roadmap.",
    "examCue": "a_____ w___ (Paragraph 3 motivation phrase)",
    "collocations": [
      "background aligns with"
    ]
  },
  {
    "id": 80,
    "group": 3,
    "word": "Motivation",
    "pos": "Noun",
    "level": "B1+",
    "enDef": "Genuine enthusiasm and employer-focused reasons for applying to a specific company",
    "arMeaning": "الدافعية والحماس المهني",
    "example": "Paragraph 3 proves your motivation by highlighting what you admire about the company.",
    "examCue": "M_________ (Why This Company? paragraph)",
    "collocations": [
      "show motivation",
      "employer-focused motivation"
    ]
  },
  {
    "id": 81,
    "group": 3,
    "word": "Measurable evidence",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "Concrete examples and numbers from your CV proving a claim (not vague praise)",
    "arMeaning": "دليل ملموس ومُقاس بالأرقام",
    "example": "Replace 'I am good with people' with measurable evidence from your CV projects.",
    "examCue": "m_________ e_______ (Core rule of Q4 & Q5 #5)",
    "collocations": [
      "provide measurable evidence"
    ]
  },
  {
    "id": 82,
    "group": 3,
    "word": "Persuade",
    "pos": "Verb",
    "level": "B2",
    "enDef": "To convince an employer through strong evidence to invite you for an interview",
    "arMeaning": "يُقنِع بالحجة والدليل",
    "example": "The main purpose of a cover letter is to persuade the employer to invite you for an interview.",
    "examCue": "P_______ (Exact answer to 'Main goal of a cover letter')",
    "collocations": [
      "persuade the employer"
    ]
  },
  {
    "id": 83,
    "group": 3,
    "word": "Employer-focused",
    "pos": "Adjective",
    "level": "B2",
    "enDef": "Centered on what value you offer the company rather than what you want from it",
    "arMeaning": "مُركّز على قيمة الشركة",
    "example": "Keep Paragraph 3 employer-focused instead of saying 'I need money and experience'.",
    "examCue": "E_______-f______ (Opposite of applicant wish-list)",
    "collocations": [
      "employer-focused pitch"
    ]
  },
  {
    "id": 84,
    "group": 3,
    "word": "Yours faithfully",
    "pos": "Phrase",
    "level": "B2",
    "enDef": "Formal British sign-off used when you do NOT know the recipient's name",
    "arMeaning": "وتفضلوا بقبول فائق الاحترام (مجهول الاسم)",
    "example": "Because the greeting is 'Dear Hiring Manager,', end with 'Yours faithfully,' + full name.",
    "examCue": "Y____ f_________ (Paired with Dear Hiring Manager)",
    "collocations": [
      "Yours faithfully"
    ]
  },
  {
    "id": 85,
    "group": 3,
    "word": "Yours sincerely",
    "pos": "Phrase",
    "level": "B2",
    "enDef": "Formal British sign-off used when you KNOW the recipient's surname",
    "arMeaning": "مع خالص التحية (معلوم الاسم)",
    "example": "When addressing 'Dear Ms. Salma Nabil,', close formally with 'Yours sincerely,'.",
    "examCue": "Y____ s________ (Paired with Dear Mr./Ms. Surname)",
    "collocations": [
      "Yours sincerely"
    ]
  },
  {
    "id": 86,
    "group": 3,
    "word": "Please find attached",
    "pos": "Phrase",
    "level": "B2",
    "enDef": "Standard polite formal phrase replacing 'Check/Read my attached CV'",
    "arMeaning": "تجدون سيرتي الذاتية مرفقة",
    "example": "Please find my CV attached for your consideration.",
    "examCue": "P_____ f___ m_ C_ a_______ (Q4 Correction #4!)",
    "collocations": [
      "Please find my CV attached"
    ]
  },
  {
    "id": 87,
    "group": 3,
    "word": "Express my interest",
    "pos": "Phrase",
    "level": "B2",
    "enDef": "Formal opening expression replacing 'I want this job'",
    "arMeaning": "أُعبّر عن اهتمامي بالتقدم لـ",
    "example": "I am writing to express my interest in the Data Science Internship at your company.",
    "examCue": "e______ m_ i_______ i_ (Paragraph 1 opener)",
    "collocations": [
      "express my interest in"
    ]
  },
  {
    "id": 88,
    "group": 3,
    "word": "Eager to contribute",
    "pos": "Phrase",
    "level": "B2",
    "enDef": "Formal phrase replacing 'I need a company to learn and make money'",
    "arMeaning": "متحمّس للمساهمة في",
    "example": "I am eager to contribute my programming and analytical skills to your organization.",
    "examCue": "e____ t_ c_________ (Formal upgrade for 'need money')",
    "collocations": [
      "eager to contribute to"
    ]
  },
  {
    "id": 89,
    "group": 3,
    "word": "Welcome the opportunity",
    "pos": "Phrase",
    "level": "B2",
    "enDef": "Polite closing modal expression requesting an interview without begging",
    "arMeaning": "أرحّب بفرصة مناقشة...",
    "example": "I would welcome the opportunity to discuss how my background can contribute to your team.",
    "examCue": "I w____ w______ t__ o__________ (Q4 Correction #5)",
    "collocations": [
      "welcome the opportunity to discuss"
    ]
  },
  {
    "id": 90,
    "group": 3,
    "word": "Considering my application",
    "pos": "Phrase",
    "level": "B2",
    "enDef": "Polite closing thank-you phrase acknowledging the recruiter's time",
    "arMeaning": "النظر في طلب التقديم",
    "example": "Thank you for considering my application. I look forward to hearing from you.",
    "examCue": "T____ y__ f__ c__________ m_ a__________",
    "collocations": [
      "thank you for considering my application"
    ]
  },
  {
    "id": 91,
    "group": 4,
    "word": "Headline",
    "pos": "Noun",
    "level": "B1+",
    "enDef": "The text line directly under your LinkedIn name—the #1 factor in recruiter search ranking",
    "arMeaning": "العنوان المهني في لينكدإن",
    "example": "Your LinkedIn Headline should list your major, exact tech stack, and target internship.",
    "examCue": "H_______ (Answer to LinkedIn MCQ #1: Search Ranking)",
    "collocations": [
      "LinkedIn headline",
      "keyword-rich headline"
    ]
  },
  {
    "id": 92,
    "group": 4,
    "word": "Search ranking",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "How high your LinkedIn profile appears when recruiters search for skills or job titles",
    "arMeaning": "الترتيب في نتائج بحث التوظيف",
    "example": "Adding exact tools like Python and SQL to your headline boosts your search ranking.",
    "examCue": "S_____ r______ (Driven most by Headline + Skills)",
    "collocations": [
      "improve search ranking"
    ]
  },
  {
    "id": 93,
    "group": 4,
    "word": "1st-Degree Connections",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "Direct contacts on LinkedIn; limiting photo visibility to them hides it from outside recruiters",
    "arMeaning": "جهات الاتصال المباشرة فقط",
    "example": "Never restrict your LinkedIn profile photo to 1st-Degree Connections Only.",
    "examCue": "1__-D_____ C__________ (LinkedIn MCQ #2 trap)",
    "collocations": [
      "1st-Degree Connections Only"
    ]
  },
  {
    "id": 94,
    "group": 4,
    "word": "Default silhouette",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "The blank gray placeholder icon shown when a user hides their LinkedIn profile photo",
    "arMeaning": "صورة رمادية فارغة افتراضية",
    "example": "If your photo is hidden from public search, recruiters only see a blank, gray default silhouette.",
    "examCue": "b____, g___ d______ s_________ (LinkedIn MCQ #2 answer)",
    "collocations": [
      "blank gray default silhouette"
    ]
  },
  {
    "id": 95,
    "group": 4,
    "word": "About section",
    "pos": "Noun Phrase",
    "level": "B1+",
    "enDef": "Your LinkedIn Summary—best written as 3 short paragraphs: Who, Proof, Contact",
    "arMeaning": "قسم النبذة التعريفية",
    "example": "Structure your LinkedIn About section in three short paragraphs so busy recruiters read it.",
    "examCue": "A____ s______ (3 short paragraphs — LinkedIn MCQ #5)",
    "collocations": [
      "LinkedIn About section"
    ]
  },
  {
    "id": 96,
    "group": 4,
    "word": "Skills section",
    "pos": "Noun Phrase",
    "level": "B1+",
    "enDef": "Searchable keyword tags on LinkedIn used by recruiters to filter technical candidates",
    "arMeaning": "قسم المهارات (للفلترة والبحث)",
    "example": "Your Skills section acts as searchable keywords like SQL or CAD when recruiters filter.",
    "examCue": "S_____ s______ (LinkedIn MCQ #7: Searchable filters)",
    "collocations": [
      "searchable skills section"
    ]
  },
  {
    "id": 97,
    "group": 4,
    "word": "Undergrad",
    "pos": "Noun",
    "level": "B1+",
    "enDef": "Short professional term for an undergraduate university student (e.g., CS Undergrad)",
    "arMeaning": "طالب جامعي (بكالوريوس)",
    "example": "Computer Engineering Undergrad | Python, C++ & Edge AI | Seeking Summer 2026 Internship.",
    "examCue": "U________ (Used in winning LinkedIn Headline MCQ #3)",
    "collocations": [
      "Computer Science Undergrad"
    ]
  },
  {
    "id": 98,
    "group": 4,
    "word": "Tech stack",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "The exact set of programming languages, frameworks, and tools an engineer uses",
    "arMeaning": "مجموعة الأدوات واللغات التقنية",
    "example": "Include your exact tech stack in both your LinkedIn headline and CV skills section.",
    "examCue": "T___ s____ (e.g., Python, C++, SQL, GitHub)",
    "collocations": [
      "core tech stack"
    ]
  },
  {
    "id": 99,
    "group": 4,
    "word": "Networking",
    "pos": "Noun",
    "level": "B1+",
    "enDef": "Building professional relationships and connections to discover opportunities",
    "arMeaning": "بناء شبكة علاقات مهنية",
    "example": "Effective networking on LinkedIn and at career fairs opens doors to hidden internships.",
    "examCue": "N_________ (Core goal of Orientation & LinkedIn)",
    "collocations": [
      "speed networking",
      "professional networking"
    ]
  },
  {
    "id": 100,
    "group": 4,
    "word": "Rapport",
    "pos": "Noun",
    "level": "B2",
    "enDef": "A warm, respectful connection and mutual trust built with an interviewer or colleague",
    "arMeaning": "أُلفة وتواصل مهني إيجابي",
    "example": "Smiling, active listening, and praising strengths build instant rapport.",
    "examCue": "R______ (Builds trust in interviews & feedback)",
    "collocations": [
      "build rapport"
    ]
  },
  {
    "id": 101,
    "group": 4,
    "word": "STAR Method",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "Structured behavioral interview formula: Situation, Task, Action, Result",
    "arMeaning": "منهجية STAR لإجابات المقابلة",
    "example": "Use the STAR Method to turn past project challenges into sharp, convincing interview answers.",
    "examCue": "S___ = Situation, Task, Action, Result",
    "collocations": [
      "apply the STAR method"
    ]
  },
  {
    "id": 102,
    "group": 4,
    "word": "Behavioral question",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "An interview question asking how you handled a specific real-life situation in the past",
    "arMeaning": "سؤال سلوكي في المقابلة",
    "example": "Questions starting with 'Tell me about a time when...' are behavioral questions.",
    "examCue": "B_________ q_______ (Always answer with STAR!)",
    "collocations": [
      "behavioral interview question"
    ]
  },
  {
    "id": 103,
    "group": 4,
    "word": "Elevator pitch",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "A concise 30-to-60-second summary of who you are, your proof, and your goal",
    "arMeaning": "تعريف سريع ومقنع بنفسك",
    "example": "Prepare a crisp elevator pitch to ace 'Tell me about yourself' in any interview.",
    "examCue": "E_______ p____ (Present -> Past -> Future)",
    "collocations": [
      "60-second elevator pitch"
    ]
  },
  {
    "id": 104,
    "group": 4,
    "word": "Punctual",
    "pos": "Adjective",
    "level": "B2",
    "enDef": "Arriving or delivering work strictly on time without delays",
    "arMeaning": "ملتزم بالمواعيد بدقة",
    "example": "Arrive 10-15 minutes early to demonstrate that you are reliable and punctual.",
    "examCue": "P_______ (Key professional trait in interviews & feedback)",
    "collocations": [
      "be punctual",
      "punctuality"
    ]
  },
  {
    "id": 105,
    "group": 4,
    "word": "Body language",
    "pos": "Noun Phrase",
    "level": "B1+",
    "enDef": "Non-verbal signals such as eye contact, upright posture, and calm hand gestures",
    "arMeaning": "لغة الجسد",
    "example": "Confident body language and steady eye contact reinforce your spoken answers.",
    "examCue": "B___ l_______ (Non-verbal interview cue)",
    "collocations": [
      "positive body language"
    ]
  },
  {
    "id": 106,
    "group": 4,
    "word": "Active listening",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "Focusing completely on the speaker without interrupting before responding thoughtfully",
    "arMeaning": "الإنصات الفعّال",
    "example": "Practice active listening during interviews so you answer the exact question asked.",
    "examCue": "A_____ l________ (Never interrupt the interviewer)",
    "collocations": [
      "active listening skills"
    ]
  },
  {
    "id": 107,
    "group": 4,
    "word": "Follow-up email",
    "pos": "Noun Phrase",
    "level": "B1+",
    "enDef": "A brief thank-you email sent within 24 hours after an interview to reinforce interest",
    "arMeaning": "إيميل شكر ومتابعة بعد المقابلة",
    "example": "Sending a polite follow-up email within 24 hours leaves a lasting professional impression.",
    "examCue": "F_____-u_ e____ (Post-interview best practice)",
    "collocations": [
      "post-interview follow-up email"
    ]
  },
  {
    "id": 108,
    "group": 4,
    "word": "Remote work",
    "pos": "Noun Phrase",
    "level": "B1+",
    "enDef": "Working from home or any location outside a traditional physical office",
    "arMeaning": "العمل عن بُعد",
    "example": "Many software startups offer hybrid or remote work options for engineering interns.",
    "examCue": "R_____ w___ (Orientation unit career preference)",
    "collocations": [
      "remote work",
      "hybrid work"
    ]
  },
  {
    "id": 109,
    "group": 4,
    "word": "Work-life balance",
    "pos": "Noun Phrase",
    "level": "B1+",
    "enDef": "Healthy division of time and energy between career responsibilities and personal life",
    "arMeaning": "التوازن بين العمل والحياة",
    "example": "Graduates often weigh high salary against strong work-life balance.",
    "examCue": "W___-l___ b______ (Career values vocab)",
    "collocations": [
      "healthy work-life balance"
    ]
  },
  {
    "id": 110,
    "group": 4,
    "word": "Portfolio",
    "pos": "Noun",
    "level": "B1+",
    "enDef": "A curated showcase of completed projects, code repositories, or marketing campaigns",
    "arMeaning": "ملف الأعمال / البورتفوليو",
    "example": "Ask politely whether you should bring a printed copy of your portfolio to the interview.",
    "examCue": "P________ (Tested in Revision Sheet Q6 Email!)",
    "collocations": [
      "project portfolio",
      "brand portfolio"
    ]
  },
  {
    "id": 111,
    "group": 4,
    "word": "Entrepreneur",
    "pos": "Noun",
    "level": "B1+",
    "enDef": "A person who starts and runs a new business venture while taking financial risks",
    "arMeaning": "رائد أعمال",
    "example": "Young entrepreneurs pitch their startups to investors for early funding.",
    "examCue": "E___________ (Adjective form: entrepreneurial)",
    "collocations": [
      "entrepreneurial talent",
      "tech entrepreneur"
    ]
  },
  {
    "id": 112,
    "group": 4,
    "word": "Keynote speaker",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "The main featured speaker at a major conference or tech summit",
    "arMeaning": "المتحدث الرئيسي في المؤتمر",
    "example": "The VIP lounge is strictly reserved for keynote corporate speakers.",
    "examCue": "K______ s______ (From Rules in Action #10)",
    "collocations": [
      "keynote speaker"
    ]
  },
  {
    "id": 113,
    "group": 4,
    "word": "Confidential",
    "pos": "Adjective",
    "level": "B2",
    "enDef": "Strictly private and secret business or client data that must not be leaked",
    "arMeaning": "سرّي للغاية",
    "example": "Interns mustn't download confidential client database files onto personal USB drives.",
    "examCue": "C___________ (Triggers 'mustn't' in Rules in Action #2)",
    "collocations": [
      "highly confidential data"
    ]
  },
  {
    "id": 114,
    "group": 4,
    "word": "Cybersecurity",
    "pos": "Noun",
    "level": "B2",
    "enDef": "Policies and technical measures protecting digital systems and passwords from threats",
    "arMeaning": "الأمن السيبراني",
    "example": "Cybersecurity policy states that support staff mustn't email passwords in plain text.",
    "examCue": "C____________ (From Rules in Action #7)",
    "collocations": [
      "cybersecurity policy"
    ]
  },
  {
    "id": 115,
    "group": 4,
    "word": "Venture capital",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "Investment funding provided by specialized firms to high-growth early startups",
    "arMeaning": "رأس المال المخاطر (تمويل الشركات)",
    "example": "We only have 5 minutes to pitch our startup to venture capital investors.",
    "examCue": "V______ c______ (From Rules in Action #9)",
    "collocations": [
      "venture capital investors"
    ]
  },
  {
    "id": 116,
    "group": 4,
    "word": "Recruit",
    "pos": "Verb",
    "level": "B2",
    "enDef": "To actively find, attract, and hire qualified candidates for a company",
    "arMeaning": "يُوظِّف / يستقطب كفاءات",
    "example": "Tech companies recruit interns directly at national university career fairs.",
    "examCue": "R______ (Noun: recruitment / recruiter)",
    "collocations": [
      "recruit talent",
      "technical recruitment"
    ]
  },
  {
    "id": 117,
    "group": 4,
    "word": "Screening",
    "pos": "Noun",
    "level": "B2",
    "enDef": "The initial stage of reviewing CVs or brief calls to filter top applicants",
    "arMeaning": "الفرز الأولي للمتقدمين",
    "example": "Do not ask about salary during an initial HR screening call unless the recruiter asks first.",
    "examCue": "S________ (Initial interview filter stage)",
    "collocations": [
      "initial screening",
      "CV screening"
    ]
  },
  {
    "id": 118,
    "group": 4,
    "word": "Strengths & weaknesses",
    "pos": "Noun Phrase",
    "level": "B1+",
    "enDef": "Classic interview topic evaluating self-awareness and growth mindset",
    "arMeaning": "نقاط القوة والضعف",
    "example": "When asked about weaknesses, mention a real minor habit and the concrete step you take to fix it.",
    "examCue": "S________ & w_________ (Never say 'I have none!')",
    "collocations": [
      "greatest strength",
      "greatest weakness"
    ]
  },
  {
    "id": 119,
    "group": 4,
    "word": "Mythbuster",
    "pos": "Noun",
    "level": "B2",
    "enDef": "Someone or an activity that challenges and disproves common false beliefs",
    "arMeaning": "مُفنِّد الخرافات والأفكار الخاطئة",
    "example": "In Career Mythbusters, debate whether university grades alone determine career success.",
    "examCue": "M_________ (From Orientation speaking slides)",
    "collocations": [
      "career mythbusters"
    ]
  },
  {
    "id": 120,
    "group": 4,
    "word": "Enthusiasm",
    "pos": "Noun",
    "level": "B2",
    "enDef": "Visible, genuine excitement and positive energy toward a role or project",
    "arMeaning": "الحماس والشغف الصادق",
    "example": "Asking thoughtful questions at the end of an interview proves your genuine enthusiasm.",
    "examCue": "E_________ (Noun of enthusiastic)",
    "collocations": [
      "genuine enthusiasm",
      "show enthusiasm"
    ]
  },
  {
    "id": 121,
    "group": 5,
    "word": "Positive feedback",
    "pos": "Noun Phrase",
    "level": "B1+",
    "enDef": "Praise confirming what someone did well to strengthen motivation and loyalty",
    "arMeaning": "تقييم إيجابي / إشادة",
    "example": "Start every feedback conversation with specific positive feedback before critique.",
    "examCue": "P_______ f_______ ('I'm really impressed with...')",
    "collocations": [
      "give positive feedback"
    ]
  },
  {
    "id": 122,
    "group": 5,
    "word": "Developmental feedback",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "Constructive guidance highlighting specific ways to improve future performance",
    "arMeaning": "تقييم تطويري بنّاء",
    "example": "Developmental feedback should focus on future solutions rather than past blame.",
    "examCue": "D____________ f_______ (Future-focused improvement)",
    "collocations": [
      "developmental feedback"
    ]
  },
  {
    "id": 123,
    "group": 5,
    "word": "Balanced approach",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "Combining positive praise first with developmental guidance to prevent defensiveness",
    "arMeaning": "الأسلوب المتوازن (مدح ثم تطوير)",
    "example": "A balanced approach validates effort, maintains motivation, and unlocks growth.",
    "examCue": "B_______ a_______ (Overall conclusion of Unit 8)",
    "collocations": [
      "use a balanced approach"
    ]
  },
  {
    "id": 124,
    "group": 5,
    "word": "Constructive",
    "pos": "Adjective",
    "level": "B2",
    "enDef": "Helpful, polite, and aimed at practical improvement rather than attacking someone",
    "arMeaning": "بنّاء وهادف للتطوير",
    "example": "Respond to constructive feedback calmly without making immediate excuses.",
    "examCue": "C___________ (Opposite of destructive/harsh)",
    "collocations": [
      "constructive guidance",
      "constructive response"
    ]
  },
  {
    "id": 125,
    "group": 5,
    "word": "Defensive",
    "pos": "Adjective",
    "level": "B2",
    "enDef": "Reacting to feedback by arguing, blaming others, or making excuses",
    "arMeaning": "دفاعي (يرفض النقد ويبرر)",
    "example": "When feedback is purely negative, people react defensively and tension rises.",
    "examCue": "D________ (How Matt reacted in Option B)",
    "collocations": [
      "react defensively",
      "disarm defensiveness"
    ]
  },
  {
    "id": 126,
    "group": 5,
    "word": "Self-awareness",
    "pos": "Noun",
    "level": "B2",
    "enDef": "Realistic understanding of your own strengths, performance, and blind spots",
    "arMeaning": "الوعي بالذات",
    "example": "Honest feedback builds self-awareness and helps us view our performance realistically.",
    "examCue": "S___-a________ (Why feedback matters to individuals)",
    "collocations": [
      "build self-awareness"
    ]
  },
  {
    "id": 127,
    "group": 5,
    "word": "Demotivated",
    "pos": "Adjective",
    "level": "B2",
    "enDef": "Having lost energy or enthusiasm because positive achievements go unrecognized",
    "arMeaning": "فاقد للشغف / مُحبَط",
    "example": "Employees become demotivated if managers only point out mistakes without praise.",
    "examCue": "D__________ (Risk of zero positive feedback)",
    "collocations": [
      "become demotivated"
    ]
  },
  {
    "id": 128,
    "group": 5,
    "word": "Blind spot",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "A hidden weakness or habit that a person cannot see without outside feedback",
    "arMeaning": "نقطة عمياء / عيب غير ملحوظ",
    "example": "Developmental feedback addresses blind spots in productivity and communication.",
    "examCue": "B____ s___ (Unit 8 Option B benefit)",
    "collocations": [
      "address blind spots"
    ]
  },
  {
    "id": 129,
    "group": 5,
    "word": "Validated",
    "pos": "Adjective",
    "level": "B2",
    "enDef": "Feeling recognized, appreciated, and confident that your effort mattered",
    "arMeaning": "مُقدَّر ومُعترَف بجهده",
    "example": "Positive feedback left Matt feeling validated and motivated to lead future projects.",
    "examCue": "V________ (Matt's feeling in Option A)",
    "collocations": [
      "feel validated"
    ]
  },
  {
    "id": 130,
    "group": 5,
    "word": "Bottleneck",
    "pos": "Noun",
    "level": "B2",
    "enDef": "A point of congestion or delay that slows down an entire team's workflow",
    "arMeaning": "عنق زجاجة / سبب تعطيل",
    "example": "Karim calmly explained the video export bottleneck instead of blaming teammates.",
    "examCue": "B_________ (From Feedback Dialogue 1)",
    "collocations": [
      "workflow bottleneck"
    ]
  },
  {
    "id": 131,
    "group": 5,
    "word": "Ripple effect",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "When one person's delay spreads and disrupts the whole team's schedule",
    "arMeaning": "تأثير متسلسل على الفريق",
    "example": "Uploading slides one hour before class creates a ripple effect leaving no rehearsal time.",
    "examCue": "R_____ e_____ (From Feedback Dialogue 2)",
    "collocations": [
      "create a ripple effect"
    ]
  },
  {
    "id": 132,
    "group": 5,
    "word": "Abrupt",
    "pos": "Adjective",
    "level": "B2",
    "enDef": "Too short, blunt, or sudden in tone, making emails sound rude or demanding",
    "arMeaning": "حاد / مقتضب بفظاظة",
    "example": "Softening abrupt phrasing in group emails prevents unnecessary tone friction.",
    "examCue": "A_____ (Scenario 5: Tone Friction)",
    "collocations": [
      "abrupt messages",
      "soften phrasing"
    ]
  },
  {
    "id": 133,
    "group": 5,
    "word": "Bear that in mind",
    "pos": "Idiom",
    "level": "B2",
    "enDef": "To remember and actively apply a piece of feedback in future work",
    "arMeaning": "يضع الأمر في الحسبان",
    "example": "Right, I'll certainly bear that in mind and start exporting a day earlier.",
    "examCue": "b___ t___ i_ m___ (Respond & Reflect phrase!)",
    "collocations": [
      "I'll certainly bear that in mind"
    ]
  },
  {
    "id": 134,
    "group": 5,
    "word": "Take into account",
    "pos": "Idiom",
    "level": "B2",
    "enDef": "To seriously consider someone's comments when adjusting future behavior",
    "arMeaning": "يأخذ الملاحظات بعين الاعتبار",
    "example": "I appreciate that feedback and I'll certainly take those comments into account.",
    "examCue": "t___ t____ c_______ i___ a______",
    "collocations": [
      "take comments into account"
    ]
  },
  {
    "id": 135,
    "group": 5,
    "word": "Active pacing",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "Controlling your speaking speed and pauses so clients can finish their thoughts",
    "arMeaning": "ضبط إيقاع الحديث والإنصات",
    "example": "Tom committed to working on active pacing instead of interrupting clients.",
    "examCue": "A_____ p_____ (Scenario 2 response)",
    "collocations": [
      "work on active pacing"
    ]
  },
  {
    "id": 136,
    "group": 5,
    "word": "Come up with",
    "pos": "Phrasal Verb",
    "level": "B1+",
    "enDef": "To think of, brainstorm, or invent a plan, strategy, or solution",
    "arMeaning": "يبتكر / يتوصل إلى خطة",
    "example": "Don't panic—we will come up with a plan to respond to competitors by Friday.",
    "examCue": "c___ u_ w___ (a plan / a strategy)",
    "collocations": [
      "come up with a plan",
      "come up with a strategy"
    ]
  },
  {
    "id": 137,
    "group": 5,
    "word": "Pay off",
    "pos": "Phrasal Verb",
    "level": "B2",
    "enDef": "To produce successful results or bring rewards after taking a risk or working hard",
    "arMeaning": "يؤتي ثماره / ينجح بعد مخاطرة",
    "example": "Spending $1M on the TV advert really paid off when sales grew by 40%.",
    "examCue": "p__ o__ (Past: paid off — tested in Strategy unit!)",
    "collocations": [
      "risks paid off",
      "hard work paid off"
    ]
  },
  {
    "id": 138,
    "group": 5,
    "word": "Take over",
    "pos": "Phrasal Verb",
    "level": "B1+",
    "enDef": "To buy or gain majority control of another business or company",
    "arMeaning": "يستحوذ على / يسيطر على",
    "example": "Kraft decided to take over Cadbury with a massive takeover bid.",
    "examCue": "t___ o___ (Noun: takeover / takeover bid)",
    "collocations": [
      "take over a company"
    ]
  },
  {
    "id": 139,
    "group": 5,
    "word": "Set up",
    "pos": "Phrasal Verb",
    "level": "B1+",
    "enDef": "To establish, configure, or launch a startup, account, or LinkedIn profile",
    "arMeaning": "يُؤسّس / يُنشئ مشروعاً أو حساباً",
    "example": "To set up a startup you need cash, a clear target market, and a sharp pitch.",
    "examCue": "s__ u_ (How to set up your LinkedIn profile)",
    "collocations": [
      "set up a business",
      "set up a profile"
    ]
  },
  {
    "id": 140,
    "group": 5,
    "word": "Go out of business",
    "pos": "Phrase",
    "level": "B1+",
    "enDef": "To fail financially and close down a company permanently",
    "arMeaning": "يُفلس ويُغلق نشاطه نهائياً",
    "example": "Without cost control and innovation, startups risk going out of business.",
    "examCue": "g_ o__ o_ b_______ (Opposite of 'to profit')",
    "collocations": [
      "go out of business"
    ]
  },
  {
    "id": 141,
    "group": 5,
    "word": "Help out",
    "pos": "Phrasal Verb",
    "level": "B1+",
    "enDef": "To assist a teammate who is stuck or facing a heavy workload",
    "arMeaning": "يُساعد / يمد يد العون",
    "example": "It was good that you asked Stefanie to help out Kenji when he got stuck.",
    "examCue": "h___ o__ (Positive feedback example)",
    "collocations": [
      "ask someone to help out"
    ]
  },
  {
    "id": 142,
    "group": 5,
    "word": "Kick off",
    "pos": "Phrasal Verb",
    "level": "B2",
    "enDef": "To officially start a project, meeting, or marketing campaign",
    "arMeaning": "ينطلق / يبدأ رسمياً",
    "example": "Matt could have held individual calls before the project kicked off.",
    "examCue": "k___ o__ (Start a project/meeting)",
    "collocations": [
      "before the project kicked off"
    ]
  },
  {
    "id": 143,
    "group": 5,
    "word": "Pass on",
    "pos": "Phrasal Verb",
    "level": "B1+",
    "enDef": "To hand over or delegate tasks or messages to another team member",
    "arMeaning": "يُمرّر / يُسلّم مهام لغيره",
    "example": "He shouldn't have waited until tasks were urgent before passing them on to others.",
    "examCue": "p___ o_ (Delegate tasks)",
    "collocations": [
      "pass tasks on to others"
    ]
  },
  {
    "id": 144,
    "group": 5,
    "word": "Hold up",
    "pos": "Phrasal Verb",
    "level": "B2",
    "enDef": "To delay or block a team's schedule or publishing process",
    "arMeaning": "يُعطّل / يُؤخّر",
    "example": "I will finish editing a day early so video rendering doesn't hold us up.",
    "examCue": "h___ u_ (From Feedback Dialogue 1)",
    "collocations": [
      "hold up the team"
    ]
  },
  {
    "id": 145,
    "group": 5,
    "word": "Point out",
    "pos": "Phrasal Verb",
    "level": "B1+",
    "enDef": "To draw polite attention to a specific mistake, fact, or detail",
    "arMeaning": "يُشير إلى / يلفت الانتباه لـ",
    "example": "Thanks for pointing that out—I will adjust my morning schedule to be punctual.",
    "examCue": "p____ o__ (Scenario 3 response)",
    "collocations": [
      "thanks for pointing that out"
    ]
  },
  {
    "id": 146,
    "group": 5,
    "word": "Run through",
    "pos": "Phrasal Verb",
    "level": "B2",
    "enDef": "To rehearse, practice, or review presentation lines quickly before presenting",
    "arMeaning": "يُراجع سريعاً / يتدرّب على",
    "example": "The team needs at least one full day to run through their presentation lines.",
    "examCue": "r__ t______ (From Feedback Scenario 2)",
    "collocations": [
      "run through the lines"
    ]
  },
  {
    "id": 147,
    "group": 5,
    "word": "Jump in",
    "pos": "Phrasal Verb",
    "level": "B2",
    "enDef": "To interrupt suddenly while someone else is still speaking",
    "arMeaning": "يُقاطع / يتدخل فجأة في الكلام",
    "example": "Avoid jumping in while clients are asking questions; let them finish first.",
    "examCue": "j___ i_ (Interrupting in meetings)",
    "collocations": [
      "jump in during a pitch"
    ]
  },
  {
    "id": 148,
    "group": 5,
    "word": "Hand over to",
    "pos": "Phrasal Verb",
    "level": "B2",
    "enDef": "To pass the speaking turn to the next teammate during a presentation",
    "arMeaning": "يُسلّم الكلمة لزميله في العرض",
    "example": "I'd now like to hand over to my colleague to present the financial chart.",
    "examCue": "h___ o___ t_ (Signposting expression!)",
    "collocations": [
      "hand over to my colleague"
    ]
  },
  {
    "id": 149,
    "group": 5,
    "word": "Venture into",
    "pos": "Phrasal Verb",
    "level": "B2",
    "enDef": "To take a calculated risk by expanding into a brand-new industry or market",
    "arMeaning": "يقتحم مجالاً جديداً",
    "example": "Luxury brands must be careful before they venture into unrelated product categories.",
    "examCue": "v______ i___ (From Bulgari BBC video)",
    "collocations": [
      "venture into a new sector"
    ]
  },
  {
    "id": 150,
    "group": 5,
    "word": "Pave the way for",
    "pos": "Idiom",
    "level": "B2",
    "enDef": "To create the right conditions that enable future expansion or success",
    "arMeaning": "يمهّد الطريق لـ",
    "example": "To pave the way for growth, Bulgari needed to reach a broader aspirational client base.",
    "examCue": "p___ t__ w__ f__ (Bulgari vocabulary gap-fill)",
    "collocations": [
      "pave the way for growth"
    ]
  },
  {
    "id": 151,
    "group": 6,
    "word": "Strategy",
    "pos": "Noun",
    "level": "B1+",
    "enDef": "A long-term plan or series of plans to achieve business goals and succeed",
    "arMeaning": "استراتيجية عمل",
    "example": "Managers must go beyond PEST analysis and come up with a clear business strategy.",
    "examCue": "S_______ (Plural: strategies)",
    "collocations": [
      "develop strategies",
      "business strategy"
    ]
  },
  {
    "id": 152,
    "group": 6,
    "word": "Acronym",
    "pos": "Noun",
    "level": "B2",
    "enDef": "An abbreviation formed from initial letters and pronounced as a single word (e.g., PEST)",
    "arMeaning": "اختصار يُنطق ككلمة واحدة",
    "example": "PEST is an acronym standing for Political, Economic, Social, and Technological factors.",
    "examCue": "A______ (Concept Check Question in PEST unit)",
    "collocations": [
      "PEST acronym"
    ]
  },
  {
    "id": 153,
    "group": 6,
    "word": "PESTLE Analysis",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "Strategic tool extending PEST with Legal and Environmental external factors",
    "arMeaning": "تحليل البيئة الخارجية الموسّع",
    "example": "PEST analysis can be extended to PESTLE by adding Legal and Environmental factors.",
    "examCue": "P_____ = Political, Economic, Social, Tech, Legal, Environmental",
    "collocations": [
      "extend PEST to PESTLE"
    ]
  },
  {
    "id": 154,
    "group": 6,
    "word": "External factors",
    "pos": "Noun Phrase",
    "level": "B1+",
    "enDef": "Outside market influences over which a company has little or no direct control",
    "arMeaning": "عوامل خارجية",
    "example": "All four PEST categories are external factors outside the company's direct control.",
    "examCue": "E_______ f______ (Common trait of P, E, S, T)",
    "collocations": [
      "external influences"
    ]
  },
  {
    "id": 155,
    "group": 6,
    "word": "Prioritize",
    "pos": "Verb",
    "level": "B2",
    "enDef": "To rank tasks or business factors so you deal with the most important ones first",
    "arMeaning": "يُرتّب الأولويات",
    "example": "After collecting PEST data, step 1 is to prioritize the most relevant factors.",
    "examCue": "P_________ (Step 1 of Data-to-Action!)",
    "collocations": [
      "prioritize factors",
      "prioritize tasks"
    ]
  },
  {
    "id": 156,
    "group": 6,
    "word": "Economic recession",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "A temporary period of national financial decline where demand and sales fall",
    "arMeaning": "ركود اقتصادي",
    "example": "During an economic recession, consumers have less money and business demand drops.",
    "examCue": "E_______ r________ (Economic factor in PEST)",
    "collocations": [
      "economic recession affects demand"
    ]
  },
  {
    "id": 157,
    "group": 6,
    "word": "Inflation",
    "pos": "Noun",
    "level": "B2",
    "enDef": "A general rise in prices and production costs that squeezes profit margins",
    "arMeaning": "التضخّم",
    "example": "High inflation increases raw material costs and reduces students' disposable income.",
    "examCue": "I________ (Affects costs and prices)",
    "collocations": [
      "high inflation",
      "inflation squeeze"
    ]
  },
  {
    "id": 158,
    "group": 6,
    "word": "Exchange rates",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "The relative value of one currency to another, directly affecting exports and imports",
    "arMeaning": "أسعار الصرف",
    "example": "Shifting exchange rates make imported machinery parts and dyes far more expensive.",
    "examCue": "E_______ r____ (Affect exports and imports)",
    "collocations": [
      "fluctuating exchange rates"
    ]
  },
  {
    "id": 159,
    "group": 6,
    "word": "Disposable income",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "Spending money remaining after paying taxes and essential living bills",
    "arMeaning": "الدخل المتاح للإنفاق",
    "example": "University students have tight disposable income, so street-food prices must stay affordable.",
    "examCue": "D_________ i_____ (Unit 6.4 vocab #9)",
    "collocations": [
      "shrinking disposable income"
    ]
  },
  {
    "id": 160,
    "group": 6,
    "word": "Emerging markets",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "Fast-growing developing economies like Egypt and Brazil with rising consumer demand",
    "arMeaning": "الأسواق الناشئة",
    "example": "When Europe becomes saturated, food giants expand into fast-growing emerging markets.",
    "examCue": "E_______ m______ (Business Strategy collocation)",
    "collocations": [
      "fast-growing emerging markets"
    ]
  },
  {
    "id": 161,
    "group": 6,
    "word": "Major player",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "A huge, dominant, highly influential company within a specific industry",
    "arMeaning": "لاعب رئيسي مهيمن في السوق",
    "example": "Kraft Heinz is a major player in the global food industry, and Talabat leads in Egypt.",
    "examCue": "M____ p_____ (Not 'major bid'!)",
    "collocations": [
      "become a major player"
    ]
  },
  {
    "id": 162,
    "group": 6,
    "word": "Profit margin",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "The percentage of sales revenue kept as profit after paying all production costs",
    "arMeaning": "هامش الربح",
    "example": "If you sell thousands of units but have no cash, your profit margin is too small.",
    "examCue": "P_____ m_____ (Not 'profit bid'!)",
    "collocations": [
      "high profit margin",
      "squeezed profit margin"
    ]
  },
  {
    "id": 163,
    "group": 6,
    "word": "Takeover bid",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "A formal price offer made by one company to buy and control another company",
    "arMeaning": "عرض استحواذ رسمي",
    "example": "Kraft launched a massive takeover bid to acquire the chocolate maker Cadbury.",
    "examCue": "T_______ b__ (Not 'takeover player'!)",
    "collocations": [
      "make a takeover bid",
      "reject a takeover bid"
    ]
  },
  {
    "id": 164,
    "group": 6,
    "word": "Acquisition",
    "pos": "Noun",
    "level": "B2",
    "enDef": "The act of buying another company, brand, or asset (Verb: acquire)",
    "arMeaning": "استحواذ / شراء شركة",
    "example": "Uber's acquisition of Careem made it the largest ride-hailing platform in Egypt.",
    "examCue": "A__________ (Verb: acquire)",
    "collocations": [
      "corporate acquisition"
    ]
  },
  {
    "id": 165,
    "group": 6,
    "word": "Merger",
    "pos": "Noun",
    "level": "B2",
    "enDef": "When two separate companies join together to form one single large company (Verb: merge)",
    "arMeaning": "اندماج شركتين",
    "example": "The merger between Kraft and Heinz created the global giant Kraft Heinz.",
    "examCue": "M_____ (Verb: merge with)",
    "collocations": [
      "corporate merger"
    ]
  },
  {
    "id": 166,
    "group": 6,
    "word": "Product lines",
    "pos": "Noun Phrase",
    "level": "B1+",
    "enDef": "A group of related products manufactured and sold under the same brand",
    "arMeaning": "خطوط الإنتاج",
    "example": "Heinz was seen as more innovative in developing new product lines for changing tastes.",
    "examCue": "P______ l____ (Develop new product lines)",
    "collocations": [
      "new product lines"
    ]
  },
  {
    "id": 167,
    "group": 6,
    "word": "Manufacture",
    "pos": "Verb",
    "level": "B1+",
    "enDef": "To produce goods in large quantities using automated machines in a factory",
    "arMeaning": "يُصنِّع بكميات كبيرة",
    "example": "Instead of importing snacks, the brand decided to manufacture potato chips locally.",
    "examCue": "M__________ (Noun: manufacturer / manufacturing)",
    "collocations": [
      "manufacture locally"
    ]
  },
  {
    "id": 168,
    "group": 6,
    "word": "Outsource",
    "pos": "Verb",
    "level": "B2",
    "enDef": "To contract manufacturing or services to an external company or cheaper country",
    "arMeaning": "الاستعانة بمصادر خارجية",
    "example": "By outsourcing manufacturing to Indonesia, Lagartijo kept its production costs low.",
    "examCue": "O________ (From Lagartijo PEST case study)",
    "collocations": [
      "outsource manufacturing"
    ]
  },
  {
    "id": 169,
    "group": 6,
    "word": "Cut costs",
    "pos": "Collocation",
    "level": "B1+",
    "enDef": "To deliberately reduce company expenses to save money and protect margins",
    "arMeaning": "يخفض التكاليف",
    "example": "The startup managed to cut costs by working remotely instead of renting luxury offices.",
    "examCue": "c__ c____ (Not 'cut lines'!)",
    "collocations": [
      "cut operational costs"
    ]
  },
  {
    "id": 170,
    "group": 6,
    "word": "Tackle problems",
    "pos": "Collocation",
    "level": "B2",
    "enDef": "To confront and solve a difficult business challenge directly and confidently",
    "arMeaning": "يتصدّى للمشكلات ويعالجها",
    "example": "When sugar prices rise, factory managers must tackle the problem before it is too late.",
    "examCue": "t_____ p_______ (Not 'tackle strategy'!)",
    "collocations": [
      "tackle a problem directly"
    ]
  },
  {
    "id": 171,
    "group": 6,
    "word": "Crowdfunding",
    "pos": "Noun",
    "level": "B2",
    "enDef": "Raising startup capital through small online contributions from many backers",
    "arMeaning": "التمويل الجماعي",
    "example": "Fairphone proved ethical demand when over 10,000 backers funded it via crowdfunding.",
    "examCue": "C___________ (Funding method alongside Business Angel)",
    "collocations": [
      "crowdfunding campaign"
    ]
  },
  {
    "id": 172,
    "group": 6,
    "word": "Business angel",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "A wealthy individual investor who funds promising early-stage startups",
    "arMeaning": "مستثمر ملائكي",
    "example": "Apart from crowdfunding, founders can pitch a business angel for financial backing.",
    "examCue": "B_______ a____ (Unit 6.1 Funding vocab)",
    "collocations": [
      "pitch a business angel"
    ]
  },
  {
    "id": 173,
    "group": 6,
    "word": "Modular design",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "Engineering design allowing users to easily repair or swap individual parts",
    "arMeaning": "تصميم معياري قابل للإصلاح",
    "example": "Fairphone's modular design lets owners replace batteries and cameras themselves.",
    "examCue": "M______ d_____ (Fairphone case study)",
    "collocations": [
      "modular smartphone"
    ]
  },
  {
    "id": 174,
    "group": 6,
    "word": "Turnover",
    "pos": "Noun",
    "level": "B2",
    "enDef": "Total sales revenue generated by a company over a specific time period",
    "arMeaning": "حجم المبيعات / الإيرادات",
    "example": "Fairphone's turnover in its first eighteen months reached sixteen million euros.",
    "examCue": "T_______ (Total sales revenue)",
    "collocations": [
      "annual turnover"
    ]
  },
  {
    "id": 175,
    "group": 6,
    "word": "Annual revenue",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "The total amount of money a business brings in over one full year",
    "arMeaning": "الإيرادات السنوية",
    "example": "Investors check annual revenue and projected sales before approving a bank loan.",
    "examCue": "A_____ r______ (Unit 6.4 #5)",
    "collocations": [
      "grow annual revenue"
    ]
  },
  {
    "id": 176,
    "group": 6,
    "word": "Stock levels",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "The quantity of finished products currently held in a store or warehouse",
    "arMeaning": "مستويات المخزون",
    "example": "A bar chart is ideal for comparing fixed stock levels against projected demand.",
    "examCue": "S____ l_____ (Compare with Bar Chart!)",
    "collocations": [
      "low stock levels",
      "stock needs"
    ]
  },
  {
    "id": 177,
    "group": 6,
    "word": "Projected sales",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "The estimated future sales of a product based on market forecasts",
    "arMeaning": "المبيعات المتوقّعة مستقبلاً",
    "example": "Projected sales show that mobile phone cases will require higher inventory next quarter.",
    "examCue": "P________ s____ (Unit 6.4 #7)",
    "collocations": [
      "projected sales growth"
    ]
  },
  {
    "id": 178,
    "group": 6,
    "word": "Signposting",
    "pos": "Noun",
    "level": "B2",
    "enDef": "Transition phrases guiding listeners through slides and charts (e.g., 'On this slide...')",
    "arMeaning": "عبارات التوجيه في العرض التقديمي",
    "example": "Use clear signposting like 'This pie chart shows...' and 'You'll notice that...'.",
    "examCue": "S__________ (Unit 6.4 main speaking skill)",
    "collocations": [
      "signposting language"
    ]
  },
  {
    "id": 179,
    "group": 6,
    "word": "Devalued",
    "pos": "Adjective",
    "level": "B2",
    "enDef": "Reduced in prestige, credibility, or perceived worth due to over-extension",
    "arMeaning": "فقدت قيمتها ومكانتها",
    "example": "If a luxury brand stretches into areas where it lacks credibility, it becomes devalued.",
    "examCue": "D_______ (Bulgari BBC video #7)",
    "collocations": [
      "devalued brand"
    ]
  },
  {
    "id": 180,
    "group": 6,
    "word": "Core business",
    "pos": "Noun Phrase",
    "level": "B2",
    "enDef": "The primary, original product or service a brand is famous for",
    "arMeaning": "النشاط الأساسي للشركة",
    "example": "Care and control are vital whenever a luxury brand moves beyond its core business.",
    "examCue": "C___ b_______ (Bulgari BBC video #6)",
    "collocations": [
      "move beyond core business"
    ]
  }
];

  window.NAHN_VOCAB_DATA = {
    groups: VOCAB_GROUPS,
    words: VOCAB_WORDS,
    getGroupWords(groupId) {
      return VOCAB_WORDS.filter((w) => w.group === Number(groupId));
    },
    getWordById(id) {
      return VOCAB_WORDS.find((w) => w.id === Number(id)) || null;
    }
  };
})(window);
