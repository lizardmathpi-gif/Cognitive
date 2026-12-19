// Course data for the whole site. Course names must match the headings on math.html exactly.
(function () {
  function slug(text) {
    return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  const raw = [
    { id: "6th-grade", name: "6th Grade Math",
      blurb: "Ratios, fractions, and the start of algebra.",
      topics: ["Ratios and Rates", "Dividing Fractions and Decimals", "Expressions and One-Step Equations"] },
    { id: "7th-grade", name: "7th Grade Math",
      blurb: "Proportions, integers, and multi-step equations.",
      topics: ["Proportional Relationships and Percents", "Operations with Integers and Rational Numbers", "Two-Step Equations and Inequalities"] },
    { id: "8th-grade", name: "8th Grade Math",
      blurb: "Linear relationships, functions, and geometry basics.",
      topics: ["Linear Equations and Slope", "Functions", "Pythagorean Theorem"] },
    { id: "math-1", name: "Math 1",
      blurb: "Linear and exponential models and systems of equations.",
      topics: ["Linear Equations and Inequalities", "Systems of Linear Equations", "Exponential Growth and Decay"] },
    { id: "math-2", name: "Math 2",
      blurb: "Quadratics, congruence, and right triangles.",
      topics: ["Quadratic Functions", "Congruence and Similarity", "Right Triangle Trigonometry"] },
    { id: "math-3", name: "Math 3",
      blurb: "Polynomials, exponentials, logarithms, and statistics.",
      topics: ["Polynomial and Rational Functions", "Exponential and Logarithmic Functions", "Statistics and Probability"] },
    { id: "precalculus", name: "Precalculus",
      blurb: "Trigonometry, conic sections, and the road to calculus.",
      topics: ["Trigonometry and the Unit Circle", "Conic Sections", "Sequences, Series, and Limits"] },
    { id: "hs-calculus", name: "High School Calculus",
      blurb: "Limits, derivatives, and integrals.",
      topics: ["Limits", "Derivatives", "Integrals"] },
    { id: "psat", name: "PSAT",
      blurb: "Core math skills for the PSAT.",
      topics: ["Linear Equations and Inequalities", "Ratios, Rates, and Percents", "Basic Geometry and Trigonometry"] },
    { id: "sat", name: "SAT",
      blurb: "Core math skills for the SAT.",
      topics: ["Systems of Linear Equations", "Quadratics and Nonlinear Functions", "Data Analysis and Statistics"] },
    { id: "pact", name: "PACT",
      blurb: "Core math skills for the PACT.",
      topics: ["Pre-Algebra and Number Sense", "Elementary Algebra", "Geometry and Measurement"] },
    { id: "act", name: "ACT",
      blurb: "Core math skills for the ACT.",
      topics: ["Pre-Algebra and Elementary Algebra", "Intermediate Algebra and Coordinate Geometry", "Plane Geometry and Trigonometry"] }
  ];

  window.COURSES = raw.map(function (course) {
    return Object.assign({}, course, {
      topics: course.topics.map(function (name) {
        return { id: slug(name), name: name };
      })
    });
  });
})();

// Science courses. They're added to the same list as the math courses.
(function () {
  function slug(text) {
    return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  const science = [
    
{
  id: "6th-science",
  name: "6th Grade Science",
  blurb: "Explore matter, energy, life, Earth's systems, and the universe.",
  subject: "science",
  units: [
    {
      id: "matter-and-its-interactions",
      name: "Unit 1: MATTER AND ITS INTERACTIONS",
      courses: [
        { id: "atoms-and-elements", name: "PS.6.1.1 Atoms and Elements" },
        { id: "particle-motion-and-states-of-matter", name: "PS.6.1.2 Particle Motion and States of Matter" },
        { id: "physical-properties-of-matter", name: "PS.6.1.3 Physical Properties of Matter" }
      ]
    },
    {
      id: "energy",
      name: "Unit 2: ENERGY",
      courses: [
        { id: "heat-transfer", name: "PS.6.2.1 Heat Transfer" },
        { id: "thermal-expansion-and-contraction", name: "PS.6.2.2 Thermal Expansion and Contraction" },
        { id: "insulation", name: "PS.6.2.3 Insulation" },
        { id: "conductors-and-insulators", name: "PS.6.2.4 Conductors and Insulators" },
        { id: "electrical-circuits", name: "PS.6.2.5 Electrical Circuits" }
      ]
    },
    {
      id: "waves-and-information-transfer",
      name: "Unit 3: WAVES AND THEIR APPLICATIONS IN TECHNOLOGIES FOR INFORMATION TRANSFER",
      courses: [
        { id: "wave-properties", name: "PS.6.3.1 Wave Properties" },
        { id: "electromagnetic-spectrum-and-sight", name: "PS.6.3.2 Electromagnetic Spectrum and Sight" },
        { id: "sound-and-hearing", name: "PS.6.3.3 Sound and Hearing" },
        { id: "wave-interactions", name: "PS.6.3.4 Wave Interactions" }
      ]
    },
    {
      id: "molecules-to-organisms",
      name: "Unit 4: FROM MOLECULES TO ORGANISMS – STRUCTURES AND PROCESSES",
      courses: [
        { id: "plant-processes", name: "LS.6.1.1 Plant Processes" },
        { id: "vascular-and-nonvascular-plants", name: "LS.6.1.2 Vascular and Nonvascular Plants" },
        { id: "plant-adaptations-and-reproduction", name: "LS.6.1.3 Plant Adaptations and Reproduction" }
      ]
    },
    {
      id: "ecosystems",
      name: "Unit 5: ECOSYSTEMS – INTERACTIONS, ENERGY, AND DYNAMICS",
      courses: [
        { id: "energy-flow-in-ecosystems", name: "LS.6.2.1 Energy Flow in Ecosystems" },
        { id: "biotic-and-abiotic-factors", name: "LS.6.2.2 Biotic and Abiotic Factors" }
      ]
    },
    {
      id: "earths-place-in-the-universe",
      name: "Unit 6: EARTH’S PLACE IN THE UNIVERSE",
      courses: [
        { id: "sun-earth-moon-system", name: "ESS.6.1.1 Sun-Earth-Moon System" },
        { id: "comparing-the-planets", name: "ESS.6.1.2 Comparing the Planets" },
        { id: "gravity-and-the-solar-system", name: "ESS.6.1.3 Gravity and the Solar System" },
        { id: "scale-of-the-universe", name: "ESS.6.1.4 Scale of the Universe" }
      ]
    },
    {
      id: "earths-systems",
      name: "Unit 7: EARTH’S SYSTEMS",
      courses: [
        { id: "earths-layers", name: "ESS.6.2.1 Earth’s Layers" },
        { id: "plate-tectonics", name: "ESS.6.2.2 Plate Tectonics" },
        { id: "rock-cycle-and-soil-formation", name: "ESS.6.2.3 Rock Cycle and Soil Formation" }
      ]
    },
    {
      id: "earth-and-human-activity",
      name: "Unit 8: EARTH AND HUMAN ACTIVITY",
      courses: [
        { id: "soil-conservation-and-environmental-health", name: "ESS.6.3.1 Soil Conservation and Environmental Health" },
        { id: "sustainable-and-unsustainable-land-use", name: "ESS.6.3.2 Sustainable and Unsustainable Land Use" }
      ]
    }
  ]
  },
  {
    id: "7th-science",
    name: "7th Grade Science",
    blurb: "Ecosystems, atoms, and how traits are passed down.",
    topics: ["Ecosystems and Food Webs", "Atoms, Elements, and the Periodic Table", "Heredity and Genetics"]
  },
  {
    id: "8th-science",
    name: "8th Grade Science",
    blurb: "Forces, waves, and the Earth-Sun-Moon system.",
    topics: ["Forces and Motion", "Waves, Light, and Sound", "Earth, Sun, and Moon Systems"]
  },
  {
    id: "biology",
    name: "Biology",
    blurb: "Cells, DNA, and the evolution of life.",
    topics: ["Cells and Cellular Energy", "DNA, Genes, and Protein Synthesis", "Evolution and Natural Selection"]
  },
  {
    id: "chemistry",
    name: "Chemistry",
    blurb: "Atoms, bonds, reactions, and the mole.",
    topics: ["Atomic Structure and Periodic Trends", "Chemical Bonds and Reactions", "Moles and Stoichiometry"]
  },
  {
    id: "physics",
    name: "Physics",
    blurb: "Motion, forces, energy, and circuits.",
    topics: ["Describing Motion", "Forces, Work, and Energy", "Electricity and Circuits"]
  },
  {
    id: "earth-science",
    name: "Earth and Environmental Science",
    blurb: "Earth's cycles, climate, and human impact.",
    topics: ["The Water and Carbon Cycles", "Climate and Climate Change", "Natural Resources and Human Impact"]
  }
  ];
    science.forEach(function (course) {
    window.COURSES.push(Object.assign({}, course, {
      subject: "science",
      topics: (course.topics || []).map(function (name) {
        return { id: slug(name), name: name };
      })
    }));
  });
})();
