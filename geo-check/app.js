/* =========================================================
   GEO Check — app.js
   ---------------------------------------------------------
   ■ 배포 전 설정: 아래 CONFIG만 확인하면 됩니다.
   ========================================================= */
const CONFIG = {
  // 폼 접수용 백엔드(Formspree·Google Apps Script 등)가 생기면 주소를 넣으세요.
  // 비워 두면(기본) 서버 없이 [메일 앱으로 보내기(mailto)] + [신청 내용 복사] 방식으로 동작합니다.
  FORM_ENDPOINT: "",
  CONTACT_EMAIL: "geocheck.studio@gmail.com",
  KMONG_URL: "https://kmong.com/gig/999579",
  KMONG_GIG: "999579"
};

/* ---------- 동적 문구(한/영) ---------- */
const META = {
  ko: {
    title: "무료 GEO 간이 진단 — AI 검색에 우리 사이트가 읽히나요? | GEO Check",
    desc: "ChatGPT·Perplexity·Gemini·Claude에 사이트가 인용되도록 robots.txt·llms.txt·JSON-LD를 30항목 기준으로 점검합니다. 1분 6항목 셀프 체크와 무료 1장 간이 진단 신청을 바로 해보세요."
  },
  en: {
    title: "Free GEO Quick Check — Is Your Site Ready for ChatGPT, Claude & Perplexity? | GEO Check",
    desc: "Check your site against 30 GEO criteria — robots.txt, llms.txt and JSON-LD — for ChatGPT, Perplexity, Gemini and Claude. Run the 1-minute self check and request a free one-page quick audit."
  }
};

const TEXT = {
  ko: {
    questionPlaceholder: "예: ○○ 비용은 얼마인가요?",
    reqLabel: "신청 내용",
    errSummary: "입력 내용을 확인해 주세요.",
    errUrlRequired: "사이트 주소를 입력해 주세요.",
    errUrlInvalid: "http:// 또는 https://로 시작하는 올바른 주소를 입력해 주세요.",
    errEmailRequired: "이메일을 입력해 주세요.",
    errEmailInvalid: "이메일 주소 형식을 확인해 주세요.",
    errConsent: "진단 리포트 회신 및 안내 수신에 동의해 주셔야 신청할 수 있습니다.",
    subject: function (host) { return "[무료 GEO 간이 진단 신청] " + host; },
    mailIntro: "아래 내용으로 무료 1장 간이 진단을 신청합니다.",
    labelSite: "사이트 URL",
    labelEmail: "회신 이메일",
    labelQuestion: "대표 질문",
    labelLang: "신청 언어",
    labelConsent: "동의",
    labelConsentAt: "동의 시각",
    langName: "한국어",
    noQuestion: "(입력 없음)",
    consentLine: "무료 진단 리포트 회신 및 GEO 관련 안내 수신에 동의함 (정보통신망법 제50조)",
    copyDone: "복사됐어요. 이메일 앱에 붙여넣어 보내 주세요.",
    copyFail: "자동 복사가 안 됐어요. 내용을 길게 눌러 직접 복사해 주세요.",
    sending: "신청 내용을 보내는 중…",
    sentTitle: "신청이 접수됐어요 ✅",
    sentLead: "영업일 기준 1~2일 안에 남겨 주신 이메일로 1장 요약 리포트를 보내 드립니다.",
    sendFail: "자동 전송에 실패해서 이메일 방식으로 전환했어요. 아래 ① 버튼으로 보내 주세요.",
    sentFailTitle: "신청 내용이 준비됐어요 — 마지막 한 단계만!",
    sentFailLead: "아래 <b>① 메일 앱으로 보내기</b>를 누르면 신청 내용이 채워진 메일이 열립니다. 그대로 보내기만 하면 접수됩니다. <b>② 신청 내용 복사</b>로 복사해 다른 메일로 보내셔도 됩니다."
  },
  en: {
    questionPlaceholder: "e.g. How much does ○○ cost?",
    reqLabel: "Request details",
    errSummary: "Please check the highlighted fields.",
    errUrlRequired: "Please enter your site URL.",
    errUrlInvalid: "Enter a valid address starting with http:// or https://.",
    errEmailRequired: "Please enter your email.",
    errEmailInvalid: "Please check the email address format.",
    errConsent: "Please tick the consent box — we can only send the report and updates with your consent.",
    subject: function (host) { return "[Free GEO quick audit request] " + host; },
    mailIntro: "I would like to request the free one-page GEO quick audit.",
    labelSite: "Site URL",
    labelEmail: "Reply email",
    labelQuestion: "Example question",
    labelLang: "Language",
    labelConsent: "Consent",
    labelConsentAt: "Consent time",
    langName: "English",
    noQuestion: "(none)",
    consentLine: "I agree to receive the free audit report and GEO-related updates (Korea Information and Communications Network Act, Article 50)",
    copyDone: "Copied. Paste it into your email app and send.",
    copyFail: "Copy didn't work automatically. Please select the text and copy it manually.",
    sending: "Sending your request…",
    sentTitle: "Request received ✅",
    sentLead: "We will email your one-page summary report within 1–2 business days.",
    sendFail: "Automatic sending failed, so we switched to the email option. Please use button ① below.",
    sentFailTitle: "Your request is ready — one last step!",
    sentFailLead: "Press <b>① Open email app</b> to open an email pre-filled with your request — just hit send. Or press <b>② Copy request text</b> and send it from any mailbox."
  }
};

