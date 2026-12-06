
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
    learn.appendChild(window.createPlateBoundaryExplorer());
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
