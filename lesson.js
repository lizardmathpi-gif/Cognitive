
// Draws a lesson page with optional step-by-step navigation for Science.
(function () {
  const key = decodeURIComponent(window.location.hash.replace(/^#/, ""));
  const lesson = (window.LESSONS || {})[key];
  const parts = key.split("/");
  const course = (window.COURSES || []).find(function (c) { return c.id === parts[0]; });
  const topic = course && course.topics.find(function (t) { return t.id === parts[1]; });

  const titleEl = document.querySelector("#lesson-title");
  const subEl = document.querySelector("#lesson-sub");
  const backLink = document.querySelector("#back-link");
  const learn = document.querySelector("#learn");
  const problemsEl = document.querySelector("#problems");
  const bar = document.querySelector("#lesson-bar");
  const fill = document.querySelector("#lesson-fill");
  const countEl = document.querySelector("#lesson-count");
  const summary = document.querySelector("#summary");
  const summaryText = document.querySelector("#summary-text");
  const summaryBack = document.querySelector("#summary-back");
  const videoBox = document.querySelector("#video");

  if (!titleEl) return;

  if (!lesson || !course || !topic) {
    titleEl.textContent = "Lesson not found";
    subEl.innerHTML = 'Go back to the <a href="math.html">Math page</a> and pick a course.';
    return;
  }

  const progress = window.CognitiveProgress;
  const store = window.CognitiveStore;
  const isScience = course.subject === "science";
  const courseUrl = "course.html#" + course.id;

  document.title = topic.name + " | Cognitive";
  titleEl.textContent = topic.name;
  subEl.textContent = course.name + " · " + lesson.intro;
  backLink.href = courseUrl;
  backLink.textContent = "← " + course.name;
  summaryBack.href = courseUrl;

  // ----- Video lecture -----
  if (videoBox && lesson.video && lesson.video.youtubeId) {
    const videoHeading = document.createElement("h3");
    videoHeading.textContent = "Video lecture";

    const frame = document.createElement("div");
    frame.className = "video-frame";

    const iframe = document.createElement("iframe");
    iframe.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(lesson.video.youtubeId);
    iframe.title = lesson.video.title || "Video lecture";
    iframe.setAttribute("allow", "encrypted-media; picture-in-picture");
    iframe.setAttribute("allowfullscreen", "");
    iframe.setAttribute("loading", "lazy");

    frame.appendChild(iframe);
    videoBox.append(videoHeading, frame);
    videoBox.hidden = false;
  }

 
// ----- Learn -----


function createPlateBoundaryExplorer() {
  const section = document.createElement("section");
  section.className = "plate-boundary-explorer";

  const header = document.createElement("div");
  header.className = "plate-boundary-header";

  const eyebrow = document.createElement("span");
  eyebrow.className = "plate-boundary-eyebrow";
  eyebrow.textContent = "INTERACTIVE SCIENCE LAB";

  const heading = document.createElement("h3");
  heading.textContent = "Explore Plate Boundaries";

  const description = document.createElement("p");
  description.textContent =
    "Choose a boundary to watch how Earth's tectonic plates move.";

  header.append(eyebrow, heading, description);

  const controls = document.createElement("div");
  controls.className = "plate-boundary-controls";
  controls.setAttribute("role", "group");
  controls.setAttribute("aria-label", "Choose a plate boundary");

  const diagram = document.createElement("div");
  diagram.className = "plate-boundary-diagram";
  diagram.setAttribute("data-boundary", "divergent");
  
  const simulationControls = document.createElement("div");
  simulationControls.className = "plate-boundary-simulation-controls";

  let isPlaying = true;
  let playbackSpeed = 1;

  const playButton = document.createElement("button");
  playButton.type = "button";
  playButton.className = "plate-boundary-play";
  playButton.textContent = "Ⅱ Pause";
  playButton.setAttribute("aria-label", "Pause simulation");

  const speedLabel = document.createElement("label");
  speedLabel.className = "plate-boundary-speed-label";
  speedLabel.textContent = "Speed";

  const speedSelect = document.createElement("select");
  speedSelect.className = "plate-boundary-speed";
  speedSelect.setAttribute("aria-label", "Simulation speed");

  [
    { label: "0.5×", value: "0.5" },
    { label: "1×", value: "1" },
    { label: "2×", value: "2" }
  ].forEach(function (speed) {
    const option = document.createElement("option");
    option.value = speed.value;
    option.textContent = speed.label;
    if (speed.value === "1") option.selected = true;
    speedSelect.appendChild(option);
  });

  speedLabel.appendChild(speedSelect);
  simulationControls.append(playButton, speedLabel);

  playButton.addEventListener("click", function () {
    isPlaying = !isPlaying;

    const svg = diagram.querySelector("svg");
    if (!svg) return;

    if (isPlaying) {
      svg.unpauseAnimations();
      playButton.textContent = "Ⅱ Pause";
      playButton.setAttribute("aria-label", "Pause simulation");
    } else {
      svg.pauseAnimations();
      playButton.textContent = "▶ Play";
      playButton.setAttribute("aria-label", "Play simulation");
    }
  });

  speedSelect.addEventListener("change", function () {
    playbackSpeed = Number(speedSelect.value);

    diagram.querySelectorAll("animateTransform").forEach(function (animation) {
      animation.setAttribute("dur", (2.5 / playbackSpeed) + "s");
      animation.beginElement();
    });

    const svg = diagram.querySelector("svg");
    if (svg && !isPlaying) {
      svg.pauseAnimations();
    }
  });


  const explanation = document.createElement("div");
  explanation.className = "plate-boundary-explanation";

  const explanationTitle = document.createElement("h4");
  const explanationText = document.createElement("p");
  const keyIdea = document.createElement("div");
  keyIdea.className = "plate-boundary-key-idea";

  explanation.append(explanationTitle, explanationText, keyIdea);

  const boundaryTypes = {
    divergent: {
      label: "Divergent",
      title: "Moving apart",
      explanation:
        "Two tectonic plates move away from each other. Hot mantle material rises into the opening, cools, and forms new crust. This process commonly occurs along mid-ocean ridges.",
      keyIdea: "Plates separate · New crust forms",
      diagram: `
        <svg viewBox="0 0 720 340" role="img" aria-label="Animated divergent boundary. Two plates move apart as hot mantle rises and forms new crust.">
          <defs>
            <linearGradient id="pb-mantle" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#e7a36d"/>
              <stop offset="100%" stop-color="#bd684c"/>
            </linearGradient>
          </defs>
          <rect x="0" y="185" width="720" height="155" fill="url(#pb-mantle)"/>
          <text x="360" y="315" text-anchor="middle" class="pb-label pb-mantle-label">MANTLE</text>

          <g class="pb-plate pb-left">
            <path d="M0 115 L315 115 L345 170 L345 190 L0 190 Z" fill="#718da9"/>
            <path d="M0 115 L315 115" stroke="#a9bfd2" stroke-width="5"/>
          </g>
          <g class="pb-plate pb-right">
            <path d="M720 115 L405 115 L375 170 L375 190 L720 190 Z" fill="#718da9"/>
            <path d="M720 115 L405 115" stroke="#a9bfd2" stroke-width="5"/>
          </g>

          <path d="M345 190 Q360 165 375 190" fill="none" stroke="#f5d49a" stroke-width="8"/>
          <path class="pb-magma" d="M360 285 C340 255 380 235 360 205" fill="none" stroke="#f16d4c" stroke-width="11" stroke-linecap="round"/>
          <path d="M345 205 L360 188 L375 205" fill="none" stroke="#f16d4c" stroke-width="5" stroke-linecap="round"/>

          <path d="M270 75 L190 75 M190 75 L210 62 M190 75 L210 88" class="pb-arrow"/>
          <path d="M450 75 L530 75 M530 75 L510 62 M530 75 L510 88" class="pb-arrow"/>

          <text x="175" y="48" text-anchor="middle" class="pb-label">PLATE</text>
          <text x="545" y="48" text-anchor="middle" class="pb-label">PLATE</text>
          <text x="360" y="155" text-anchor="middle" class="pb-small-label">NEW CRUST</text>
          <text x="360" y="285" text-anchor="middle" class="pb-small-label">RISING MAGMA</text>
        </svg>`
    },

    convergent: {
      label: "Convergent",
      title: "Moving together",
      explanation:
        "Two plates move toward each other. When a dense oceanic plate meets another plate, it can sink beneath it. This is called subduction. It can produce deep ocean trenches, earthquakes, and volcanoes.",
      keyIdea: "Plates collide · One plate may sink",
      diagram: `
        <svg viewBox="0 0 720 340" role="img" aria-label="Animated convergent boundary. Two plates move toward each other and one sinks beneath the other.">
          <rect x="0" y="190" width="720" height="150" fill="#c47b58"/>
          <text x="360" y="315" text-anchor="middle" class="pb-label pb-mantle-label">MANTLE</text>

          <g class="pb-plate pb-left">
            <path d="M0 115 L365 115 L345 155 L300 190 L250 215 L0 215 Z" fill="#718da9"/>
            <path d="M0 115 L365 115" stroke="#a9bfd2" stroke-width="5"/>
          </g>

          <g class="pb-plate pb-right">
            <path d="M720 115 L390 115 L405 155 L435 190 L720 190 Z" fill="#829caf"/>
            <path d="M720 115 L390 115" stroke="#b7c9d8" stroke-width="5"/>
          </g>

          <path class="pb-subducting" d="M350 175 L390 190 L465 270" fill="none" stroke="#526d88" stroke-width="25" stroke-linecap="round"/>
          <path d="M350 175 L390 190 L465 270" fill="none" stroke="#a9bfd2" stroke-width="3" stroke-linecap="round"/>

          <path d="M275 75 L350 75 M350 75 L330 62 M350 75 L330 88" class="pb-arrow"/>
          <path d="M445 75 L370 75 M370 75 L390 62 M370 75 L390 88" class="pb-arrow"/>

          <path d="M515 115 L540 65 L565 115 Z" fill="#a96855"/>
          <path d="M540 65 Q530 48 540 35 Q550 48 540 65" fill="#ed7956"/>
          <path class="pb-smoke" d="M540 30 Q525 15 540 5 M550 28 Q565 12 555 2" fill="none" stroke="#b6c1cc" stroke-width="4" stroke-linecap="round"/>

          <text x="175" y="48" text-anchor="middle" class="pb-label">OCEANIC PLATE</text>
          <text x="560" y="48" text-anchor="middle" class="pb-label">CONTINENTAL PLATE</text>
          <text x="420" y="255" text-anchor="middle" class="pb-small-label">SUBDUCTION</text>
          <text x="540" y="135" text-anchor="middle" class="pb-small-label">VOLCANO</text>
        </svg>`
    },

    transform: {
      label: "Transform",
      title: "Sliding past",
      explanation:
        "Two plates slide horizontally past one another. Friction can cause their edges to lock together. As the plates keep trying to move, stress builds until the rocks suddenly slip, releasing energy as an earthquake.",
      keyIdea: "Plates slide sideways · Earthquakes can occur",
      diagram: `
        <svg viewBox="0 0 720 340" role="img" aria-label="Animated transform boundary. Two tectonic plates slide horizontally past each other along a fault.">
          <rect x="0" y="190" width="720" height="150" fill="#c47b58"/>
          <text x="360" y="315" text-anchor="middle" class="pb-label pb-mantle-label">MANTLE</text>

          <g class="pb-plate pb-left">
            <path d="M0 115 L350 115 L350 190 L0 190 Z" fill="#718da9"/>
            <path d="M0 115 L350 115" stroke="#a9bfd2" stroke-width="5"/>
          </g>

          <g class="pb-plate pb-right">
            <path d="M370 115 L720 115 L720 190 L370 190 Z" fill="#829caf"/>
            <path d="M370 115 L720 115" stroke="#b7c9d8" stroke-width="5"/>
          </g>

          <path d="M360 105 L360 205" stroke="#f17a59" stroke-width="5" stroke-dasharray="8 8"/>
          <path d="M165 145 L290 145 M290 145 L270 132 M290 145 L270 158" class="pb-arrow"/>
          <path d="M555 165 L430 165 M430 165 L450 152 M430 165 L450 178" class="pb-arrow"/>

          <path class="pb-quake" d="M360 125 L350 145 L368 145 L352 170 L370 170 L360 190" fill="none" stroke="#f6d28d" stroke-width="6" stroke-linejoin="round"/>

          <text x="175" y="75" text-anchor="middle" class="pb-label">PLATE</text>
          <text x="545" y="75" text-anchor="middle" class="pb-label">PLATE</text>
          <text x="360" y="240" text-anchor="middle" class="pb-small-label">FAULT LINE</text>
        </svg>`
    }
  };

  function showBoundary(type) {
    const boundary = boundaryTypes[type];
    if (!boundary) return;

    diagram.dataset.boundary = type;
    diagram.innerHTML = boundary.diagram;
    // Add native SVG movement animations to the plates.
const plateMotion = {
  divergent: {
    left: "0 0; -14 0; 0 0",
    right: "0 0; 14 0; 0 0"
  },
  convergent: {
    left: "0 0; 12 0; 0 0",
    right: "0 0; -12 0; 0 0"
  },
  transform: {
    left: "0 0; 0 -12; 0 0",
    right: "0 0; 0 12; 0 0"
  }
};

const svgNS = "http://www.w3.org/2000/svg";
const motion = plateMotion[type];

diagram.querySelectorAll(".pb-left, .pb-right").forEach(function (plate) {
  const svg = diagram.querySelector("svg");

if (svg) {
  if (isPlaying) {
    svg.unpauseAnimations();
  } else {
    svg.pauseAnimations();
  }
}
  const animation = document.createElementNS(svgNS, "animateTransform");
  animation.setAttribute("attributeName", "transform");
  animation.setAttribute("type", "translate");
  animation.setAttribute("values", plate.classList.contains("pb-left")
    ? motion.left
    : motion.right);
  animation.setAttribute("dur", (2.5 / playbackSpeed) + "s");
  animation.setAttribute("repeatCount", "indefinite");
  animation.setAttribute("begin", "0s");
  plate.appendChild(animation);
});

    explanationTitle.textContent = boundary.title;
    explanationText.textContent = boundary.explanation;
    keyIdea.textContent = boundary.keyIdea;

    controls.querySelectorAll("button").forEach(function (button) {
      const selected = button.dataset.boundary === type;
      button.classList.toggle("active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
  }

  Object.keys(boundaryTypes).forEach(function (type) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "plate-boundary-button";
    button.textContent = boundaryTypes[type].label;
    button.dataset.boundary = type;
    button.setAttribute("aria-pressed", "false");

    button.addEventListener("click", function () {
      showBoundary(type);
    });

    controls.appendChild(button);
  });

  section.append(
  header,
  controls,
  simulationControls,
  diagram,
  explanation
);
  showBoundary("divergent");

  return section;
}

lesson.learn.forEach(function (block) {
  const section = document.createElement("section");
  section.className = "learn-block";

  const heading = document.createElement("h3");
  heading.textContent = block.heading;
  section.appendChild(heading);

  block.paragraphs.forEach(function (text) {
    const p = document.createElement("p");
    p.textContent = text;
    section.appendChild(p);
  });

  if (block.example) {
    const box = document.createElement("div");
    box.className = "callout";
    const label = document.createElement("strong");
    label.textContent = "Example: ";
    box.append(label, document.createTextNode(block.example));
    section.appendChild(box);
  }

  learn.appendChild(section);

  if (
    key === "6th-science/plate-tectonics-and-earth-structure" &&
    block.heading === "Divergent and Convergent Boundaries"
  ) {
    learn.appendChild(createPlateBoundaryExplorer());
  }
});

 
  // ----- Progress bar and summary -----
  function updateProgress() {
    const total = lesson.problems.length;
    const solved = lesson.problems.filter(function (p) {
      return progress.isSolved(p.id);
    }).length;
    const percent = total ? Math.round((solved / total) * 100) : 0;

    fill.style.width = percent + "%";
    bar.setAttribute("aria-valuenow", String(percent));
    countEl.textContent = solved + " of " + total;

    if (solved === total) {
      summary.hidden = false;
      const points = store ? store.load().points : 0;
      summaryText.textContent =
        "You solved all " + total + " problems. You have " + points + " points to spend in the shop.";
    }
  }

  // ----- Practice -----
  lesson.problems.forEach(function (problem, index) {
    const panel = document.createElement("section");
    panel.className = "problem";

    const number = document.createElement("div");
    number.className = "problem-number";
    number.textContent = "Problem " + (index + 1) + " of " + lesson.problems.length;

    const question = document.createElement("p");
    question.className = "problem-question";
    question.textContent = problem.question;

    const options = document.createElement("div");
    options.className = "options";

    const feedback = document.createElement("p");
    feedback.className = "feedback";
    feedback.setAttribute("role", "status");

    const buttons = problem.options.map(function (text, i) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "option";
      button.textContent = text;

      button.addEventListener("click", function () {
        if (i === problem.answer) {
          const result = progress.recordCorrect(problem.id);
          button.classList.add("correct");
          buttons.forEach(function (b) { b.disabled = true; });
          feedback.className = "feedback good";
          feedback.textContent =
            (result.firstTime ? "Correct! +" + result.points + " points. " : "Correct! ") + problem.explanation;
          updateProgress();
        } else {
          button.classList.add("wrong");
          button.disabled = true;
          feedback.className = "feedback bad";
          feedback.textContent = "Not quite. Try another answer.";
        }
      });

      options.appendChild(button);
      return button;
    });

    // Restore previously solved questions.
    if (progress.isSolved(problem.id)) {
      buttons[problem.answer].classList.add("correct");
      buttons.forEach(function (b) { b.disabled = true; });
      feedback.className = "feedback good";
      feedback.textContent = "You already solved this one. " + problem.explanation;
    }

    panel.append(number, question, options, feedback);
    problemsEl.appendChild(panel);
  });

  updateProgress();

  // ----- Science step-by-step lesson player -----
  // Math keeps its original scrolling lesson layout.
  if (isScience) {
    initializeScienceStepper();
  }

  
function initializeScienceStepper() {
  const steps = [];

  if (videoBox && !videoBox.hidden) {
    steps.push({
      element: videoBox,
      type: "video",
      title: "Video lesson"
    });
  }

  Array.from(learn.children).forEach(function (element) {
    steps.push({
      element: element,
      type: "learn",
      title: element.querySelector("h3")?.textContent || "Lesson"
    });
  });

    // Practice introduction screen.
  const practiceIntro = document.createElement("section");
  practiceIntro.className = "practice-intro";

  const introTitle = document.createElement("h3");
  introTitle.textContent = "Ready to practice?";

  const introText = document.createElement("p");
  introText.textContent =
    "Test what you've learned with " +
    problemsEl.querySelectorAll(".problem").length +
    " questions. Answer each question correctly to continue.";

  practiceIntro.append(introTitle, introText);
  problemsEl.appendChild(practiceIntro);

  steps.push({
    element: practiceIntro,
    type: "practice-intro",
    title: "Practice"
  });

  // Add the individual questions after the introduction.
  Array.from(problemsEl.querySelectorAll(".problem")).forEach(function (element, index) {
    steps.push({
      element: element,
      type: "problem",
      title: "Practice",
      problemNumber: index + 1
    });
  });

  if (!steps.length) return;

  const lessonBody = document.querySelector(".lesson-body");
  const practiceHeading = document.querySelector(".section-title");
  const progressPanel = document.querySelector(".lesson-progress");

  // Apply the Science-only lesson card.
  lessonBody.classList.add("science-stepper");

  let currentStep = 0;

  const practiceSteps = steps.filter(function (step) {
    return step.type === "problem";
  });

  // Create one navigation row at the bottom.
  const navigation = document.createElement("div");
  navigation.className = "lesson-step-navigation";

  const stepInfo = document.createElement("div");
  stepInfo.className = "lesson-step-information";

  const stepTitle = document.createElement("h3");
  stepTitle.className = "lesson-step-title";

  const stepCount = document.createElement("p");
  stepCount.className = "lesson-step-count";
  stepCount.setAttribute("aria-live", "polite");

  const stepTrack = document.createElement("div");
  stepTrack.className = "lesson-step-track";
  stepTrack.setAttribute("role", "progressbar");
  stepTrack.setAttribute("aria-valuemin", "0");
  stepTrack.setAttribute("aria-valuemax", String(practiceSteps.length));
  stepTrack.hidden = true;

  const stepFill = document.createElement("span");
  stepFill.className = "lesson-step-fill";
  stepTrack.appendChild(stepFill);

  stepInfo.append(stepTitle, stepCount, stepTrack);

  const controls = document.createElement("div");
  controls.className = "lesson-step-controls";

  const previousButton = document.createElement("button");
  previousButton.type = "button";
  previousButton.className = "lesson-step-button";
  previousButton.textContent = "← Back";

  const nextButton = document.createElement("button");
  nextButton.type = "button";
  nextButton.className = "lesson-step-button";
  nextButton.textContent = "Next →";

  controls.append(previousButton, nextButton);
  navigation.append(stepInfo, controls);

  previousButton.addEventListener("click", function () {
    showStep(currentStep - 1);
  });

  nextButton.addEventListener("click", function () {
  const current = steps[currentStep];

  if (current.type === "problem") {
    const correctAnswer = current.element.querySelector(".option.correct");

    if (!correctAnswer) {
      const feedback = current.element.querySelector(".feedback");

      if (feedback) {
        feedback.className = "feedback bad";
        feedback.textContent = "Answer this question correctly before continuing.";
      }

      return;
    }
  }

  showStep(currentStep + 1);
});

  // Only one navigation row, at the bottom of the card.
  lessonBody.appendChild(navigation);

  function updateNavigation() {
    const step = steps[currentStep];

    stepTitle.textContent = step.title;

    const isPractice = step.type === "problem";

    // Progress information appears only during practice.
    stepCount.hidden = !isPractice;
    stepTrack.hidden = !isPractice;

    if (isPractice) {
      const practiceIndex = practiceSteps.indexOf(step);
      const percent =
        ((practiceIndex + 1) / practiceSteps.length) * 100;

      stepCount.textContent =
        "Question " + (practiceIndex + 1) +
        " of " + practiceSteps.length;

      stepFill.style.width = percent + "%";
      stepTrack.setAttribute(
        "aria-valuenow",
        String(practiceIndex + 1)
      );

      progressPanel.hidden = true;
    } else {
      progressPanel.hidden = true;
    }

    previousButton.disabled = currentStep === 0;
    nextButton.disabled = currentStep === steps.length - 1;
        if (step.type === "practice-intro") {
  nextButton.textContent = "Start practice →";
  nextButton.classList.add("is-primary");
} else {
  nextButton.textContent =
    currentStep === steps.length - 1 ? "Finished" : "Next →";
    nextButton.classList.remove("is-primary");
}
  }

  function showStep(index) {
    currentStep = Math.max(
      0,
      Math.min(index, steps.length - 1)
    );

    steps.forEach(function (step, stepIndex) {
      step.element.hidden = stepIndex !== currentStep;
    });
lessonBody.classList.toggle(
  "is-practicing",
  steps[currentStep].type === "problem"
);
    if (practiceHeading) {
      practiceHeading.hidden =
        steps[currentStep].type !== "problem";
    }

    updateNavigation();

    titleEl.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }

  showStep(0);
}

})();