const SCORE_MSG = {
  ko: {
    none: "아직 체크된 항목이 없어요. 해당하는 항목을 체크하면 점수가 바로 바뀝니다.",
    low: "AI에게 거의 보이지 않는 상태예요. robots.txt·llms.txt·JSON-LD 세 가지 구조부터 채워야 합니다.",
    mid: "일부만 읽히는 상태예요. 빠진 항목이 무엇인지 무료 간이 진단으로 확인해 보세요.",
    high: "거의 준비됐어요! 남은 감점 항목 하나만 다듬으면 됩니다.",
    full: "아주 잘 준비되어 있어요! 30항목 전체 진단으로 세부 감점까지 확인해 보세요."
  },
  en: {
    none: "Nothing checked yet. Tick the items that apply and the score updates instantly.",
    low: "Your site is nearly invisible to AI. Start with the three structure files: robots.txt, llms.txt and JSON-LD.",
    mid: "Partially readable. Find out exactly what is missing with the free quick audit.",
    high: "Almost ready! Just polish the one remaining gap.",
    full: "Very well prepared! Check the full 30-item audit for fine-grained gaps."
  }
};

(function () {
  "use strict";

  var LANG_KEY = "geocheck-lang";
  var root = document.documentElement;

  function currentLang() {
    return root.getAttribute("data-lang") === "en" ? "en" : "ko";
  }

  function safeStorageGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function safeStorageSet(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* ignore */ }
  }

  /* ---------- 언어 전환 ---------- */
  function applyLang(lang, persist) {
    var l = lang === "en" ? "en" : "ko";
    root.setAttribute("lang", l);
    root.setAttribute("data-lang", l);

    document.title = META[l].title;
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute("content", META[l].desc);

    var btns = document.querySelectorAll("[data-lang-btn]");
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute("aria-pressed", btns[i].getAttribute("data-lang-btn") === l ? "true" : "false");
    }

    var q = document.getElementById("f-question");
    if (q) q.setAttribute("placeholder", TEXT[l].questionPlaceholder);
    var reqText = document.getElementById("req-text");
    if (reqText) reqText.setAttribute("aria-label", TEXT[l].reqLabel);

    if (persist) safeStorageSet(LANG_KEY, l);

    // 주소의 ?lang= 값을 맞춰 둔다 (file:// 등에서는 조용히 무시)
    try {
      var u = new URL(window.location.href);
      if (l === "en") u.searchParams.set("lang", "en");
      else u.searchParams.delete("lang");
      window.history.replaceState(null, "", u.toString());
    } catch (e) { /* ignore */ }
  }

  function initLang() {
    var lang = null;
    try {
      var p = new URLSearchParams(window.location.search).get("lang");
      if (p === "en" || p === "ko") lang = p;
    } catch (e) { /* ignore */ }
    if (!lang) lang = safeStorageGet(LANG_KEY);
    applyLang(lang === "en" ? "en" : "ko", false);

    var btns = document.querySelectorAll("[data-lang-btn]");
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener("click", function () {
        applyLang(this.getAttribute("data-lang-btn"), true);
      });
    }
  }

  /* ---------- 3. 셀프 체크 ---------- */
  function scoreKey(n) {
    if (n <= 0) return "none";
    if (n <= 2) return "low";
    if (n <= 4) return "mid";
    if (n === 5) return "high";
    return "full";
  }

  function initSelfCheck() {
    var form = document.getElementById("selfcheck-form");
    if (!form) return;
    var boxes = Array.prototype.slice.call(form.querySelectorAll('input[type="checkbox"]'));
    var countEl = document.getElementById("sc-count");
    var pctEl = document.getElementById("sc-percent");
    var barEl = document.getElementById("sc-bar");
    var msgEl = document.getElementById("sc-msg");
    var resultEl = document.querySelector(".check-result");

    function update() {
      var n = 0;
      for (var i = 0; i < boxes.length; i++) if (boxes[i].checked) n++;
      var total = boxes.length || 6;
      var pct = Math.round((n / total) * 100);

      if (countEl) countEl.textContent = String(n);
      if (pctEl) pctEl.textContent = String(pct);
      if (barEl) barEl.style.width = pct + "%";
      if (resultEl) {
        resultEl.setAttribute("data-level", n <= 2 ? "low" : n <= 4 ? "mid" : "high");
        resultEl.setAttribute("data-score", String(n));
      }

      if (msgEl) {
        var key = scoreKey(n);
        var ko = document.createElement("span");
        ko.className = "lang-ko";
        ko.textContent = SCORE_MSG.ko[key];
        var en = document.createElement("span");
        en.className = "lang-en";
        en.textContent = SCORE_MSG.en[key];
        msgEl.textContent = "";
        msgEl.appendChild(ko);
        msgEl.appendChild(en);
      }
    }

    form.addEventListener("change", update);
    update();
  }

  /* ---------- 4. 무료 진단 신청 폼 ---------- */
  function initForm() {
    var form = document.getElementById("audit-form");
    if (!form) return;

    var urlInput = document.getElementById("f-url");
    var emailInput = document.getElementById("f-email");
    var qInput = document.getElementById("f-question");
    var consent = document.getElementById("f-consent");
    var errUrl = document.getElementById("err-url");
    var errEmail = document.getElementById("err-email");
    var errConsent = document.getElementById("err-consent");
    var summary = document.getElementById("form-error-summary");
    var consentBox = form.querySelector(".consent-box");
    var resultBox = document.getElementById("apply-result");
    var resultTitle = document.getElementById("result-title");
    var resultLead = document.getElementById("result-lead");
    var reqText = document.getElementById("req-text");
    var mailtoBtn = document.getElementById("mailto-btn");
    var copyBtn = document.getElementById("copy-btn");
    var copyStatus = document.getElementById("copy-status");
    var resultActions = resultBox ? resultBox.querySelector(".result-actions") : null;
    var resultFine = resultBox ? resultBox.querySelector(".result-fine") : null;
    var submitBtn = document.getElementById("submit-btn");

    var lastText = "";
    // 초기 문구(한/영)를 그대로 보관해 실패 시 되돌린다
    var initialLeadNodes = resultLead ? Array.prototype.slice.call(resultLead.childNodes) : [];

    function clearErrors() {
      [errUrl, errEmail, errConsent].forEach(function (el) { if (el) { el.hidden = true; el.textContent = ""; } });
      urlInput.setAttribute("aria-invalid", "false");
      emailInput.setAttribute("aria-invalid", "false");
      if (consentBox) consentBox.classList.remove("has-error");
      if (summary) { summary.hidden = true; summary.textContent = ""; }
    }

    function setError(kind, message) {
      if (kind === "url") {
        errUrl.textContent = message; errUrl.hidden = false;
        urlInput.setAttribute("aria-invalid", "true");
      } else if (kind === "email") {
        errEmail.textContent = message; errEmail.hidden = false;
        emailInput.setAttribute("aria-invalid", "true");
      } else if (kind === "consent") {
        errConsent.textContent = message; errConsent.hidden = false;
        if (consentBox) consentBox.classList.add("has-error");
        consent.setAttribute("aria-invalid", "true");
      }
    }

    function normalizeUrl(raw) {
      var candidate = raw;
      if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(candidate)) candidate = "https://" + candidate;
      var u = new URL(candidate);
      if (!/^https?:$/.test(u.protocol)) throw new Error("protocol");
      if (!u.hostname || u.hostname.indexOf(".") === -1) throw new Error("host");
      if (/\s/.test(candidate)) throw new Error("space");
      return u.href;
    }

    function kstNow() {
      try {
        return new Date().toLocaleString("sv-SE", { timeZone: "Asia/Seoul" }) + " KST";
      } catch (e) {
        return new Date().toISOString();
      }
    }

    function buildBody(lang, siteUrl, email, question, consentAt) {
      var T = TEXT[lang];
      var lines = [
        T.mailIntro,
        "",
        "- " + T.labelSite + ": " + siteUrl,
        "- " + T.labelEmail + ": " + email,
        "- " + T.labelQuestion + ": " + (question || T.noQuestion),
        "- " + T.labelLang + ": " + T.langName,
        "- " + T.labelConsent + ": " + T.consentLine,
        "- " + T.labelConsentAt + ": " + consentAt
      ];
      return lines.join("\n");
    }

    function showResult() {
      if (!resultBox) return;
      resultBox.hidden = false;
      try { resultBox.scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch (e) { resultBox.scrollIntoView(); }
      try { resultBox.focus({ preventScroll: true }); } catch (e) { resultBox.focus(); }
    }

    function setResultHeader(key) {
      if (resultTitle) {
        resultTitle.innerHTML = "";
        var k = document.createElement("span"); k.className = "lang-ko"; k.textContent = TEXT.ko[key];
        var e = document.createElement("span"); e.className = "lang-en"; e.textContent = TEXT.en[key];
        resultTitle.appendChild(k); resultTitle.appendChild(e);
      }
    }

    function setResultLead(key, extraKo, extraEn) {
      if (!resultLead) return;
      resultLead.innerHTML = "";
      // 아래 문구는 app.js 안의 고정 상수(사용자 입력 아님)만 들어온다
      var k = document.createElement("span"); k.className = "lang-ko"; k.innerHTML = (extraKo || "") + TEXT.ko[key];
      var e = document.createElement("span"); e.className = "lang-en"; e.innerHTML = (extraEn || "") + TEXT.en[key];
      resultLead.appendChild(k); resultLead.appendChild(e);
    }

    function restoreLocalLead() {
      if (!resultLead) return;
      resultLead.innerHTML = "";
      initialLeadNodes.forEach(function (n) { resultLead.appendChild(n.cloneNode(true)); });
    }

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      clearErrors();

      var lang = currentLang();
      var T = TEXT[lang];
      var ok = true;
      var siteUrl = "";
      var rawUrl = urlInput.value.trim();
      var email = emailInput.value.trim();
      var question = qInput.value.trim();

      if (!rawUrl) {
        setError("url", T.errUrlRequired); ok = false;
      } else {
        try { siteUrl = normalizeUrl(rawUrl); }
        catch (e) { setError("url", T.errUrlInvalid); ok = false; }
      }
      if (!email) {
        setError("email", T.errEmailRequired); ok = false;
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        setError("email", T.errEmailInvalid); ok = false;
      }
      if (!consent.checked) {
        setError("consent", T.errConsent); ok = false;
      }

      if (!ok) {
        if (summary) { summary.hidden = false; summary.textContent = T.errSummary; }
        var firstBad = form.querySelector('[aria-invalid="true"], .has-error input');
        if (firstBad) firstBad.focus();
        return;
      }

      var host = "";
      try { host = new URL(siteUrl).hostname.replace(/^www\./, ""); } catch (e) { host = siteUrl; }
      var consentAt = kstNow();
      var subject = T.subject(host);
      var body = buildBody(lang, siteUrl, email, question, consentAt);
      lastText = body;

      if (resultBox) {
        if (reqText) reqText.textContent = body;
        if (mailtoBtn) {
          mailtoBtn.setAttribute("href", "mailto:" + CONFIG.CONTACT_EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body));
        }
        if (copyStatus) copyStatus.textContent = "";
      }

      function runLocalFlow(extraKo, extraEn) {
        if (resultActions) resultActions.hidden = false;
        if (reqText) reqText.hidden = false;
        if (resultFine) resultFine.hidden = false;
        if (extraKo || extraEn) {
          setResultHeader("sentFailTitle");
          setResultLead("sentFailLead", extraKo, extraEn);
        } else {
          restoreLocalLead();
          setResultHeader("sentFailTitle");
        }
        showResult();
      }

      if (!CONFIG.FORM_ENDPOINT) {
        runLocalFlow("", "");
        return;
      }

      // 엔드포인트가 설정된 경우: JSON POST 후 실패하면 mailto 방식으로 전환
      if (submitBtn) submitBtn.disabled = true;
      if (copyStatus) copyStatus.textContent = T.sending;
      fetch(CONFIG.FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({
          siteUrl: siteUrl,
          email: email,
          question: question,
          language: lang,
          consent: true,
          consentText: T.consentLine,
          consentAt: consentAt,
          source: window.location.href
        })
      }).then(function (res) {
        if (!res.ok) throw new Error("http " + res.status);
        if (copyStatus) copyStatus.textContent = "";
        if (resultActions) resultActions.hidden = true;
        if (reqText) reqText.hidden = true;
        setResultHeader("sentTitle");
        setResultLead("sentLead", "", "");
        showResult();
      }).catch(function () {
        runLocalFlow(TEXT.ko.sendFail + " ", TEXT.en.sendFail + " ");
      }).then(function () {
        if (submitBtn) submitBtn.disabled = false;
      });
    });

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var T = TEXT[currentLang()];
        var text = lastText || (reqText ? reqText.textContent : "");
        copyToClipboard(text).then(function (ok) {
          if (copyStatus) copyStatus.textContent = ok ? T.copyDone : T.copyFail;
        });
      });
    }

    // 입력을 고치면 해당 오류 표시를 지운다
    [urlInput, emailInput].forEach(function (input) {
      if (!input) return;
      input.addEventListener("input", function () {
        input.setAttribute("aria-invalid", "false");
        var errEl = input === urlInput ? errUrl : errEmail;
        if (errEl) { errEl.hidden = true; errEl.textContent = ""; }
        if (summary) summary.hidden = true;
      });
    });
    if (consent) {
      consent.addEventListener("change", function () {
        if (consent.checked) {
          consent.setAttribute("aria-invalid", "false");
          if (errConsent) { errConsent.hidden = true; errConsent.textContent = ""; }
          if (consentBox) consentBox.classList.remove("has-error");
          if (summary) summary.hidden = true;
        }
      });
    }
  }

  function copyToClipboard(text) {
    return new Promise(function (resolve) {
      function fallback() {
        try {
          var ta = document.createElement("textarea");
          ta.value = text;
          ta.setAttribute("readonly", "");
          ta.style.position = "fixed";
          ta.style.top = "-1000px";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.focus();
          ta.select();
          ta.setSelectionRange(0, text.length);
          var ok = false;
          try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
          document.body.removeChild(ta);
          resolve(ok);
        } catch (e) { resolve(false); }
      }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { resolve(true); }, fallback);
      } else {
        fallback();
      }
    });
  }

  /* ---------- 초기화 ---------- */
  initLang();
  initSelfCheck();
  initForm();
})();
