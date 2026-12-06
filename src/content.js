window.APP_DATA = {
  categories: [
    { id: "personal", label: "الشخصية والدوافع", en: "Personal & Motivation", icon: "◉" },
    { id: "security", label: "المهارات الأمنية والإجراءات", en: "Security Skills & Procedures", icon: "⬟" },
    { id: "behavior", label: "المواقف السلوكية", en: "Behavioral Situations", icon: "✳" },
    { id: "reporting", label: "التقارير والمراقبة", en: "Reports & Monitoring", icon: "⌕" },
    { id: "closing", label: "الأسئلة الختامية", en: "Closing Questions", icon: "→" }
  ],
  questions: [
    { id:"q01", category:"personal", title:"Tell us about yourself.", q:"Tell us about yourself.", answer:"I am a responsible and hardworking person. I have experience in security and dealing with people. I am alert, disciplined, and able to follow instructions.", priority:"أولوية عالية" },
    { id:"q02", category:"personal", title:"Why do you want to work at the U.S. Embassy?", q:"Why do you want to work at the U.S. Embassy?", answer:"I want to work in a professional international environment. I respect the Embassy's security standards, and I believe I can contribute through discipline and responsibility.", priority:"أولوية عالية" },
    { id:"q03", category:"personal", title:"What do you know about this position?", q:"What do you know about this position?", answer:"It is an unarmed security position. The main duties are protecting people and facilities, controlling access, screening visitors, and reporting suspicious activities.", priority:"أولوية عالية" },
    { id:"q04", category:"personal", title:"Why should we hire you?", q:"Why should we hire you?", answer:"Because I am reliable, alert, disciplined, and committed to following security procedures. I can work well with a team.", priority:"أولوية عالية" },
    { id:"q05", category:"personal", title:"What are the most important qualities of a security guard?", q:"What are the most important qualities of a security guard?", answer:"Alertness, honesty, patience, discipline, good communication, and responsibility.", priority:"أولوية عالية" },
    { id:"q06", category:"security", title:"Unauthorized entry", q:"What would you do if someone tried to enter without authorization?", answer:"I would politely stop the person, explain the access rules, and contact my supervisor.", priority:"أولوية عالية جدًا" },
    { id:"q07", category:"security", title:"Checking a visitor's identity", q:"How would you check a visitor's identity?", answer:"I would ask for valid identification, check the visitor's authorization, and follow the Embassy's procedures.", priority:"أولوية عالية جدًا" },
    { id:"q08", category:"security", title:"A suspicious person", q:"What would you do if you noticed a suspicious person?", answer:"I would stay alert, observe the situation from a safe position, and immediately report it to my supervisor.", priority:"أولوية عالية جدًا" },
    { id:"q09", category:"security", title:"A visitor refuses instructions", q:"What would you do if a visitor refused to follow security instructions?", answer:"I would remain calm, explain the rules clearly, and ask my supervisor for assistance.", priority:"أولوية عالية جدًا" },
    { id:"q10", category:"security", title:"Restricted-area access", q:"How do you control access to a restricted area?", answer:"I check authorization, prevent unauthorized entry, and follow all access control procedures.", priority:"أولوية عالية جدًا" },
    { id:"q11", category:"security", title:"An unattended bag", q:"What would you do if you found an unattended bag?", answer:"I would not touch or move it. I would keep people away and immediately report it according to security procedures.", priority:"أولوية عالية جدًا" },
    { id:"q12", category:"security", title:"Fire alarm", q:"What would you do if the fire alarm sounded?", answer:"I would follow the emergency plan, alert the responsible personnel, and help direct people to safety.", priority:"أولوية عالية جدًا" },
    { id:"q13", category:"security", title:"Medical emergency", q:"How would you respond to a medical emergency?", answer:"I would call for medical assistance, inform my supervisor, and provide first aid if I am trained to do so.", priority:"أولوية عالية جدًا" },
    { id:"q14", category:"security", title:"A security breach", q:"What would you do if you noticed a security breach?", answer:"I would report it immediately, protect the affected area if safe, and follow my supervisor's instructions.", priority:"أولوية عالية جدًا" },
    { id:"q15", category:"security", title:"Why access control matters", q:"Why is access control important?", answer:"It prevents unauthorized entry and helps protect employees, visitors, and Embassy property.", priority:"أولوية عالية جدًا" },
    { id:"q16", category:"behavior", title:"Stressful situations", q:"How do you handle stressful situations?", answer:"I stay calm, think clearly, follow procedures, and focus on safety.", priority:"أولوية عالية جدًا" },
    { id:"q17", category:"behavior", title:"A colleague ignores a security rule", q:"What would you do if your colleague ignored a security rule?", answer:"I would remind him of the correct procedure. If the issue continues, I would report it to my supervisor.", priority:"أولوية عالية جدًا" },
    { id:"q18", category:"behavior", title:"An angry visitor", q:"How would you deal with an angry visitor?", answer:"I would remain polite, listen carefully, avoid arguments, and ask for assistance if necessary.", priority:"أولوية عالية جدًا" },
    { id:"q19", category:"behavior", title:"An unclear instruction", q:"What would you do if your supervisor gave you an instruction you did not understand?", answer:"I would politely ask for clarification before taking action.", priority:"أولوية عالية جدًا" },
    { id:"q20", category:"behavior", title:"Concentration during long shifts", q:"How do you maintain concentration during long shifts?", answer:"I stay alert, follow my assigned duties, avoid distractions, and remain attentive throughout my shift.", priority:"أولوية عالية جدًا" },
    { id:"q21", category:"behavior", title:"A mistake at work", q:"What would you do if you made a mistake at work?", answer:"I would report it honestly, take responsibility, and follow the instructions to correct it.", priority:"أولوية عالية جدًا" },
    { id:"q22", category:"behavior", title:"Night shifts, weekends, and holidays", q:"Can you work night shifts, weekends, and holidays?", answer:"Yes. I understand that security work requires flexible working hours, and I am prepared to follow the work schedule.", priority:"أولوية عالية جدًا" },
    { id:"q23", category:"behavior", title:"Confidential information", q:"How do you handle confidential information?", answer:"I never share confidential information with unauthorized people. I follow workplace confidentiality rules.", priority:"أولوية عالية جدًا" },
    { id:"q24", category:"reporting", title:"Writing an incident report", q:"Have you ever written a security incident report?", answer:"Yes, if applicable. I record the facts clearly, including the date, time, location, people involved, and actions taken.", priority:"أولوية متوسطة إلى عالية", note:"استخدم الإجابة بما يطابق خبرتك الفعلية." },
    { id:"q25", category:"reporting", title:"Information in an incident report", q:"What information should an incident report contain?", answer:"The date, time, location, description of the incident, witnesses, and actions taken.", priority:"أولوية متوسطة إلى عالية" },
    { id:"q26", category:"reporting", title:"CCTV experience", q:"Have you used CCTV cameras?", answer:"I have used CCTV cameras to monitor areas and identify unusual activities.", priority:"أولوية متوسطة إلى عالية", note:"هذه إجابة نموذجية لمن لديه الخبرة فعلًا. من لم يستخدمها يجب أن يقول ذلك بصدق." },
    { id:"q27", category:"reporting", title:"A damaged security gate", q:"What would you do if you noticed a damaged security gate?", answer:"I would report the damage immediately and follow instructions to help secure the area.", priority:"أولوية متوسطة إلى عالية" },
    { id:"q28", category:"reporting", title:"Teamwork in security operations", q:"Why is teamwork important in security operations?", answer:"Teamwork improves communication, coordination, and response to security incidents.", priority:"أولوية متوسطة إلى عالية" },
    { id:"q29", category:"closing", title:"Integrity", q:"What does integrity mean to you?", answer:"Integrity means being honest, following rules, and doing the right thing even when nobody is watching.", priority:"أولوية متوسطة إلى عالية" },
    { id:"q30", category:"closing", title:"Questions for the panel", q:"Do you have any questions for us?", answer:"Yes. Could you please tell me more about the training program and the daily responsibilities of this position?", priority:"أولوية متوسطة إلى عالية" }
  ],
  official: [
    { id:"o01", q:"Do you have the required experience as stated in the Vacancy Announcement?", type:"text" },
    { id:"o02", q:"Select your years of experience for this position. (See Vacancy Announcement.)", type:"text" },
    { id:"o03", q:"Do you have the required education as stated in the Vacancy Announcement?", type:"text" },
    { id:"o04", q:"What is the highest level of education you have completed?", type:"text" },
    { id:"o05", q:"Do you have the required language level (s) for the listed language (s) in this vacancy announcement?", type:"text" },
    { id:"o06", q:"Where did you first see/hear about this position?", type:"single", options:["U.S. Mission Website","Social Media (i.e. Facebook, Twitter, Instagram, WhatsApp)","Professional Networking Site (i.e. LinkedIn, Netparty, Jobcase)","Online Job Board (i.e. Indeed, Monster, Glassdoor)","Traditional Media (i.e. Newspaper Ad, Magazine, Pamphlet, Radio)","University/College Website","Job Fair","Word of Mouth (Friend, Colleague)","Recruitment/HR Team"] },
    { id:"o07", q:"Which security tasks have you performed?", type:"multi", options:["Guarded facility entrances","Locked doors and gates to secure buildings","Allowed others to enter and exit","Guarded facilities against theft and other security issues","Wrote activity reports","Responded to alarms","Investigated security problems/issues","None of the above"] },
    { id:"o08", q:"Which security tasks have you performed?", type:"multi", options:["Blocked physical access to restricted areas","Investigated suspicious activities","Responded to emergencies","Monitored access of people to an area","Stopped others from entering a restricted area","None of the above"] },
    { id:"o09", q:"Which tasks have you performed as a guard?", type:"multi", options:["Prevented entry into homes","Screened people at an access point (e.g., hand search)","Monitored the types of materials entering and leaving an area","Allowed the types of materials entering and leaving an area","Reported equipment or property damage","None of the above"] },
    { id:"o10", q:"Which tasks have you performed as a guard?", type:"text", sourceNote:"لم تعرض صفحة المعاينة خيارات لهذا البند." },
    { id:"o11", q:"Which security services have you performed?", type:"multi", options:["Guard Force Operations","First responder/ First Aid","Chemical/ Biological Response","Physical Security","Technical Security","Transportation Security","Residential Security","None of the above"] },
    { id:"o12", q:"Which security services have you performed?", type:"text", sourceNote:"لم تعرض صفحة المعاينة خيارات لهذا البند." },
    { id:"o13", q:"Which security services have you performed?", type:"multi", options:["Risk Management","Personnel Security","Surveillance Detection","Counter-Surveillance","Counter-Terrorism","Counter-intelligence","Information Assurance","None of the above"] },
    { id:"o14", q:"Which security services have you performed?", type:"multi", options:["Construction Security","Technical Security","Physical Security","Force Protection","Countermeasures","Information Technologies","None of the above"] },
    { id:"o15", q:"How often did you write activity reports?", type:"text" },
    { id:"o16", q:"Which types of security/law enforcement activities have you independently performed?", type:"multi", options:["Performed threat assessment for Government facilities/sensitive facilities (i.e., bank)","Detected surveillance","Analyzed crime/suspicious activity","Briefed superiors on crimes, suspicious events, and security analysis","None of the above"] },
    { id:"o17", q:"Which types of equipment have you used to perform security/law enforcement activities?", type:"multi", options:["Closed-circuit television (CCTV)","Geographic Information Database/Intelligence Software (GID/GIS) such as Google Earth","Word Processing Software (e.g., Microsoft Word)","Email (e.g., Microsoft Outlook)","Suspicious/Security Activity Analysis Software (SIMAS)","None of the above"] },
    { id:"o18", q:"Which security/law enforcement functions have you performed?", type:"text", sourceNote:"لم تعرض صفحة المعاينة خيارات لهذا البند." },
    { id:"o19", q:"Which tasks have you performed to protect a VIP?", type:"multi", options:["Worked with local staff to ensure security needs were met","Obtained weapons permits","Organized security planning for an event","None of the above"] }
  ],
  scenarios: [
    { id:"s01", title:"Unauthorized Visitor", q:"A visitor tries to enter the Embassy without an appointment or authorization. What should you do?", answer:"Politely stop the visitor, explain the access policy, and contact the responsible officer." },
    { id:"s02", title:"Suspicious Package", q:"You notice an unattended package near the entrance. What should you do?", answer:"Do not touch it. Keep people away and report it immediately." },
    { id:"s03", title:"Angry Visitor", q:"A visitor becomes angry and starts shouting at you. How do you react?", answer:"Stay calm, speak politely, avoid confrontation, and request assistance." },
    { id:"s04", title:"Fire Emergency", q:"You see smoke inside the building. What is your first response?", answer:"Raise the alarm, notify emergency personnel, and follow the evacuation plan." },
    { id:"s05", title:"Security Incident", q:"You notice that a restricted door has been left open.", answer:"Report it immediately, follow access control procedures, and help secure the area if safe." }
  ],
  tests: [
    { id:"english-test", title:"English Test", q:"A visitor has no valid identification. What should you do?", options:["A. Allow entry.","B. Ignore the situation.","C. Refuse unauthorized access and contact your supervisor.","D. Leave your post."], answer:2 },
    { id:"security-test", title:"Security Knowledge Test", q:"What is the main purpose of access control?", options:["A. To welcome visitors only.","B. To prevent unauthorized access.","C. To reduce working hours.","D. To avoid writing reports."], answer:1 }
  ],
  writing: {
    prompt:"Write a short report about a visitor who attempted to enter a restricted area without authorization.",
    sample:"At 10:30 AM, a visitor attempted to enter a restricted area without authorization. I stopped the visitor and informed my supervisor. The situation was handled according to security procedures."
  },
  sources: {
    vacancy:"https://erajobs.state.gov/dos-era/vacancy/viewVacancyDetail.hms?_ref=s0l2mflnpt0&jnum=79231&orgId=43&returnToSearch=true",
    questions:"https://erajobs.state.gov/dos-era/vacancy/viewVacancyQuestions.hms?_ref=dwppyxzrpt0&jnum=79231&orgId=43&returnToSearch=true"
  }
};
