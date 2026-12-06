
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

  const heading = document.createElement("h3");
  heading.textContent = "Interactive Plate Boundary Explorer";

  const description = document.createElement("p");
  description.textContent =
    "Select a boundary type to see how tectonic plates interact.";

  const controls = document.createElement("div");
  controls.className = "plate-boundary-controls";

  const diagram = document.createElement("div");
  diagram.className = "plate-boundary-diagram";

  const explanation = document.createElement("p");
  explanation.className = "plate-boundary-explanation";

  const boundaryTypes = {
    divergent: {
      label: "Divergent",
      explanation:
        "The plates move apart. Hot material rises from below, cools, and can form new crust.",
      drawing: `
        <svg viewBox="0 0 720 310" role="img" aria-label="Cross section of a divergent plate boundary">
          <rect x="0" y="190" width="720" height="120" fill="#d58b55"/>
          <path d="M0 105 L320 105 L350 165 L350 190 L0 190 Z" fill="#647d9b"/>
          <path d="M720 105 L400 105 L370 165 L370 190 L720 190 Z" fill="#647d9b"/>
          <path d="M350 265 L350 185 L370 185 L370 265" fill="none" stroke="#e85d45" stroke-width="9" stroke-linecap="round"/>
          <path d="M350 185 L340 205 M350 185 L360 205" stroke="#e85d45" stroke-width="5" fill="none"/>
          <path d="M290 135 L190 135 M190 135 L210 122 M190 135 L210 148" stroke="#f4d28b" stroke-width="7" fill="none"/>
          <path d="M430 135 L530 135 M530 135 L510 122 M530 135 L510 148" stroke="#f4d28b" stroke-width="7" fill="none"/>
          <text x="180" y="85" text-anchor="middle" fill="currentColor" font-size="19">Plate</text>
          <text x="540" y="85" text-anchor="middle" fill="currentColor" font-size="19">Plate</text>
          <text x="360" y="290" text-anchor="middle" fill="#392a25" font-size="17">Rising hot material</text>
          <text x="360" y="165" text-anchor="middle" fill="currentColor" font-size="15">New crust</text>
        </svg>`
    },

    convergent: {
      label: "Convergent",
      explanation:
        "The plates move toward each other. One plate may sink beneath another through subduction, producing trenches, earthquakes, and volcanoes.",
      drawing: `
        <svg viewBox="0 0 720 310" role="img" aria-label="Cross section of a convergent plate boundary with subduction">
          <rect x="0" y="190" width="720" height="120" fill="#d58b55"/>
          <path d="M0 105 L370 105 L350 155 L300 185 L250 205 L0 205 Z" fill="#647d9b"/>
          <path d="M720 105 L390 105 L410 160 L440 190 L720 190 Z" fill="#8298ad"/>
          <path d="M370 105 L390 105 L410 160 L440 190 L420 205 L390 165 Z" fill="#526b87"/>
          <path d="M320 135 L395 135 M395 135 L375 122 M395 135 L375 148" stroke="#f4d28b" stroke-width="7" fill="none"/>
          <path d="M460 135 L385 135 M385 135 L405 122 M385 135 L405 148" stroke="#f4d28b" stroke-width="7" fill="none"/>
          <path d="M515 105 L535 65 L555 105 Z" fill="#9c6553"/>
          <path d="M535 65 L535 48" stroke="#e85d45" stroke-width="5"/>
          <text x="180" y="85" text-anchor="middle" fill="currentColor" font-size="19">Oceanic plate</text>
          <text x="575" y="85" text-anchor="middle" fill="currentColor" font-size="19">Continental plate</text>
          <text x="340" y="240" text-anchor="middle" fill="currentColor" font-size="17">Subduction</text>
          <path d="M350 220 L390 185" stroke="currentColor" stroke-width="2" fill="none"/>
          <text x="535" y="35" text-anchor="middle" fill="currentColor" font-size="15">Volcano</text>
        </svg>`
    },

    transform: {
      label: "Transform",
      explanation:
        "The plates slide horizontally past one another. Friction can cause them to become stuck, allowing stress to build until an earthquake occurs.",
      drawing: `
        <svg viewBox="0 0 720 310" role="img" aria-label="Cross section of a transform plate boundary">
          <rect x="0" y="190" width="720" height="120" fill="#d58b55"/>
          <path d="M0 105 L350 105 L350 190 L0 190 Z" fill="#647d9b"/>
          <path d="M370 105 L720 105 L720 190 L370 190 Z" fill="#8298ad"/>
          <path d="M360 95 L360 205" stroke="#e85d45" stroke-width="5" stroke-dasharray="8 7"/>
          <path d="M180 145 L300 145 M300 145 L280 132 M300 145 L280 158" stroke="#f4d28b" stroke-width="7" fill="none"/>
          <path d="M540 145 L420 145 M420 145 L440 132 M420 145 L440 158" stroke="#f4d28b" stroke-width="7" fill="none"/>
          <text x="175" y="85" text-anchor="middle" fill="currentColor" font-size="19">Plate</text>
          <text x="545" y="85" text-anchor="middle" fill="currentColor" font-size="19">Plate</text>
          <text x="360" y="240" text-anchor="middle" fill="currentColor" font-size="17">Fault line</text>
          <path d="M360 220 L360 205" stroke="currentColor" stroke-width="2"/>
        </svg>`
    }
  };

  function showBoundary(type) {
    const boundary = boundaryTypes[type];

    diagram.innerHTML = boundary.drawing;
    explanation.textContent = boundary.explanation;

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
    heading,
    description,
    controls,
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

  if (
    key === "6th-science/plate-tectonics-and-earth-structure" &&
    block.heading === "Divergent and Convergent Boundaries"
  ) {
    learn.appendChild(createPlateBoundaryExplorer());
  }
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
