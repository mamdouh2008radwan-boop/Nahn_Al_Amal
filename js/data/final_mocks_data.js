(function (window) {
  'use strict';

  window.NAHN_FINAL_MOCKS = [
  {
    "id": "final_1",
    "mockNumber": 1,
    "title": "Final Mock Exam #1 — Official Fall 2026 Pattern (40 Marks)",
    "subtitle": "مطابق تماماً لشيت المراجعة الرسمي (CV + Cover Letter + Emails + LinkedIn + Interviews)",
    "durationMinutes": 60,
    "maxMarks": 40,
    "questions": [
      {
        "kind": "tf",
        "points": 0.5,
        "topic": "CV Writing",
        "q": "[CV Q1.1] Listing your full street address and apartment number is strictly required on a modern corporate CV; writing only Cairo, Egypt is unacceptable.",
        "answer": false,
        "explanation": "FALSE — المدينة والدولة فقط هو المعيار الحديث."
      },
      {
        "kind": "tf",
        "points": 0.5,
        "topic": "CV Writing",
        "q": "[CV Q1.2] Adding a customized LinkedIn URL (linkedin.com/in/your-name) to your CV header is good professional practice.",
        "answer": true,
        "explanation": "TRUE."
      },
      {
        "kind": "tf",
        "points": 0.5,
        "topic": "CV Writing",
        "q": "[CV Q1.3] Details such as Date of Birth, Marital Status, and Nationality should be removed from a modern ATS-friendly CV to prevent bias.",
        "answer": true,
        "explanation": "TRUE."
      },
      {
        "kind": "tf",
        "points": 0.5,
        "topic": "CV Writing",
        "q": "[CV Q1.4] Writing your phone number with an international country code (+20 100 555 0199) makes it accessible for recruiters.",
        "answer": true,
        "explanation": "TRUE."
      },
      {
        "kind": "tf",
        "points": 0.5,
        "topic": "CV Writing",
        "q": "[CV Q1.5] Including labels 'E-mail:' and 'Phone:' before contact details is mandatory because hiring managers cannot recognize them without labels.",
        "answer": false,
        "explanation": "FALSE — الكلمتان اختياريتان (Optional)."
      },
      {
        "kind": "tf",
        "points": 0.5,
        "topic": "CV Writing",
        "q": "[CV Q1.6] Using a casual nickname email (gamer.king99@gmail.com) is acceptable as long as you check it regularly.",
        "answer": false,
        "explanation": "FALSE — يجب استخدام إيميل رسمي باسمك."
      },
      {
        "kind": "ordering",
        "points": 5,
        "topic": "CV Writing",
        "q": "[CV Q2 — 5 Marks] Arrange Laila's 10 CV blocks in exact reverse-chronological order (Header → Profile → Experience 2025→2024→2023 → Education → Certs → Activities → Skills → Languages):",
        "items": [
          "LAILA AHMED FAWZY | Cairo, Egypt | laila.fawzy@gmail.com | +20 122 345 6789 | linkedin.com/in/laila-fawzy",
          "Profile: Marketing graduate with nearly two years of social media and content experience... Ready to grow Talabat's online audience.",
          "Social Media Executive | Breadfast — Mar 2025 – Present",
          "Content Marketing Intern | Swvl — Jul 2024 – Sep 2024",
          "Marketing Intern | Jumia Egypt — Jun 2023 – Aug 2023",
          "Bachelor of Business Administration (Marketing) – Cairo University | 2021 – 2025 | GPA 3.4",
          "Google Digital Marketing & E-commerce Certificate (2025)",
          "Head of Marketing Committee | Cairo University Student Union — 2023 – 2024",
          "Technical: Meta Ads Manager · Google Analytics · Canva · Excel | Soft: Teamwork · Problem-solving",
          "Arabic – Native · English – C1 · French – A2"
        ],
        "explanation": "الترتيب الرسمي: 1.D 2.G 3.I 4.B 5.F 6.H 7.E 8.J 9.C 10.A."
      },
      {
        "kind": "open",
        "points": 2,
        "topic": "CV Writing",
        "q": "[CV Q3a — 2 Marks] Write TWO exact ATS keywords from the Talabat Job Advert (social media campaigns, Instagram, TikTok, email, Google Analytics, Meta Ads Manager, Canva, Microsoft Excel) that appear in Laila's CV.",
        "modelAnswer": "Google Analytics, Canva",
        "keywords": [
          "google analytics",
          "canva",
          "meta ads",
          "excel",
          "social media",
          "instagram",
          "tiktok",
          "campaigns"
        ],
        "rubric": "1 mark per valid matching keyword.",
        "explanation": "أي كلمتين تقنيتين مطابقتين من الإعلان والـ CV."
      },
      {
        "kind": "open",
        "points": 3,
        "topic": "CV Writing",
        "q": "[CV Q3b — 3 Marks] Rewrite Laila's notes as ONE CV bullet point (Action Verb + Result with numbers, NO 'I'): 'at Breadfast I post on Instagram and TikTok every day – followers went from 8k to 20k in 6 months'",
        "modelAnswer": "Grew Breadfast's Instagram and TikTok followers from 8,000 to 20,000 in six months by posting daily content.",
        "keywords": [
          "grew",
          "increased",
          "boosted",
          "expanded",
          "8,000",
          "20,000",
          "150%"
        ],
        "rubric": "1m past-tense action verb + 1m quantified result + 1m clean 1-2 line bullet without 'I'.",
        "explanation": "النموذج الرسمي بـ 3/3 درجات."
      },
      {
        "kind": "spot",
        "points": 1.5,
        "topic": "Cover Letter",
        "q": "[Cover Letter Q4.1 — 1.5m] Rewrite the informal greeting 'Hi,' formally for an unknown Hiring Manager.",
        "wrongPart": "Hi,",
        "modelAnswer": "Dear Hiring Manager,",
        "keywords": [
          "dear",
          "hiring",
          "manager"
        ],
        "rubric": "1.5 marks for formal greeting.",
        "explanation": "Dear Hiring Manager,."
      },
      {
        "kind": "spot",
        "points": 1.5,
        "topic": "Cover Letter",
        "q": "[Cover Letter Q4.2 — 1.5m] Replace 'I am good with people and everybody likes me.' with concrete CV evidence.",
        "wrongPart": "I am good with people and everybody likes me.",
        "modelAnswer": "I designed 40+ social media posts in Canva for Jumia and tracked campaign open rates using Google Analytics.",
        "keywords": [
          "canva",
          "google analytics",
          "designed",
          "tracked",
          "led",
          "40"
        ],
        "rubric": "1.5 marks for specific CV evidence in formal tone.",
        "explanation": "استبدل الجملة العامة بدليل ملموس من الـ CV."
      },
      {
        "kind": "spot",
        "points": 1.5,
        "topic": "Cover Letter",
        "q": "[Cover Letter Q4.3 — 1.5m] Rewrite 'I want this job because I need a good company to learn and make money.' to focus on Talabat's value.",
        "wrongPart": "I want this job because I need a good company to learn and make money.",
        "modelAnswer": "I am particularly interested in this role because I admire Talabat's creative campaigns and believe my experience can help grow your online audience.",
        "keywords": [
          "interested",
          "admire",
          "talabat",
          "contribute",
          "help",
          "experience"
        ],
        "rubric": "1.5 marks for employer-focused formal motivation.",
        "explanation": "ركّز على قيمة الشركة وما ستقدمه أنت لها."
      },
      {
        "kind": "spot",
        "points": 1.5,
        "topic": "Cover Letter",
        "q": "[Cover Letter Q4.4 — 1.5m] Rewrite 'Check the attached CV. Thanks, Laila' formally to match 'Dear Hiring Manager,'.",
        "wrongPart": "Check the attached CV. Thanks, Laila",
        "modelAnswer": "Please find my CV attached. Thank you for considering my application. Yours faithfully, Laila Ahmed Fawzy",
        "keywords": [
          "please find",
          "attached",
          "yours faithfully",
          "laila"
        ],
        "rubric": "1.5 marks for polite CV reference + Yours faithfully + full name.",
        "explanation": "Please find my CV attached + Yours faithfully + الاسم الكامل."
      },
      {
        "kind": "tf",
        "points": 1,
        "topic": "Cover Letter",
        "q": "[Cover Letter Q5.1] A cover letter replaces your CV, so you do not need to attach your CV.",
        "answer": false,
        "explanation": "FALSE — يُرسل مع الـ CV."
      },
      {
        "kind": "tf",
        "points": 1,
        "topic": "Cover Letter",
        "q": "[Cover Letter Q5.2] You should copy the exact job title and company name from the job advert.",
        "answer": true,
        "explanation": "TRUE."
      },
      {
        "kind": "tf",
        "points": 1,
        "topic": "Cover Letter",
        "q": "[Cover Letter Q5.3] A cover letter should start with your name and contact details at the top, before the greeting.",
        "answer": true,
        "explanation": "TRUE."
      },
      {
        "kind": "ordering",
        "points": 5,
        "topic": "Formal Emails",
        "q": "[Email Q6 — 5 Marks] Arrange the 7 parts of Laila's interview confirmation email to Ms. Salma Nabil in exact order:",
        "items": [
          "Subject: Interview Confirmation – Digital Marketing Coordinator, Thursday 10 AM",
          "Dear Ms. Nabil,",
          "I am writing to confirm my interview for the Digital Marketing Coordinator position on Thursday at 10:00 AM.",
          "I would also like to ask whether I should bring a printed copy of my portfolio, which includes my recent campaigns for Breadfast.",
          "Thank you for this opportunity. Please let me know if I need to prepare anything else.",
          "Kind regards,",
          "Laila Ahmed Fawzy | Marketing Graduate, Cairo University | +20 122 345 6789"
        ],
        "explanation": "1.D 2.F 3.C 4.G 5.A 6.E 7.B."
      },
      {
        "kind": "mcq",
        "points": 1,
        "topic": "Emails",
        "q": "[Email Q7.1] Classify: 'I'm afraid I can't make it on Thursday.'",
        "options": [
          "Formal (F)",
          "Semi-Formal (SF)"
        ],
        "answer": 1,
        "explanation": "Semi-Formal (SF)."
      },
      {
        "kind": "mcq",
        "points": 1,
        "topic": "Emails",
        "q": "[Email Q7.2] Classify: 'I would be delighted to accept your invitation.'",
        "options": [
          "Formal (F)",
          "Semi-Formal (SF)"
        ],
        "answer": 0,
        "explanation": "Formal (F)."
      },
      {
        "kind": "mcq",
        "points": 1,
        "topic": "Emails",
        "q": "[Email Q7.3] Classify: 'Unfortunately, I have already made other arrangements.'",
        "options": [
          "Formal (F)",
          "Semi-Formal (SF)"
        ],
        "answer": 0,
        "explanation": "Formal (F)."
      },
      {
        "kind": "mcq",
        "points": 1,
        "topic": "Emails",
        "q": "[Email Q7.4] Classify: 'All the best,'",
        "options": [
          "Formal (F)",
          "Semi-Formal (SF)"
        ],
        "answer": 1,
        "explanation": "Semi-Formal (SF)."
      },
      {
        "kind": "mcq",
        "points": 1.5,
        "topic": "LinkedIn",
        "q": "[LinkedIn Q8.1] Which part of your LinkedIn profile matters MOST for search ranking?",
        "options": [
          "Interests",
          "Your Headline",
          "Background Banner",
          "Hobbies"
        ],
        "answer": 1,
        "explanation": "Your Headline هو الأهم في بحث الريكروتر."
      },
      {
        "kind": "mcq",
        "points": 1.5,
        "topic": "LinkedIn",
        "q": "[LinkedIn Q8.2] If photo visibility is '1st-Degree Connections Only', what do outside recruiters see?",
        "options": [
          "Zoomed banner",
          "A blank, gray default silhouette",
          "Decorative name",
          "Warning message"
        ],
        "answer": 1,
        "explanation": "A blank, gray default silhouette."
      },
      {
        "kind": "mcq",
        "points": 1.5,
        "topic": "LinkedIn",
        "q": "[LinkedIn Q8.3] How should you format your LinkedIn 'About' section?",
        "options": [
          "One 300-word block",
          "Three short paragraphs: Who, Proof, Contact",
          "Casual slang",
          "High school list"
        ],
        "answer": 1,
        "explanation": "ثلاث فقرات قصيرة."
      },
      {
        "kind": "gap",
        "points": 1.5,
        "topic": "Job Interviews",
        "q": "[Interview Q9.1] In the STAR method, S = Situation, T = Task, A = A_____, R = Result.",
        "answer": "Action",
        "accepted": [
          "action"
        ],
        "explanation": "Action."
      },
      {
        "kind": "gap",
        "points": 1.5,
        "topic": "Word Forms",
        "q": "[Grammar Q9.2] Where is the best place to go for _____ (ADVISE) about starting a business?",
        "answer": "advice",
        "accepted": [
          "advice"
        ],
        "explanation": "advise (v) → advice (n)."
      },
      {
        "kind": "gap",
        "points": 1.5,
        "topic": "Feedback",
        "q": "[Feedback Q9.3] Constructive response: 'Right, I'll certainly b___ that in mind for next time.'",
        "answer": "bear",
        "accepted": [
          "bear"
        ],
        "explanation": "bear that in mind."
      }
    ]
  },
  {
    "id": "final_2",
    "mockNumber": 2,
    "title": "Final Mock Exam #2 — Engineering Track Simulation (40 Marks)",
    "subtitle": "محاكاة هندسية متكاملة لطلاب EUI (Embedded AI + Cover Letter + Emails + LinkedIn + STAR)",
    "durationMinutes": 60,
    "maxMarks": 40,
    "questions": [
      {
        "kind": "mcq",
        "points": 1.5,
        "topic": "CV Writing",
        "q": "[Q1] What percentage of CVs typically pass the ATS gatekeeper to reach a human?",
        "options": [
          "Top 10%–20%",
          "Top 50%–60%",
          "Top 75%–85%",
          "100%"
        ],
        "answer": 0,
        "explanation": "Top 10%–20% فقط."
      },
      {
        "kind": "mcq",
        "points": 1.5,
        "topic": "LinkedIn",
        "q": "[Q2] Choose the highest-ranking LinkedIn Headline for an EUI Computer Engineering student:",
        "options": [
          "Passionate EUI student looking for any job",
          "Computer Engineering Undergrad | Python, C++ & Embedded AI | Seeking Summer 2026 Internship",
          "Hard worker, fast learner, team player",
          "Class of 2030 student available now"
        ],
        "answer": 1,
        "explanation": "التخصص + الأدوات التقنية الدقيقة + التدريب المستهدف."
      },
      {
        "kind": "mcq",
        "points": 1.5,
        "topic": "Emails",
        "q": "[Q3] Which Subject Line should you OPEN immediately?",
        "options": [
          "Document",
          "URGENT!!! Open Now!!!",
          "Project Proposal Review: Engineering Team, Wednesday 2 PM",
          "re: re: fwd: (no subject)"
        ],
        "answer": 2,
        "explanation": "محدد بالموضوع والفريق واليوم والساعة."
      },
      {
        "kind": "mcq",
        "points": 1.5,
        "topic": "Modals",
        "q": "[Q4] Choose the grammatically & professionally correct workplace sentence:",
        "options": [
          "Must I to send the captions?",
          "We mustn't download confidential client data onto personal USB drives.",
          "I mustn't attend lectures on Friday because it's a holiday.",
          "We must to wear blazers."
        ],
        "answer": 1,
        "explanation": "mustn't للمنع الصارم ولا يتبعها to أبداً."
      },
      {
        "kind": "mcq",
        "points": 1.5,
        "topic": "Feedback",
        "q": "[Q5] Which response to feedback about a missed deadline is constructive?",
        "options": [
          "'It's not my fault; my partner was late.'",
          "'I appreciate that feedback. I'll certainly take those comments into account and start exporting earlier.'",
          "'Good work cannot be rushed.'",
          "'You always complain.'"
        ],
        "answer": 1,
        "explanation": "شكر + التزام عملي مستقبلي بدون دفاعية."
      },
      {
        "kind": "mcq",
        "points": 1.5,
        "topic": "Data",
        "q": "[Q6] Which visual chart is BEST for showing quarterly growth trends from Q1 to Q4?",
        "options": [
          "Pie Chart",
          "Line Graph",
          "Bar Chart",
          "Table"
        ],
        "answer": 1,
        "explanation": "Line Graph للتغيرات عبر الزمن."
      },
      {
        "kind": "tf",
        "points": 1,
        "topic": "CV Writing",
        "q": "[Q7] Adding robot emojis (🤖) improves ATS readability for Robotics students.",
        "answer": false,
        "explanation": "FALSE — الرموز التعبيرية تكسر ATS parsing."
      },
      {
        "kind": "tf",
        "points": 1,
        "topic": "Cover Letter",
        "q": "[Q8] If you greet someone with 'Dear Dr. Omar Ramadan,', you should sign off with 'Yours sincerely,'.",
        "answer": true,
        "explanation": "TRUE — الاسم معروف → Yours sincerely."
      },
      {
        "kind": "tf",
        "points": 1,
        "topic": "LinkedIn",
        "q": "[Q9] Your LinkedIn 'Skills' section acts as searchable filter keywords for recruiters.",
        "answer": true,
        "explanation": "TRUE."
      },
      {
        "kind": "tf",
        "points": 1,
        "topic": "Job Interviews",
        "q": "[Q10] Saying 'I have no weaknesses' is the best way to impress an interviewer.",
        "answer": false,
        "explanation": "FALSE — يُظهر ضعف الوعي بالذات."
      },
      {
        "kind": "tf",
        "points": 1,
        "topic": "Emails",
        "q": "[Q11] In CRAFT prompting, 'C' stands for Context and 'F' stands for Format.",
        "answer": true,
        "explanation": "TRUE."
      },
      {
        "kind": "tf",
        "points": 1,
        "topic": "Strategy",
        "q": "[Q12] All four PEST factors are external influences over which companies have little or no control.",
        "answer": true,
        "explanation": "TRUE."
      },
      {
        "kind": "ordering",
        "points": 4,
        "topic": "CV Writing",
        "q": "[Q13 — 4 Marks] Arrange Karim's 8 Engineering CV sections in exact reverse-chronological order:",
        "items": [
          "KARIM HASSAN | Cairo, Egypt | karim.hassan@gmail.com | +20 100 222 3344 | linkedin.com/in/karim-hassan",
          "Profile: Computer Engineering student skilled in Python, C++, and Edge AI.",
          "Robotics Intern | NileTech — Jun 2026 – Present",
          "Embedded AI Developer | SmartLab — Jan 2025 – Aug 2025",
          "B.Sc. in Computer Engineering – EUI | 2024 – 2028 | GPA 3.85",
          "Vice President | EUI Robotics Club — 2025 – 2026",
          "Technical Skills: Python, C++, Raspberry Pi, ESP32, GitHub, YOLOv8",
          "Languages: Arabic (Native), English (B2), German (A2)"
        ],
        "explanation": "الترتيب العكسي يضع 2026 فوق 2025."
      },
      {
        "kind": "ordering",
        "points": 4,
        "topic": "Formal Emails",
        "q": "[Q14 — 4 Marks] Arrange the 7 blocks of Karim's Technical Interview Confirmation email:",
        "items": [
          "Subject: Technical Interview Confirmation – Embedded Systems Intern, Monday 11 AM",
          "Dear Dr. El-Sayed,",
          "I am writing to confirm my attendance at the technical interview on Monday at 11:00 AM.",
          "I have also attached a link to my GitHub repository showcasing my recent Raspberry Pi and C++ projects.",
          "Thank you for your time. Please let me know if I should bring my laptop for the coding test.",
          "Kind regards,",
          "Karim Hassan | Computer Engineering Student, EUI | +20 100 222 3344"
        ],
        "explanation": "Subject → Greeting → Purpose → Details → Thanks/CTA → Closing → Signature."
      },
      {
        "kind": "gap",
        "points": 1,
        "topic": "Word Forms",
        "q": "[Q15] Startups can seek _____ (FINANCE) backing from a business angel.",
        "answer": "financial",
        "accepted": [
          "financial"
        ],
        "explanation": "financial backing."
      },
      {
        "kind": "gap",
        "points": 1,
        "topic": "Word Forms",
        "q": "[Q16] Do you know the names of the _____ (FOUND) of Fairphone?",
        "answer": "founders",
        "accepted": [
          "founders"
        ],
        "explanation": "founders."
      },
      {
        "kind": "gap",
        "points": 1,
        "topic": "Phrasal Verbs",
        "q": "[Q17] The risky campaign really p___ off when sales jumped 40%.",
        "answer": "paid",
        "accepted": [
          "paid",
          "paid off"
        ],
        "explanation": "paid off."
      },
      {
        "kind": "gap",
        "points": 1,
        "topic": "PESTLE",
        "q": "[Q18] PEST is extended to PESTLE by adding Legal and E____________ factors.",
        "answer": "Environmental",
        "accepted": [
          "environmental"
        ],
        "explanation": "Environmental."
      },
      {
        "kind": "gap",
        "points": 1,
        "topic": "Cover Letter",
        "q": "[Q19] Addressing 'Dear Hiring Manager,' requires closing with 'Yours f_________,'.",
        "answer": "faithfully",
        "accepted": [
          "faithfully",
          "yours faithfully"
        ],
        "explanation": "Yours faithfully."
      },
      {
        "kind": "gap",
        "points": 1,
        "topic": "Modals",
        "q": "[Q20] We have plenty of time, so you _____ (mustn't / don't have to) finish tonight.",
        "answer": "don't have to",
        "accepted": [
          "don't have to",
          "dont have to",
          "do not have to"
        ],
        "explanation": "don't have to = اختياري / غير ضروري."
      },
      {
        "kind": "spot",
        "points": 2.5,
        "topic": "Cover Letter",
        "q": "[Q21 — 2.5m] Rewrite this weak Cover Letter line formally with real engineering proof: 'Hey guys, I'm super smart and know lots of coding stuff so please hire me ASAP.'",
        "wrongPart": "Hey guys / lots of coding stuff / hire me ASAP",
        "modelAnswer": "Dear Hiring Manager, I am writing to apply for the Software Engineering Internship. Through my projects at EUI, I have developed strong hands-on skills in Python, C++, and computer vision, and I would welcome the opportunity to contribute to your team.",
        "keywords": [
          "dear",
          "writing",
          "apply",
          "python",
          "skills",
          "contribute"
        ],
        "rubric": "Formal greeting + concrete tech stack + employer-focused tone.",
        "explanation": "تحويل كامل من أسلوب كاجوال إلى أسلوب هندسي رسمي."
      },
      {
        "kind": "spot",
        "points": 2.5,
        "topic": "Emails",
        "q": "[Q22 — 2.5m] Rewrite this bad email formally for Dr. Ramadan: 'Subject: HELP!! hey doc i cant find unit 6 slides send asap thx'",
        "wrongPart": "HELP!! / hey doc / cant find / asap thx",
        "modelAnswer": "Subject: Request for Unit 6 Lecture Slides – Business English. Dear Dr. Ramadan, I am writing to ask if you could kindly share the Unit 6 slides, as I am unable to locate them on Canvas. Thank you for your time. Kind regards, Mamdouh Radwan",
        "keywords": [
          "subject",
          "dear",
          "ramadan",
          "locate",
          "thank",
          "regards"
        ],
        "rubric": "Clear subject + formal greeting + 'locate' + polite thank-you + sign-off.",
        "explanation": "إزالة الحروف الكبيرة والعامية واستبدالها بإيميل رسمي موجز."
      },
      {
        "kind": "open",
        "points": 3,
        "topic": "CV Writing",
        "q": "[Q23 — 3 Marks] Turn these notes into ONE full-mark CV bullet point (Past-Tense Action Verb + Metric, NO 'I'): 'I built a medicine sorting camera machine using Python and trained it on 5,000 images reaching 95% accuracy.'",
        "modelAnswer": "Engineered an automated Python computer-vision pharmaceutical sorting system trained on 5,000 images, achieving 95% classification accuracy.",
        "keywords": [
          "engineered",
          "developed",
          "built",
          "python",
          "5,000",
          "95%"
        ],
        "rubric": "1m past-tense action verb + 1m numbers/result + 1m clean 1-2 line bullet without 'I'.",
        "explanation": "معادلة الـ 3 درجات الكاملة."
      },
      {
        "kind": "open",
        "points": 3,
        "topic": "Job Interviews",
        "q": "[Q24 — 3 Marks] Write a concise, professional answer to 'What is your greatest weakness?' (Real minor habit + concrete improvement action).",
        "modelAnswer": "In the past, I sometimes spent too long perfecting technical documentation before sharing early drafts with teammates. To improve this, I now set milestone deadlines and push versioned drafts to GitHub 24 hours early for peer feedback.",
        "keywords": [
          "past",
          "improve",
          "now",
          "draft",
          "feedback",
          "deadline"
        ],
        "rubric": "Honest minor work habit + active system built to overcome it.",
        "explanation": "إجابة احترافية تُظهر وعياً ذاتياً ونضجاً هندسياً."
      }
    ]
  },
  {
    "id": "final_3",
    "mockNumber": 3,
    "title": "Final Mock Exam #3 — Hard-Mode Trap-Breaker (40 Marks)",
    "subtitle": "أصعب الفخاخ الممكنة في الامتحان النهائي — لو جبت فوق 36 هنا فـ 40/40 في جيبك!",
    "durationMinutes": 60,
    "maxMarks": 40,
    "questions": [
      {
        "kind": "tf",
        "points": 1,
        "topic": "Cover Letter",
        "q": "[Trap 1] Closing with 'Yours faithfully,' after writing 'Dear Ms. Salma Nabil,' is correct formal British style.",
        "answer": false,
        "explanation": "FALSE — الاسم معروف → Yours sincerely!"
      },
      {
        "kind": "tf",
        "points": 1,
        "topic": "CV Writing",
        "q": "[Trap 2] On an ATS CV, contact labels like 'E-mail:' and 'Phone:' are optional rather than mandatory.",
        "answer": true,
        "explanation": "TRUE — انتبه للصياغة المقلوبة هنا! الكلمتان فعلاً optional."
      },
      {
        "kind": "tf",
        "points": 1,
        "topic": "Cover Letter",
        "q": "[Trap 3] The 'Why this company?' paragraph should mainly focus on what salary and training the company will give you.",
        "answer": false,
        "explanation": "FALSE — يركز على إعجابك بالشركة وما تقدمه لها."
      },
      {
        "kind": "tf",
        "points": 1,
        "topic": "Emails",
        "q": "[Trap 4] 'We are looking forward to seeing you.' is Formal, while 'Looking forward to seeing you soon!' is Semi-Formal.",
        "answer": true,
        "explanation": "TRUE."
      },
      {
        "kind": "tf",
        "points": 1,
        "topic": "LinkedIn",
        "q": "[Trap 5] Writing 'Student looking for exciting opportunities' in your LinkedIn headline maximizes recruiter discovery.",
        "answer": false,
        "explanation": "FALSE — تفتقر للمسميات الوظيفية والأدوات التقنية."
      },
      {
        "kind": "tf",
        "points": 1,
        "topic": "Modals",
        "q": "[Trap 6] 'Staff must never use personal emails for work' is grammatically correct without writing 'mustn't'.",
        "answer": true,
        "explanation": "TRUE — لأن never تقوم بالنفي (تجنب النفي المزدوج!)."
      },
      {
        "kind": "tf",
        "points": 1,
        "topic": "Feedback",
        "q": "[Trap 7] In Unit 8, giving ONLY positive feedback when serious issues exist is considered the optimal balanced approach.",
        "answer": false,
        "explanation": "FALSE — التوازن يجمع الإيجابي ثم التطويري البنّاء."
      },
      {
        "kind": "tf",
        "points": 1,
        "topic": "Luxury",
        "q": "[Trap 8] Stretching a luxury brand into areas where it lacks credibility causes the brand to become devalued.",
        "answer": true,
        "explanation": "TRUE."
      },
      {
        "kind": "mcq",
        "points": 1.5,
        "topic": "Emails",
        "q": "[Q9] Which email declining phrase is SEMI-FORMAL?",
        "options": [
          "I am afraid that I will be unable to attend.",
          "Unfortunately, I have already made other arrangements.",
          "Although Mr. Ali is unable to attend, Omar will take his place.",
          "I'm sorry, but I won't be able to come."
        ],
        "answer": 3,
        "explanation": "I'm sorry, but I won't be able to come = Semi-Formal."
      },
      {
        "kind": "mcq",
        "points": 1.5,
        "topic": "CV Writing",
        "q": "[Q10] Which CV action verb shows the STRONGEST technical agency?",
        "options": [
          "Attended meetings",
          "Helped with coding when asked",
          "Architected ensemble classification models achieving 96.7% F1-score",
          "Was responsible for some data"
        ],
        "answer": 2,
        "explanation": "Architected + أداة دقيقة + 96.7%."
      },
      {
        "kind": "mcq",
        "points": 1.5,
        "topic": "LinkedIn",
        "q": "[Q11] How should LinkedIn Work Experience descriptions be written?",
        "options": [
          "Long 5-line paragraphs",
          "Short 1-to-2-line bullet points starting with a strong action verb",
          "Sentences starting with 'My duties included...'",
          "All internships combined in one block"
        ],
        "answer": 1,
        "explanation": "LinkedIn MCQ #6."
      },
      {
        "kind": "mcq",
        "points": 1.5,
        "topic": "Strategy",
        "q": "[Q12] Which collocation pair is 100% CORRECT?",
        "options": [
          "takeover player / cut lines",
          "takeover bid / cut costs",
          "profit bid / tackle strategy",
          "emerging plans / major bid"
        ],
        "answer": 1,
        "explanation": "takeover bid وcut costs."
      },
      {
        "kind": "mcq",
        "points": 1.5,
        "topic": "Data",
        "q": "[Q13] To compare current Stock Levels vs. Projected Needs side-by-side, which chart is best?",
        "options": [
          "Pie Chart",
          "Line Graph",
          "Bar Chart",
          "Mind Map"
        ],
        "answer": 2,
        "explanation": "Bar Chart للمقارنات الثابتة جنباً إلى جنب."
      },
      {
        "kind": "mcq",
        "points": 1.5,
        "topic": "Job Interviews",
        "q": "[Q14] Which question is a 'behavioral interview question' requiring the STAR method?",
        "options": [
          "'What is your GPA?'",
          "'Tell me about a time you resolved a conflict inside a project team.'",
          "'Where do you live?'",
          "'Can you start in July?'"
        ],
        "answer": 1,
        "explanation": "الأسئلة التي تبدأ بـ Tell me about a time... سلوكية وتُحل بـ STAR."
      },
      {
        "kind": "gap",
        "points": 1,
        "topic": "Word Forms",
        "q": "[Q15] Do you think _____ (ENTREPRENEUR) talent is unique to some people?",
        "answer": "entrepreneurial",
        "accepted": [
          "entrepreneurial"
        ],
        "explanation": "entrepreneurial."
      },
      {
        "kind": "gap",
        "points": 1,
        "topic": "Word Forms",
        "q": "[Q16] Which supermarket chains offer the most _____ (COMPETE) prices in Egypt?",
        "answer": "competitive",
        "accepted": [
          "competitive"
        ],
        "explanation": "competitive."
      },
      {
        "kind": "gap",
        "points": 1,
        "topic": "Word Forms",
        "q": "[Q17] Is Fairphone a good investment for the company's _____ (BACK)?",
        "answer": "backers",
        "accepted": [
          "backers"
        ],
        "explanation": "backers (اسم الشخص بالجمع)."
      },
      {
        "kind": "gap",
        "points": 1,
        "topic": "Phrasal Verbs",
        "q": "[Q18] We must c___ up with a strategy to deal with risks before launch.",
        "answer": "come",
        "accepted": [
          "come",
          "come up with"
        ],
        "explanation": "come up with."
      },
      {
        "kind": "gap",
        "points": 1,
        "topic": "Data",
        "q": "[Q19] Spending money left after paying taxes is called d_________ income.",
        "answer": "disposable",
        "accepted": [
          "disposable"
        ],
        "explanation": "disposable income."
      },
      {
        "kind": "gap",
        "points": 1,
        "topic": "Emails",
        "q": "[Q20] Email Detective #3 forgot to replace [Your Name] and left the S______ Line blank.",
        "answer": "Subject",
        "accepted": [
          "subject",
          "subject line"
        ],
        "explanation": "Subject Line."
      },
      {
        "kind": "gap",
        "points": 1,
        "topic": "Feedback",
        "q": "[Q21] Explore step in feedback: 'Can you be a bit more s_______ about which slides need editing?'",
        "answer": "specific",
        "accepted": [
          "specific"
        ],
        "explanation": "Can you be a bit more specific about...?"
      },
      {
        "kind": "gap",
        "points": 1,
        "topic": "Cover Letter",
        "q": "[Q22] Replace 'Read my CV' with: 'Please f___ my CV attached.'",
        "answer": "find",
        "accepted": [
          "find"
        ],
        "explanation": "Please find my CV attached."
      },
      {
        "kind": "ordering",
        "points": 5,
        "topic": "Cover Letter",
        "q": "[Q23 — 5 Marks] Arrange the 6 complete parts of a formal Cover Letter addressed to Ms. Salma Nabil (known name):",
        "items": [
          "Laila Ahmed Fawzy | Cairo, Egypt | laila.fawzy@gmail.com | +20 122 345 6789",
          "Dear Ms. Nabil,",
          "Purpose: I am writing to apply for the Digital Marketing Coordinator position at Talabat Egypt.",
          "Qualifications: At Breadfast, I grew Instagram and TikTok followers from 8,000 to 20,000 in six months, and at Swvl I tracked email campaigns with Google Analytics.",
          "Why Talabat: I admire Talabat's creative regional campaigns and am eager to contribute my data-driven content skills to expand your audience.",
          "Closing: Please find my CV attached. Thank you for considering my application; I would welcome the opportunity to discuss my fit. Yours sincerely, Laila Ahmed Fawzy"
        ],
        "explanation": "بيانات التواصل أعلى الخطاب → التحية → الغرض → الأدلة → لماذا هذه الشركة → الختام + Yours sincerely."
      },
      {
        "kind": "spot",
        "points": 4,
        "topic": "CV Writing",
        "q": "[Q24 — 4 Marks] Fix this 'ATS Nightmare' CV entry into a clean role header + ONE quantified bullet point: 'Cool Uni Stuff 🚀: I was responsible for wiring our smart car and buying wires from Bab El-Louk. Motor response became 30% faster.'",
        "wrongPart": "Informal title, emoji, passive 'was responsible for', irrelevant errand",
        "modelAnswer": "Embedded Systems Developer – EUI Robotics Club | Designed and tested Arduino C++ motor-control wiring for an autonomous vehicle prototype, reducing response latency by 30%.",
        "keywords": [
          "designed",
          "engineered",
          "programmed",
          "30%",
          "arduino",
          "motor"
        ],
        "rubric": "Clean title without emojis + strong past-tense action verb + 30% metric + no 'I' or errands.",
        "explanation": "إزالة الإيموجي واللغة السلبية وتفاصيل الشراء غير المهنية."
      },
      {
        "kind": "open",
        "points": 3,
        "topic": "Feedback",
        "q": "[Q25 — 3 Marks] Write a 3-line balanced feedback snippet for a teammate (Rami) who wrote an engaging video script but failed to share the practice schedule on time (Positive + Developmental + Future Advice).",
        "modelAnswer": "Positive: 'I think you did a very good job of writing an engaging script for our video.'\nDevelopmental: 'However, it was your responsibility to share the practice schedule, and the team didn't receive the link on time.'\nFuture Advice: 'I think in the future if you posted the schedule two days early, that might help everyone rehearse together.'",
        "keywords": [
          "good job",
          "impressed",
          "responsibility",
          "future",
          "help",
          "next time"
        ],
        "rubric": "1m Positive praise + 1m Calm developmental note + 1m Future-focused advice.",
        "explanation": "تطبيق كامل لنموذج Unit 8 Scenario 2."
      },
      {
        "kind": "open",
        "points": 3,
        "topic": "Job Interviews",
        "q": "[Q26 — 3 Marks] Write a concise STAR answer to: 'Tell me about a time you delivered a challenging project under a tight deadline.'",
        "modelAnswer": "Situation: Our team had two months to deliver 27 integrated hardware-software STEM prototypes. Task: I needed to standardize sensor testing and code deployment without sacrificing quality. Action: I built modular Raspberry Pi and ESP32 templates and tracked daily milestones with my co-founder. Result: We delivered 100% of projects on schedule with working live dashboards.",
        "keywords": [
          "situation",
          "task",
          "action",
          "result"
        ],
        "rubric": "Clearly addresses S, T, A, and measurable R in formal English.",
        "explanation": "هيكل STAR الكامل بإنجاز رقمي حقيقي."
      }
    ]
  }
];
})(window);
