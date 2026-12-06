(() => {
  "use strict";
  const data = window.APP_DATA;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const storageKey = "embassy-security-studio-v1";
  const modules = [
    { id:"interview", label:"أسئلة المقابلة", en:"Interview Questions", icon:"✳", count:data.questions.length },
    { id:"official", label:"الاستبيان الرسمي", en:"Official Questionnaire", icon:"▤", count:data.official.length },
    { id:"situations", label:"المواقف العملية", en:"Situational Judgment", icon:"↗", count:data.scenarios.length },
    { id:"english", label:"الإنجليزية والكتابة", en:"English & Report Writing", icon:"EN", count:2 },
    { id:"security", label:"اختبار المعرفة الأمنية", en:"Security Knowledge", icon:"⬟", count:1 },
    { id:"mock", label:"مقابلة تجريبية", en:"Mock Interview", icon:"◉", count:"30" }
  ];
  const freshState = () => ({
    module:"interview", category:"all", selectedId:data.questions[0]?.id || "", done:[], officialReviewed:[], officialResponses:{},
    scenarioReviewed:[], scenarioOpen:[], testAnswers:{}, writingText:"", mockSequence:[], mockIndex:0, mockStarted:false, mockShowAnswer:false, mockResponse:"",
    settings:{volume:85,rate:1,ambientVolume:6},
  });
  let state = freshState();
  try { state = {...state,...JSON.parse(localStorage.getItem(storageKey) || "{}")}; } catch (_) {}
  state.settings = {...freshState().settings,...(state.settings || {})};
  state.done = Array.isArray(state.done) ? state.done : [];
  state.officialReviewed = Array.isArray(state.officialReviewed) ? state.officialReviewed : [];
  state.officialResponses = state.officialResponses || {};
  state.scenarioReviewed = Array.isArray(state.scenarioReviewed) ? state.scenarioReviewed : [];
  state.scenarioOpen = Array.isArray(state.scenarioOpen) ? state.scenarioOpen : [];
  state.testAnswers = state.testAnswers || {};
  const done = new Set(state.done);
  const officialReviewed = new Set(state.officialReviewed);
  const scenarioReviewed = new Set(state.scenarioReviewed);
  const scenarioOpen = new Set(state.scenarioOpen);
  const els = {
    nav:$("#moduleNav"), workspace:$("#workspace"), moduleLabel:$("#activeModuleLabel"), progressLabel:$("#progressLabel"), progressBar:$("#progressBar"),
    toast:$("#toast"), dock:$("#soundDock"), pause:$("#pauseResume"), speechVolume:$("#speechVolume"), speechRate:$("#speechRate"), speechVolumeLabel:$("#speechVolumeLabel"),
    speechRateLabel:$("#speechRateLabel"), ambientVolume:$("#ambientVolume"), ambientVolumeLabel:$("#ambientVolumeLabel"), ambientToggle:$("#ambientToggle"),
    popover:$("#wordPopover"), popWord:$("#popoverWord"), popMeaning:$("#popoverMeaning"), popPronunciation:$("#popoverPronunciation"),
  };
  let activeAudio = null;
  let activeAudioKey = "";
  let currentSpeaking = "";
  let currentWord = "";
  let currentWordNode = null;
  let currentWordToken = 0;
  let voiceList = [];
  let ambient = null;
  let toastTimer = 0;
  let installPromptEvent = null;

  function saveState() {
    state.done = [...done];
    state.officialReviewed = [...officialReviewed];
    state.scenarioReviewed = [...scenarioReviewed];
    state.scenarioOpen = [...scenarioOpen];
    try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch (_) {}
    updateProgress();
  }
  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[ch]));
  }
  function wordMarkup(text) {
    return String(text).split(/([A-Za-z0-9]+(?:[’'-][A-Za-z0-9]+)*)/g).map(part => {
      if (!/^[A-Za-z0-9]+(?:[’'-][A-Za-z0-9]+)*$/.test(part) || !/[A-Za-z]/.test(part)) return escapeHtml(part);
      const safe = escapeHtml(part);
      return `<button class="tap-word" type="button" data-word="${safe}" aria-label="${safe}؛ اضغط لعرض المعنى وسماع الكلمة">${safe}</button>`;
    }).join("");
  }
  function activeModule() { return modules.find(item => item.id === state.module) || modules[0]; }
  function categoryFor(id) { return data.categories.find(item => item.id === id); }
  function updateProgress() {
    const count = Math.min(done.size, data.questions.length);
    els.progressLabel.textContent = `${count} / ${data.questions.length}`;
    els.progressBar.style.width = `${data.questions.length ? count / data.questions.length * 100 : 0}%`;
    const hint = $("#progressHint");
    if (hint) hint.textContent = count === data.questions.length ? "أكملت مراجعة بنك المقابلة." : "علّم السؤال بعد أن تنتهي من مراجعته.";
  }
  function renderNav() {
    els.nav.innerHTML = modules.map(item => `<button class="module-link ${state.module === item.id ? "active" : ""}" type="button" data-module="${item.id}" aria-current="${state.module === item.id ? "page" : "false"}"><span class="module-icon">${escapeHtml(item.icon)}</span><span class="module-title">${escapeHtml(item.label)}</span><span class="module-count">${item.count}</span></button>`).join("");
    els.moduleLabel.textContent = activeModule().label;
  }
  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove("show"), 2600);
  }
  function heading(kicker, title, description, trailing = "") {
    return `<div class="section-heading"><div><div class="section-kicker">${escapeHtml(kicker)}</div><h2>${escapeHtml(title)}</h2><p class="section-description">${escapeHtml(description)}</p></div>${trailing}</div>`;
  }
  function render() {
    renderNav();
    updateProgress();
    stopActivePlayback();
    if (state.module === "interview") renderInterview();
    else if (state.module === "official") renderOfficial();
    else if (state.module === "situations") renderSituations();
    else if (state.module === "english") renderEnglish();
    else if (state.module === "security") renderSecurity();
    else renderMock();
    $("#sidebar").classList.remove("open");
  }
  function renderInterview() {
    const categories = [{id:"all",label:"كل الأسئلة"}, ...data.categories];
    const toolbar = `<div class="module-toolbar"><label class="search-box"><span>⌕</span><input id="questionSearch" type="search" placeholder="ابحث بالإنجليزية…" aria-label="ابحث في الأسئلة والإجابات" /><kbd>Ctrl K</kbd></label><button class="filter-button" id="unansweredFilter" type="button" aria-pressed="false">غير المراجعة</button></div>`;
    els.workspace.innerHTML = `${heading("01 · بنك المقابلة", "Interview Questions", "30 سؤالًا وإجابة تدريبية قصيرة بالإنجليزية. هذه أمثلة للتدريب وليست أسئلة مقابلة مؤكدة.", toolbar)}<div class="category-pills" id="categoryPills">${categories.map(item => `<button type="button" class="category-pill ${state.category === item.id ? "active" : ""}" data-category="${item.id}">${escapeHtml(item.label)}${item.id === "all" ? ` · ${data.questions.length}` : ` · ${data.questions.filter(q=>q.category===item.id).length}`}</button>`).join("")}</div><div class="practice-layout"><section class="list-panel"><div class="list-heading"><span id="listTitle">كل الأسئلة</span><span class="count-badge" id="visibleCount">0</span></div><div class="question-list" id="questionList"></div><div class="empty-state" id="emptyState" hidden>لا توجد أسئلة مطابقة. غيّر البحث أو التصنيف.</div></section><article class="detail-card" id="questionDetail" aria-live="polite"></article></div>`;
    renderQuestionList();
  }
  function visibleQuestions() {
    const search = $("#questionSearch")?.value.trim().toLowerCase() || "";
    const onlyNew = $("#unansweredFilter")?.getAttribute("aria-pressed") === "true";
    return data.questions.filter(item => (state.category === "all" || item.category === state.category) && (!onlyNew || !done.has(item.id)) && (!search || `${item.q} ${item.answer} ${item.title}`.toLowerCase().includes(search)));
  }
  function renderQuestionList() {
    const list = visibleQuestions();
    const previousId = state.selectedId;
    if (list.length && !list.some(q => q.id === state.selectedId)) state.selectedId = list[0].id;
    if (!list.length) state.selectedId = "";
    if (previousId !== state.selectedId) stopActivePlayback();
    const category = categoryFor(state.category);
    $("#listTitle").textContent = category?.label || "كل الأسئلة";
    $("#visibleCount").textContent = String(list.length);
    $("#emptyState").hidden = list.length > 0;
    $("#questionList").innerHTML = list.map(item => {
      const categoryName = categoryFor(item.category)?.en || "Interview";
      return `<button class="question-item ${item.id===state.selectedId?"active":""}" type="button" data-question="${item.id}" aria-current="${item.id===state.selectedId}"><span class="item-number">${item.id.slice(1)}</span><span class="item-copy"><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(categoryName)} · ${escapeHtml(item.priority)}</small></span>${done.has(item.id)?'<span class="item-done" aria-label="تمت المراجعة">✓</span>':''}</button>`;
    }).join("");
    if (list.length) renderQuestionDetail();
    else $("#questionDetail").innerHTML = '<div class="empty-state">اختر قسمًا أو امسح البحث لرؤية الأسئلة.</div>';
  }
  function audioButton(item, kind) {
    const label = kind === "question" ? "استمع للسؤال" : "استمع للإجابة";
    return `<button class="listen-button" type="button" data-play="${kind}" data-id="${item.id}" aria-label="${label}"><span class="listen-symbol">▶</span>${label}</button>`;
  }
  function renderQuestionDetail() {
    const item = data.questions.find(q => q.id === state.selectedId);
    if (!item) return;
    const index = data.questions.indexOf(item) + 1;
    const category = categoryFor(item.category);
    const reviewed = done.has(item.id);
    $("#questionDetail").innerHTML = `<div class="detail-top"><span class="detail-category">${escapeHtml(category?.en || "Interview practice")}</span><span class="detail-index">QUESTION ${String(index).padStart(2,"0")} / ${data.questions.length}</span></div><section class="question-block" data-block="question"><div class="block-label"><span class="role-label"><i class="role-dot"></i> INTERVIEWER · WOMAN</span><div class="audio-actions">${audioButton(item,"question")}</div></div><div class="english-copy question-text" dir="ltr">${wordMarkup(item.q)}</div></section><section class="question-block answer-block" data-block="answer"><div class="block-label"><span class="role-label answer-label"><i class="role-dot"></i> CANDIDATE · MAN</span><div class="audio-actions">${audioButton(item,"answer")}</div></div><div class="english-copy answer-text" dir="ltr">${wordMarkup(item.answer)}</div></section><div class="answer-footer"><span class="answer-note">${item.note?`تنبيه صدق: ${escapeHtml(item.note)}`:`${escapeHtml(item.priority)} · استخدم الإجابة بما يطابق خبرتك.`}</span><button class="complete-button ${reviewed?"completed":""}" type="button" data-complete="${item.id}" aria-pressed="${reviewed}">${reviewed?"✓ تمت المراجعة":"علّمها تمت مراجعتها"}</button></div>`;
  }
  function saveInput(key, value) { state[key] = value; saveState(); }
  function renderOfficial() {
    const reviewedCount = officialReviewed.size;
    const note = `<div class="notice">صفحة المعاينة الرسمية تعرض: <b>No questions specified</b> تحت Grade 3، وتعرض البنود التالية تحت All Grades. هذه أسئلة تقييم ذاتي؛ أجب بصدق. لا تعرض الصفحة خيارات لبعض البنود، لذلك لم أضف خيارات غير منشورة.</div>`;
    const cards = data.official.map((item,index) => {
      const response = state.officialResponses[item.id];
      const choices = item.options ? `<div class="option-list">${item.options.map((option,optionIndex)=>`<div class="option-item"><input id="official-${item.id}-${optionIndex}" aria-label="${escapeHtml(option)}" type="${item.type === "single"?"radio":"checkbox"}" name="official-${item.id}" value="${escapeHtml(option)}" ${item.type === "single" && response === option ? "checked" : item.type === "multi" && Array.isArray(response) && response.includes(option) ? "checked" : ""} data-official-option="${item.id}" /><span class="option-copy">${wordMarkup(option)}</span></div>`).join("")}</div>` : `<textarea class="official-input" rows="2" data-official-text="${item.id}" aria-label="ملاحظتك لبند ${index+1}" placeholder="دوّن إجابة صادقة أو ملاحظة خاصة بك…">${escapeHtml(response || "")}</textarea>`;
      return `<article class="official-card"><div class="official-head"><span class="official-number">${String(index+1).padStart(2,"0")}</span><div style="flex:1"><p class="official-question" dir="ltr">${wordMarkup(item.q)}</p><span class="muted-copy">Answer to this question is required · تدريب مراجعة فقط، لا تُرسل هذه البيانات لأي جهة.</span>${choices}${item.sourceNote?`<p class="official-note">${escapeHtml(item.sourceNote)}</p>`:""}<div class="card-footer"><span class="save-status">${officialReviewed.has(item.id)?"تمت المراجعة":"إجابة محلية على هذا الجهاز"}</span><button class="mark-button ${officialReviewed.has(item.id)?"done":""}" type="button" data-official-review="${item.id}" aria-pressed="${officialReviewed.has(item.id)}">${officialReviewed.has(item.id)?"✓ تمت المراجعة":"علّم كمُراجع"}</button></div></div></div></article>`;
    }).join("");
    els.workspace.innerHTML = `${heading("02 · التقييم الذاتي", "Official Vacancy Questionnaire", `${reviewedCount} / ${data.official.length} تمت مراجعتها. لا توجد إجابات صحيحة أو خاطئة لهذا القسم.`, "")} ${note}<div class="official-list">${cards}</div>`;
  }
  function renderSituations() {
    const cards = data.scenarios.map((item,index) => {
      const open=scenarioOpen.has(item.id), reviewed=scenarioReviewed.has(item.id);
      return `<article class="scenario-card ${open?"open":""}" data-scenario="${item.id}"><div class="scenario-head"><span class="official-number">${String(index+1).padStart(2,"0")}</span><div style="flex:1"><div class="section-kicker">${wordMarkup(item.title)}</div><p class="scenario-question">${wordMarkup(item.q)}</p><button type="button" class="reveal-button scenario-toggle" data-reveal="${item.id}">${open?"إخفاء التوجيه":"اعرض التصرف الموصى به"}</button><div class="scenario-answer"><p>${wordMarkup(item.answer)}</p></div><div class="card-footer"><span class="save-status">تدريب على موقف — لا توجد اختيارات مختلقة.</span><button class="mark-button ${reviewed?"done":""}" type="button" data-scenario-review="${item.id}" aria-pressed="${reviewed}">${reviewed?"✓ تمت المراجعة":"علّم كمُراجع"}</button></div></div></div></article>`;
    }).join("");
    const count=scenarioReviewed.size;
    els.workspace.innerHTML = `${heading("03 · مواقف تدريبية", "Situational Judgment Test", `${count} / ${data.scenarios.length} تمت مراجعتها. هذه سيناريوهات تدريب مناسبة للوظيفة وليست تأكيدًا على صيغة الاختبار.`, "")}<div class="scenario-list">${cards}</div>`;
  }
  function testCard(test) {
    const chosen = state.testAnswers[test.id];
    const feedback = Number.isInteger(chosen) ? chosen === test.answer ? `صحيح — Correct Answer: ${String.fromCharCode(65+test.answer)}.` : `راجع الاختيار — Correct Answer: ${String.fromCharCode(65+test.answer)}.` : "اختر إجابة لمراجعتها.";
    const cls = Number.isInteger(chosen) ? chosen === test.answer ? "correct" : "wrong" : "";
    return `<article class="test-card" data-test="${test.id}"><div class="section-kicker">${escapeHtml(test.title)}</div><p class="test-question">${wordMarkup(test.q)}</p><div class="test-options">${test.options.map((option,index)=>`<label class="test-option"><input type="radio" name="${test.id}" value="${index}" ${chosen===index?"checked":""} data-test-answer="${test.id}" /><span>${wordMarkup(option)}</span></label>`).join("")}</div><div class="test-feedback ${cls}" aria-live="polite">${feedback}</div></article>`;
  }
  function reportWritingCard() {
    const sampleOpen = state.showWritingSample === true;
    return `<article class="test-card writing-area"><div class="section-kicker">Report Writing · تدريب الكتابة</div><p class="test-question">${wordMarkup(data.writing.prompt)}</p><textarea class="practice-answer" id="writingText" rows="4" placeholder="اكتب تقريرك التدريبي باللغة الإنجليزية…">${escapeHtml(state.writingText || "")}</textarea><div class="mock-actions"><button class="reveal-button" id="showWritingSample" type="button">${sampleOpen?"إخفاء النموذج":"اعرض نموذج الإجابة المرفق"}</button></div><div class="sample-answer ${sampleOpen?"open":""}" id="writingSample">${wordMarkup(data.writing.sample)}</div></article>`;
  }
  function renderEnglish() {
    els.workspace.innerHTML = `${heading("04 · English & Report Writing", "اختبار الإنجليزية والكتابة", "المحتوى المتاح في المرفق: مثال واحد لاختبار الإنجليزية ومثال واحد لكتابة تقرير. لم أضف أسئلة أخرى.", "")}<div class="tests-list">${testCard(data.tests[0])}${reportWritingCard()}</div>`;
  }
  function renderSecurity() {
    els.workspace.innerHTML = `${heading("05 · معرفة أمنية", "Security Knowledge Test", "مثال السؤال الأمني الذي زوّدت به فقط. الإجابة الصحيحة مذكورة في المرفق.", "")}<div class="tests-list">${testCard(data.tests[1])}</div>`;
  }
  function shuffle(items) { const out=[...items]; for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];} return out; }
  function startMock() {
    state.mockSequence=shuffle(data.questions.map(item=>item.id));
    state.mockIndex=0;
    state.mockStarted=true;
    state.mockShowAnswer=false;
    state.mockResponse="";
    saveState();
    renderMock();
  }
  function currentMockQuestion() {
    if(!state.mockStarted || !state.mockSequence.length) return null;
    if(state.mockIndex >= state.mockSequence.length) return null;
    return data.questions.find(item=>item.id===state.mockSequence[state.mockIndex]) || null;
  }
  function renderMock() {
    const item=currentMockQuestion();
    if(!item){
      els.workspace.innerHTML=`${heading("06 · تدريب عشوائي", "Mock Interview", "تدرّب على الأسئلة الموجودة فقط، دون تقييم مخترع.", "")}<div class="mock-card"><h3>${state.mockStarted?"أكملت جولة الأسئلة.":"ابدأ مقابلة تجريبية"}</h3><p class="muted-copy">سيُختار ترتيب عشوائي من بنك الأسئلة الثلاثين. يمكنك التفكير في إجابتك ثم مراجعة الإجابة النموذجية المرفقة.</p><button class="primary-button" id="startMock" type="button">${state.mockStarted?"ابدأ جولة جديدة":"ابدأ المقابلة"}</button></div>`;
      return;
    }
    const index=state.mockIndex+1;
    const progress=`QUESTION ${String(index).padStart(2,"0")} / ${data.questions.length}`;
    const isOpen=state.mockShowAnswer;
    els.workspace.innerHTML=`${heading("06 · تدريب عشوائي", "Mock Interview", "أجب بصوتك أو في المربع، ثم قارن إجابتك بالنموذج. لا يوجد تقييم تلقائي لأن المرفق لا يحدد مقياسًا لذلك.", "")}<article class="mock-card"><div class="mock-tag">${progress} · ${escapeHtml(categoryFor(item.category)?.en || "")}</div><p class="mock-question">${wordMarkup(item.q)}</p><div class="audio-actions">${audioButton(item,"question")}</div><textarea class="practice-answer" id="mockResponse" rows="4" placeholder="دوّن إجابتك أو أجب بصوت مرتفع…">${escapeHtml(state.mockResponse || "")}</textarea><div class="mock-actions"><button class="reveal-button" id="toggleMockAnswer" type="button">${isOpen?"إخفاء الإجابة النموذجية":"اعرض الإجابة النموذجية"}</button>${isOpen?audioButton(item,"answer"):""}<button class="next-button" id="nextMock" type="button">السؤال التالي ←</button></div><div class="mock-answer ${isOpen?"open":""}" id="mockAnswer">${wordMarkup(item.answer)}</div></article>`;
  }
  function stopWordSpeech() {
    currentWordToken++;
    if("speechSynthesis" in window) window.speechSynthesis.cancel();
    currentSpeaking="";
    if(currentWordNode?.isConnected) currentWordNode.classList.remove("is-spoken-word");
    currentWordNode=null;
    currentWord="";
  }
  function stopActivePlayback() {
    if(activeAudio){
      activeAudio.onended=null;
      activeAudio.onerror=null;
      activeAudio.pause();
      try{activeAudio.currentTime=0;}catch(_){}
      activeAudio.removeAttribute("src");
      activeAudio.load();
      activeAudio=null;
    }
    activeAudioKey="";
    stopWordSpeech();
    $$(".question-block.is-speaking").forEach(block=>block.classList.remove("is-speaking"));
    $("[data-play]") && $$("[data-play]").forEach(button=>{
      button.classList.remove("is-speaking");
      button.innerHTML=`<span class="listen-symbol">▶</span>${button.dataset.play==="question"?"استمع للسؤال":"استمع للإجابة"}`;
    });
    if(els.pause){els.pause.textContent="Ⅱ";els.pause.setAttribute("aria-label","إيقاف مؤقت أو استئناف المقطع");}
  }
  function stopAllSounds() {
    stopActivePlayback();
    stopAmbient();
    showToast("تم إيقاف كل الأصوات.");
  }
  function setSpeaking(id,kind) {
    currentSpeaking=kind;
    $$(".question-block[data-block]").forEach(block=>block.classList.toggle("is-speaking", block.closest("#questionDetail") && block.dataset.block===kind && state.selectedId===id));
    $$("[data-play]").forEach(button=>{
      const active=button.dataset.id===id && button.dataset.play===kind && activeAudio;
      button.classList.toggle("is-speaking",!!active);
      const label=button.dataset.play==="question"?"استمع للسؤال":"استمع للإجابة";
      button.innerHTML=`<span class="listen-symbol">${active?"■":"▶"}</span>${active?"جارٍ الاستماع":label}`;
    });
  }
  function playClip(id,kind) {
    const key=`${id}:${kind}`;
    if(activeAudio && activeAudioKey===key){
      if(!activeAudio.paused){stopActivePlayback();showToast("تم إيقاف المقطع.");return;}
      activeAudio.play().then(()=>{$("#pauseResume").textContent="Ⅱ";}).catch(()=>showToast("تعذر استئناف التسجيل."));
      return;
    }
    stopActivePlayback();
    const number=String(id).slice(-2);
    const src=`./audio/${kind}-${number}.wav`;
    const audio=new Audio(src);
    audio.preload="auto";
    audio.volume=Number(els.speechVolume.value)/100;
    audio.playbackRate=Number(els.speechRate.value);
    activeAudio=audio;
    activeAudioKey=key;
    setSpeaking(id,kind);
    audio.onended=()=>{if(activeAudio===audio){activeAudio=null;activeAudioKey="";setSpeaking("","");}};
    audio.onerror=()=>{if(activeAudio===audio){stopActivePlayback();showToast("تعذر تحميل هذا التسجيل. تحقق من الاتصال أو أعد تحميل الصفحة.");}};
    audio.play().catch(()=>{if(activeAudio===audio){stopActivePlayback();showToast("تعذر تشغيل التسجيل الصوتي.");}});
  }
  function updateVolume() {
    state.settings.volume=Number(els.speechVolume.value);
    state.settings.ambientVolume=Number(els.ambientVolume.value);
    els.speechVolumeLabel.textContent=`${els.speechVolume.value}%`;
    els.ambientVolumeLabel.textContent=`${els.ambientVolume.value}%`;
    if(activeAudio)activeAudio.volume=Number(els.speechVolume.value)/100;
    if(ambient && els.ambientToggle.getAttribute("aria-checked")==="true"){
      const level=Number(els.ambientVolume.value)/100*0.055;
      ambient.master.gain.setTargetAtTime(level,ambient.context.currentTime,.2);
    }
    saveState();
  }
  function updateRate() {
    const rate=Number(els.speechRate.value);
    state.settings.rate=rate;
    const label=rate<.9?"بطيء":rate>1.1?"سريع":"عادي";
    els.speechRateLabel.textContent=`${label} · ${rate.toFixed(2).replace(/0$/,"")}×`;
    if(activeAudio)activeAudio.playbackRate=rate;
    saveState();
  }
  function createAmbient() {
    const AudioContextClass=window.AudioContext||window.webkitAudioContext;
    if(!AudioContextClass){showToast("الأجواء الخلفية غير مدعومة في هذا المتصفح.");return;}
    if(!ambient){
      const context=new AudioContextClass();
      const master=context.createGain();master.gain.value=0;master.connect(context.destination);
      const frequencies=[110,164.81,220];
      frequencies.forEach((frequency,index)=>{const osc=context.createOscillator(),gain=context.createGain();osc.type="sine";osc.frequency.value=frequency;gain.gain.value=[.25,.16,.08][index];osc.connect(gain);gain.connect(master);osc.start();});
      ambient={context,master};
    }
    ambient.context.resume().catch(()=>{});
    ambient.master.gain.setTargetAtTime(Number(els.ambientVolume.value)/100*.055,ambient.context.currentTime,.5);
    els.ambientToggle.setAttribute("aria-checked","true");
  }
  function stopAmbient() {
    if(ambient){ambient.master.gain.setTargetAtTime(0,ambient.context.currentTime,.25);}
    els.ambientToggle.setAttribute("aria-checked","false");
  }
  function updateVoices() {
    if(!("speechSynthesis" in window)){voiceList=[];return;}
    voiceList=window.speechSynthesis.getVoices().filter(voice=>voice.localService===true && /^en([-_]|$)/i.test(voice.lang));
  }
  function normalizeWord(value) { return String(value||"").replace(/[’]/g,"'").replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi,""); }
  function playSingleWord(value,target) {
    const word=normalizeWord(value);
    if(!word || !("speechSynthesis" in window) || typeof SpeechSynthesisUtterance==="undefined"){showToast("نطق الكلمات غير متاح في هذا المتصفح.");return;}
    if(currentSpeaking==="word" && currentWord.toLowerCase()===word.toLowerCase()){stopWordSpeech();return;}
    stopActivePlayback();
    const token=++currentWordToken;
    currentSpeaking="word";currentWord=word;currentWordNode=target||null;
    if(currentWordNode)currentWordNode.classList.add("is-spoken-word");
    const utterance=new SpeechSynthesisUtterance(word);
    utterance.lang="en-IN";
    utterance.volume=Number(els.speechVolume.value)/100;
    utterance.rate=Number(els.speechRate.value);
    const voice=voiceList.find(item=>/^en[-_]IN$/i.test(item.lang))||voiceList.find(item=>/^en[-_]GB$/i.test(item.lang))||voiceList.find(item=>/^en([-_]|$)/i.test(item.lang));
    if(voice)utterance.voice=voice;
    utterance.onend=()=>{if(token===currentWordToken)stopWordSpeech();};
    utterance.onerror=()=>{if(token===currentWordToken){stopWordSpeech();showToast("تعذر نطق هذه الكلمة على الجهاز.");}};
    window.speechSynthesis.speak(utterance);
  }
  function openWord(word,target) {
    const clean=normalizeWord(word);
    if(!clean)return;
    $("#popoverWord").textContent=word;
    const pronunciation=window.getArabicPronunciation?.(clean)||"تقريب صوتي غير متاح";
    els.popPronunciation.innerHTML=`<bdi dir="ltr">${escapeHtml(word)}</bdi> — <bdi dir="rtl">${escapeHtml(pronunciation)}</bdi> <small>تقريب صوتي</small>`;
    const meaning=window.lookupArabicMeaning?.(clean)||"لم يُدرج هذا اللفظ في القاموس المضمّن بعد.";
    els.popMeaning.textContent=`المعنى: ${meaning}`;
    els.popover.hidden=false;
    const rect=target?.getBoundingClientRect();
    if(rect && innerWidth>700){els.popover.style.left=`${Math.min(innerWidth-165,Math.max(165,rect.left+rect.width/2))}px`;els.popover.style.top=`${Math.max(135,Math.min(innerHeight-160,rect.top-90))}px`;}
    playSingleWord(word,target);
  }
  function closePopover(){els.popover.hidden=true;}
  function bindEvents() {
    els.nav.addEventListener("click",event=>{const button=event.target.closest("[data-module]");if(!button)return;state.module=button.dataset.module;state.category="all";saveState();render();window.scrollTo({top:0,behavior:"smooth"});});
    els.workspace.addEventListener("click",event=>{
      const word=event.target.closest("[data-word]");
      if(word){event.preventDefault();openWord(word.dataset.word,word);return;}
      const unanswered=event.target.closest("#unansweredFilter");
      if(unanswered){unanswered.setAttribute("aria-pressed",String(unanswered.getAttribute("aria-pressed")!=="true"));state.selectedId="";renderQuestionList();return;}
      const category=event.target.closest("[data-category]");
      if(category){state.category=category.dataset.category;state.selectedId="";renderInterview();return;}
      const question=event.target.closest("[data-question]");
      if(question){stopActivePlayback();state.selectedId=question.dataset.question;renderQuestionList();saveState();return;}
      const play=event.target.closest("[data-play]");
      if(play){playClip(play.dataset.id,play.dataset.play);return;}
      const complete=event.target.closest("[data-complete]");
      if(complete){const id=complete.dataset.complete;done.has(id)?done.delete(id):done.add(id);saveState();renderQuestionList();return;}
      const official=event.target.closest("[data-official-review]");
      if(official){const id=official.dataset.officialReview;officialReviewed.has(id)?officialReviewed.delete(id):officialReviewed.add(id);saveState();renderOfficial();return;}
      const reveal=event.target.closest("[data-reveal]");
      if(reveal){const id=reveal.dataset.reveal;scenarioOpen.has(id)?scenarioOpen.delete(id):scenarioOpen.add(id);saveState();renderSituations();return;}
      const scenario=event.target.closest("[data-scenario-review]");
      if(scenario){const id=scenario.dataset.scenarioReview;scenarioReviewed.has(id)?scenarioReviewed.delete(id):scenarioReviewed.add(id);saveState();renderSituations();return;}
      const start=event.target.closest("#startMock");if(start){startMock();return;}
      if(event.target.closest("#toggleMockAnswer")){state.mockShowAnswer=!state.mockShowAnswer;saveState();renderMock();return;}
      if(event.target.closest("#nextMock")){state.mockIndex++;state.mockShowAnswer=false;state.mockResponse="";saveState();renderMock();return;}
      if(event.target.closest("#showWritingSample")){state.showWritingSample=!state.showWritingSample;saveState();renderEnglish();return;}
    });
    els.dock.addEventListener("click",event=>{const preview=event.target.closest("[data-preview]");if(!preview)return;const sample=data.questions[0];if(sample)playClip(sample.id,preview.dataset.preview);});
    els.workspace.addEventListener("input",event=>{
      if(event.target.id==="questionSearch"){state.selectedId="";renderQuestionList();return;}
      if(event.target.matches("[data-official-text]")){state.officialResponses[event.target.dataset.officialText]=event.target.value;saveState();return;}
      if(event.target.id==="writingText"){state.writingText=event.target.value;saveState();return;}
      if(event.target.id==="mockResponse"){state.mockResponse=event.target.value;saveState();}
    });
    els.workspace.addEventListener("change",event=>{
      const option=event.target.closest("[data-official-option]");
      if(option){
        const id=option.dataset.officialOption;
        const question=data.official.find(item=>item.id===id);
        if(question?.type==="single")state.officialResponses[id]=option.value;
        else{
          const selected=$$(`[data-official-option="${id}"]:checked`,els.workspace).map(input=>input.value);
          state.officialResponses[id]=selected;
        }
        saveState();return;
      }
      const test=event.target.closest("[data-test-answer]");
      if(test){state.testAnswers[test.dataset.testAnswer]=Number(test.value);saveState();const focusId=test.dataset.testAnswer;if(focusId==="english-test")renderEnglish();else renderSecurity();}
    });
    $("#mobileMenu").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
    $("#startPractice").addEventListener("click",()=>{state.module="interview";state.category="all";state.selectedId=data.questions[0]?.id||"";saveState();render();$("#workspace").scrollIntoView({behavior:"smooth",block:"start"});});
    els.speechVolume.value=state.settings.volume;els.speechRate.value=state.settings.rate;els.ambientVolume.value=state.settings.ambientVolume;
    els.speechVolume.addEventListener("input",updateVolume);els.ambientVolume.addEventListener("input",updateVolume);els.speechRate.addEventListener("input",updateRate);
    $("#ambientToggle").addEventListener("click",()=>els.ambientToggle.getAttribute("aria-checked")==="true"?stopAmbient():createAmbient());
    $("#dockToggle").addEventListener("click",()=>{const collapsed=els.dock.classList.toggle("collapsed");$("#dockToggle").setAttribute("aria-expanded",String(!collapsed));});
    $("#stopAll").addEventListener("click",stopAllSounds);
    els.pause.addEventListener("click",()=>{
      if(activeAudio){if(activeAudio.paused){activeAudio.play().then(()=>{els.pause.textContent="Ⅱ";}).catch(()=>showToast("تعذر استئناف التسجيل."));}else{activeAudio.pause();els.pause.textContent="▶";}return;}
      if("speechSynthesis" in window && window.speechSynthesis.speaking){if(window.speechSynthesis.paused){window.speechSynthesis.resume();els.pause.textContent="Ⅱ";}else{window.speechSynthesis.pause();els.pause.textContent="▶";}return;}
      showToast("شغّل سؤالًا أو إجابة أولًا.");
    });
    $("#closePopover").addEventListener("click",closePopover);
    $("#pronounceWord").addEventListener("click",()=>{const word=$("#popoverWord").textContent;playSingleWord(word);});
    els.popover.addEventListener("click",event=>{if(event.target===els.popover)closePopover();});
    document.addEventListener("keydown",event=>{if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==="k"){const input=$("#questionSearch");if(input){event.preventDefault();input.focus();}}if(event.key==="Escape"){closePopover();$("#sidebar").classList.remove("open");}});
    if("speechSynthesis" in window){updateVoices();window.speechSynthesis.addEventListener?.("voiceschanged",updateVoices);}
    document.addEventListener("visibilitychange",()=>{if(document.hidden && ambient)ambient.master.gain.setTargetAtTime(0,ambient.context.currentTime,.3);});
    window.addEventListener("beforeinstallprompt",event=>{event.preventDefault();installPromptEvent=event;$("#installApp").dataset.installReady="true";});
    $("#installApp").addEventListener("click",async()=>{if(!installPromptEvent){showToast("استخدم قائمة المتصفح واختر «إضافة إلى الشاشة الرئيسية» للتثبيت.");return;}installPromptEvent.prompt();const choice=await installPromptEvent.userChoice;showToast(choice.outcome==="accepted"?"تم تثبيت التطبيق.":"يمكنك التثبيت لاحقًا.");installPromptEvent=null;});
    window.addEventListener("appinstalled",()=>showToast("أصبح التطبيق متاحًا من الشاشة الرئيسية."));
  }
  bindEvents();
  render();
  updateVolume();
  updateRate();
  if("serviceWorker" in navigator)navigator.serviceWorker.register("./sw.js").catch(()=>{});
})();
