window.createPlateBoundaryExplorer = function () {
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

  // Pause or resume all CSS animations inside the diagram.
  diagram.getAnimations({ subtree: true }).forEach(function (animation) {
    if (isPlaying) {
      animation.play();
    } else {
      animation.pause();
    }
  });

  // Pause or resume SVG animations.
  const svg = diagram.querySelector("svg");

  if (svg) {
    if (isPlaying) {
      svg.unpauseAnimations();
    } else {
      svg.pauseAnimations();
    }
  }

  diagram.classList.toggle("is-paused", !isPlaying);

  playButton.textContent = isPlaying ? "Ⅱ Pause" : "▶ Play";
  playButton.setAttribute(
    "aria-label",
    isPlaying ? "Pause simulation" : "Play simulation"
  );
});

 speedSelect.addEventListener("change", function () {
  playbackSpeed = Number(speedSelect.value);

  // Update the speed of all CSS animations.
  diagram.getAnimations({ subtree: true }).forEach(function (animation) {
    animation.playbackRate = playbackSpeed;
  });

  // Update the SVG plate movement.
  diagram.querySelectorAll("animateTransform").forEach(function (animation) {
    animation.setAttribute("dur", (2.5 / playbackSpeed) + "s");
    animation.beginElement();
  });

  // Preserve the paused state.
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

         <!-- Newly formed oceanic crust at the spreading ridge -->
<path
  d="M345 190 Q360 158 375 190 Z"
  fill="#d9a77d"
  stroke="#f5d49a"
  stroke-width="3"
/>
          <path class="pb-magma" d="M360 285 <path
  class="pb-magma"
  d="M360 285 C340 255 380 235 360 205"
  fill="none"
  stroke="#ff754f"
  stroke-width="13"
  stroke-linecap="round"
  stroke-dasharray="12 9"
/>
<circle class="pb-magma-particle particle-one"
  cx="360" cy="260" r="7" fill="#ffd08a" opacity="1"/>

<circle class="pb-magma-particle particle-two"
  cx="360" cy="240" r="7" fill="#ffffff" opacity="1"/>

<circle class="pb-magma-particle particle-three"
  cx="360" cy="220" r="7" fill="#ff3333" opacity="1"/>
          <path d="M345 205 L360 188 L375 205" fill="none" stroke="#f16d4c" stroke-width="5" stroke-linecap="round"/>

          <path d="M270 75 L190 75 M190 75 L210 62 M190 75 L210 88" class="pb-arrow"/>
          <path d="M450 75 L530 75 M530 75 L510 62 M530 75 L510 88" class="pb-arrow"/>

          <text x="175" y="48" text-anchor="middle" class="pb-label">PLATE</text>
          <text x="545" y="48" text-anchor="middle" class="pb-label">PLATE</text>
          <text x="360" y="145" text-anchor="middle" class="pb-small-label">NEW CRUST</text>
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
  <svg viewBox="0 0 720 340" role="img" aria-label="Angled block diagram of a transform boundary. Two tectonic plates slide in opposite directions along a fault.">
    <defs>
      <linearGradient id="pb-transform-top-left" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#91abc2"/>
        <stop offset="100%" stop-color="#607e9b"/>
      </linearGradient>
      <linearGradient id="pb-transform-top-right" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#a2b8ca"/>
        <stop offset="100%" stop-color="#718ba5"/>
      </linearGradient>
    </defs>

    <!-- Mantle background -->
    <rect x="0" y="215" width="720" height="125" fill="#c47b58"/>
    <text x="360" y="320" text-anchor="middle" class="pb-label pb-mantle-label">MANTLE</text>

    <!-- Left plate: front and side faces -->
    <g class="pb-plate pb-left">
      <path d="M55 125 L345 125 L390 185 L390 225 L100 225 L55 165 Z"
        fill="#4d6884"/>
      <path d="M55 75 L345 75 L390 135 L100 135 Z"
        fill="url(#pb-transform-top-left)"
        stroke="#b8cbd9" stroke-width="3"/>
      <path d="M55 75 L55 125 L345 125 L345 75"
        fill="#7894ad" opacity="0.55"/>
    </g>

    <!-- Right plate: front and side faces -->
    <g class="pb-plate pb-right">
      <path d="M390 185 L435 125 L665 125 L620 225 L390 225 Z"
        fill="#536f89"/>
      <path d="M390 135 L435 75 L665 75 L620 135 Z"
        fill="url(#pb-transform-top-right)"
        stroke="#c1d0dc" stroke-width="3"/>
    </g>

    <!-- Fault zone -->
    <path d="M345 75 L390 135 L390 225"
      fill="none" stroke="#e6a16e" stroke-width="8"
      stroke-linecap="round" stroke-dasharray="5 8"/>

    <!-- Opposing arrows parallel to the fault -->
<path d="M250 115 L190 75 M190 75 L212 78 M190 75 L198 96"
  class="pb-arrow"/>
<path d="M470 75 L530 115 M530 115 L508 112 M530 115 L522 94"
  class="pb-arrow"/>

    <!-- Earthquake indicator -->
    <g class="pb-quake">
      <circle cx="390" cy="155" r="23"
        fill="none" stroke="#f6d28d" stroke-width="3" opacity="0.8"/>
      <circle cx="390" cy="155" r="39"
        fill="none" stroke="#f6d28d" stroke-width="2" opacity="0.5"/>
    </g>

    <!-- Labels -->
    <text x="195" y="55" text-anchor="middle" class="pb-label">PLATE A</text>
    <text x="535" y="55" text-anchor="middle" class="pb-label">PLATE B</text>

    <rect x="310" y="245" width="160" height="30" rx="15"
      fill="#f4d6b8" stroke="#a75b40" stroke-width="1.5"/>
    <text x="390" y="265" text-anchor="middle"
      fill="#593323" font-size="13" font-weight="800">FAULT ZONE</text>
  </svg>`

    }
  };

  function showBoundary(type) {
    const boundary = boundaryTypes[type];
    if (!boundary) return;

    diagram.dataset.boundary = type;
    diagram.innerHTML = boundary.diagram;
    if (!isPlaying) {
  diagram.classList.add("is-paused");
}
    // Add native SVG movement animations to the plates.
const plateMotion = {
  divergent: {
    left: "0 0; -14 0",
    right: "0 0; 14 0"
  },
  convergent: {
    left: "0 0; 12 0",
    right: "0 0; -12 0"
  },
  transform: {
  left: "0 0; -8 -10",
  right: "0 0; 8 10"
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
  animation.setAttribute("repeatCount", "1");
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
};

