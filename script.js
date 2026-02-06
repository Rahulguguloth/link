(function () {
  const root = document.documentElement;

  function applyTheme(theme) {
    if (theme === "light") {
      root.setAttribute("data-theme", "light");
    } else {
      root.removeAttribute("data-theme");
    }
  }

  function getPreferredTheme() {
    const stored = localStorage.getItem("theme");
    if (stored === "light" || stored === "dark") return stored;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches
      ? "light"
      : "dark";
  }

  function setTheme(theme) {
    localStorage.setItem("theme", theme);
    applyTheme(theme);
  }

  setTheme(getPreferredTheme());

  const themeToggle = document.getElementById("themeToggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const isLight = root.getAttribute("data-theme") === "light";
      setTheme(isLight ? "dark" : "light");
    });
  }

  const checklistForm = document.getElementById("checklistForm");
  const resetChecklist = document.getElementById("resetChecklist");
  const scoreEl = document.getElementById("score");
  const verdictEl = document.getElementById("verdict");

  function renderChecklistVerdict(score, max) {
    if (!verdictEl) return;

    if (score <= 2) {
      verdictEl.innerHTML =
        "Low detection. Re-check sender domain, URL structure, and any urgency language before trusting a message.";
      verdictEl.classList.remove("ok");
      verdictEl.classList.add("warn");
      return;
    }

    if (score <= 5) {
      verdictEl.innerHTML =
        "Good. You spotted multiple indicators. Treat this as suspicious and verify using official channels.";
      verdictEl.classList.remove("ok");
      verdictEl.classList.add("warn");
      return;
    }

    verdictEl.innerHTML =
      "Strong detection. This message shows many classic phishing indicators. Do not click; verify independently.";
    verdictEl.classList.remove("warn");
    verdictEl.classList.add("ok");
  }

  if (checklistForm) {
    checklistForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const checked = checklistForm.querySelectorAll('input[type="checkbox"][name="rf"]:checked');
      const score = checked.length;
      const max = checklistForm.querySelectorAll('input[type="checkbox"][name="rf"]').length;

      if (scoreEl) scoreEl.textContent = String(score);
      renderChecklistVerdict(score, max);
    });
  }

  if (resetChecklist) {
    resetChecklist.addEventListener("click", () => {
      if (checklistForm) checklistForm.reset();
      if (scoreEl) scoreEl.textContent = "0";
      if (verdictEl) {
        verdictEl.textContent = "Select items and click “Score checklist”.";
        verdictEl.classList.remove("ok", "warn");
        verdictEl.classList.add("muted");
      }
    });
  }

  const quizForm = document.getElementById("quizForm");
  const resetQuiz = document.getElementById("resetQuiz");
  const quizResult = document.getElementById("quizResult");

  function getSelectedValue(form, name) {
    const el = form.querySelector(`input[name="${name}"]:checked`);
    return el ? el.value : null;
  }

  function scoreQuiz() {
    if (!quizForm) return { score: 0, max: 3, missing: true };

    const answers = {
      q1: "b",
      q2: "a",
      q3: "c",
    };

    const selections = {
      q1: getSelectedValue(quizForm, "q1"),
      q2: getSelectedValue(quizForm, "q2"),
      q3: getSelectedValue(quizForm, "q3"),
    };

    const missing = Object.values(selections).some((v) => v === null);
    let score = 0;
    for (const k of Object.keys(answers)) {
      if (selections[k] === answers[k]) score += 1;
    }

    return { score, max: 3, missing };
  }

  if (quizForm) {
    quizForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const { score, max, missing } = scoreQuiz();

      if (!quizResult) return;
      quizResult.classList.remove("ok", "warn");

      if (missing) {
        quizResult.classList.add("warn");
        quizResult.textContent = "Please answer all questions before submitting.";
        return;
      }

      if (score === max) {
        quizResult.classList.add("ok");
        quizResult.textContent = `Perfect: ${score}/${max}. Great job identifying the key signals.`;
        return;
      }

      if (score >= 2) {
        quizResult.classList.add("warn");
        quizResult.textContent = `Score: ${score}/${max}. Review URL structure and urgency-based language—then try again.`;
        return;
      }

      quizResult.classList.add("warn");
      quizResult.textContent = `Score: ${score}/${max}. Re-read the lesson section and try again.`;
    });
  }

  if (resetQuiz) {
    resetQuiz.addEventListener("click", () => {
      if (quizForm) quizForm.reset();
      if (quizResult) {
        quizResult.classList.remove("ok", "warn");
        quizResult.classList.add("muted");
        quizResult.textContent = "Answer the questions, then submit.";
      }
    });
  }
})();
