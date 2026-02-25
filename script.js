document.addEventListener("DOMContentLoaded", () => {
  const ingToggle = document.getElementById("toggle-ingredients");
  const stepsToggle = document.getElementById("toggle-steps");
  const ingList = document.getElementById("ingredients-list");
  const stepsList = document.getElementById("steps-list");
  const startBtn = document.getElementById("start-btn");
  const nextBtn = document.getElementById("next-btn");
  const prevBtn = document.getElementById("prev-btn");
  const progressBar = document.getElementById("progress-bar");
  const timerCheckbox = document.getElementById("enable-timer");
  const timerDisplay = document.getElementById("timer-display");
  const printBtn = document.getElementById("print-btn");

  // Toggle utilities
  function toggleElement(list, btn){
    const isCollapsed = list.classList.contains("collapsed");
    list.classList.toggle("collapsed", !isCollapsed ? true : false);
    btn.textContent = isCollapsed ? "Hide" : "Show";
    btn.classList.toggle("active", isCollapsed);
  }

  ingToggle.addEventListener("click", () => toggleElement(ingList, ingToggle));
  stepsToggle.addEventListener("click", () => toggleElement(stepsList, stepsToggle));

  // Steps logic
  const steps = Array.from(stepsList.querySelectorAll(".step"));
  let currentIndex = -1;
  function updateUI(){
    steps.forEach((s,i)=> s.classList.toggle("active", i===currentIndex));
    const pct = currentIndex < 0 ? 0 : Math.round(((currentIndex+1)/steps.length) * 100);
    progressBar.style.width = pct + "%";
    prevBtn.disabled = currentIndex <= 0;
    nextBtn.disabled = currentIndex < 0 || currentIndex >= steps.length - 1;
  }
function startCooking(){
    // Ensure steps are visible
    if (stepsList.classList.contains("collapsed")) {
      stepsList.classList.remove("collapsed");
      stepsToggle.textContent = "Hide";
    }
    currentIndex = 0;
    updateUI();
    nextBtn.disabled = false;
    prevBtn.disabled = true;
    // Possibly start timer if enabled
    if (timerCheckbox.checked) startTimerFromPrep();
  }

  startBtn.addEventListener("click", startCooking);
  nextBtn.addEventListener("click", () => {
    if (currentIndex < steps.length - 1) currentIndex++;
    updateUI();
  });
  prevBtn.addEventListener("click", () => {
    if (currentIndex > 0) currentIndex--;
    updateUI();
  });

  // Enable/disable next/prev properly when not started
  function refreshButtonsOnLoad(){
    nextBtn.disabled = true;
    prevBtn.disabled = true;
  }
  refreshButtonsOnLoad();

  // Activate step when clicking a step directly
  steps.forEach((s, idx) => {
    s.addEventListener("click", () => {
      currentIndex = idx;
      updateUI();
    });
  });

  // Timer (bonus)
  let timerInterval = null;
  function formatTime(seconds){
    const m = Math.floor(seconds/60).toString().padStart(2,'0');
    const s = Math.floor(seconds%60).toString().padStart(2,'0');
    return `${m}:${s}`;
  }

  function startTimerFromPrep(){
    // Use the prep time from the page (in minutes). Fallback to 45.
    const prepElem = document.getElementById("prep-time");
    const minutes = parseInt(prepElem?.textContent) || 45;
    startTimer(minutes * 60);
  }

  function startTimer(durationSeconds){
    clearInterval(timerInterval);
    let remaining = durationSeconds;
    timerDisplay.textContent = formatTime(remaining);
    timerInterval = setInterval(() => {
      remaining--;
      timerDisplay.textContent = formatTime(remaining);
      if (remaining <= 0){
        clearInterval(timerInterval);
        timerDisplay.textContent = "00:00";
        // small visual feedback
        timerDisplay.animate([{transform:'scale(1)'},{transform:'scale(1.06)'},{transform:'scale(1)'}],{duration:700});
        // optionally flash progress to full
        progressBar.style.width = "100%";
      }
    }, 1000);
  }

  // When user toggles checkbox, set/reset timer display
  timerCheckbox.addEventListener("change", () => {
    if (!timerCheckbox.checked) {
      clearInterval(timerInterval);
      timerDisplay.textContent = "--:--";
    } else {
      // show prep time initially
      const prep = parseInt(document.getElementById("prep-time").textContent) || 45;
      timerDisplay.textContent = `${String(prep).padStart(2,'0')}:00`;
    }
  });

  // Print button
  printBtn.addEventListener("click", () => window.print());

  // Accessibility: keyboard nav
  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { if (!nextBtn.disabled) nextBtn.click(); }
    if (e.key === "ArrowLeft") { if (!prevBtn.disabled) prevBtn.click(); }
  });

  // small UX: reveal lists on hover for desktop (optional)
  // already handled via CSS transitions

});


