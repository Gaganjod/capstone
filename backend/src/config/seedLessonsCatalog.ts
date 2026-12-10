export interface SeedQuestionItem {
  questionText: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  simplifiedExplanation: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  concept: string;
}

export interface SeedVocabularyItem {
  term: string;
  simpleDefinition: string;
  example: string;
}

export interface SeedLessonItem {
  slug: string;
  courseSlug: string;
  title: string;
  summary: string;
  content: string;
  simplifiedContent: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  order: number;
  estimatedReadabilityScore: number;
  vocabularyGlossary: SeedVocabularyItem[];
  questions: SeedQuestionItem[];
}

export const SEED_COURSES = [
  {
    slug: 'reading-vocabulary-essentials',
    title: 'Reading & Vocabulary Essentials',
    description:
      'Interactive multimodal chapters designed for neurodiverse and dyslexic readers to boost decoding, fluency, and contextual vocabulary.',
    category: 'Language Arts',
    icon: 'BookOpen',
  },
  {
    slug: 'scientific-concepts-systems',
    title: 'Scientific Concepts & Systems',
    description:
      'Visual and auditory science chapters breaking natural ecosystems, marine biology, and geology into clear concepts.',
    category: 'Science & Nature',
    icon: 'Microscope',
  },
  {
    slug: 'space-history-discovery',
    title: 'Space, Astronomy & Inventions',
    description:
      'Curated multimodal stories exploring astronomy, constellations, and pivotal historical inventions.',
    category: 'Astronomy & History',
    icon: 'Sparkles',
  },
];

export const SEED_LESSONS: SeedLessonItem[] = [
  {
    slug: 'lesson-1',
    courseSlug: 'reading-vocabulary-essentials',
    title: 'Chapter 1: The Whispering Forest Journey',
    summary: 'Follow Leo as he travels through the enchanted woods, discovering quiet details in nature.',
    content:
      'The little boy walked quietly to the market through the dense green forest. High above, colorful birds sang soft melodies. Leo stopped near an ancient oak tree and noticed a small silver key nestled in the moss. He leaned closer and listened. The wind seemed to hum a mysterious tune through the emerald leaves, pointing the way toward a hidden clearing.',
    simplifiedContent:
      'Leo walked to the market through the green woods. Birds sang above him. He stopped at a big oak tree and found a silver key in the soft moss. The wind blew softly through the leaves.',
    difficulty: 'EASY',
    order: 1,
    estimatedReadabilityScore: 0.72,
    vocabularyGlossary: [
      {
        term: 'ancient',
        simpleDefinition: 'Very old, existing for many hundreds of years.',
        example: 'The ancient oak tree had thick, mossy roots.',
      },
      {
        term: 'nestled',
        simpleDefinition: 'Sitting safely and snugly inside something soft.',
        example: 'The silver key was nestled in green moss.',
      },
      {
        term: 'melodies',
        simpleDefinition: 'Pleasant musical tunes or songs.',
        example: 'Birds sang soft melodies in the trees.',
      },
    ],
    questions: [
      {
        questionText: 'Where was Leo walking when he found the silver key?',
        options: [
          "To his friend's house",
          'To the market through the forest',
          'To the school library',
          'To the riverbank',
        ],
        correctAnswer: 1,
        explanation:
          'The passage mentions Leo was walking quietly to the market through the dense green forest when he stopped near the oak tree.',
        simplifiedExplanation: 'Leo was walking to the market through the forest when he found the key.',
        difficulty: 'EASY',
        concept: 'Detail Retrieval',
      },
      {
        questionText: 'What did Leo find near the ancient oak tree?',
        options: [
          'A wooden box',
          'A silver key in the moss',
          'A blue bird feather',
          'A golden coin',
        ],
        correctAnswer: 1,
        explanation: 'Near the ancient oak tree, Leo noticed a small silver key nestled in the moss.',
        simplifiedExplanation: 'Leo saw a small silver key sitting in the moss.',
        difficulty: 'EASY',
        concept: 'Vocabulary Decoding',
      },
      {
        questionText: 'What does the word "nestled" mean in the phrase "nestled in the moss"?',
        options: [
          'Thrown far away into the bushes',
          'Resting snugly and protected in the moss',
          'Broken into sharp pieces',
          'Buried deep under heavy stones',
        ],
        correctAnswer: 1,
        explanation: '"Nestled" means settled comfortably and snugly inside something soft.',
        simplifiedExplanation: '"Nestled" means tucked comfortably like an egg in a nest.',
        difficulty: 'MEDIUM',
        concept: 'Contextual Vocabulary',
      },
      {
        questionText: 'What theme is suggested by Leo walking "quietly" through the woods?',
        options: [
          'Paying quiet attention helps people notice small wonders around them',
          'Running fast is always the best way to travel',
          'Forests are too noisy to hear anything',
          'Leo was trying to hide from market vendors',
        ],
        correctAnswer: 0,
        explanation:
          'Because Leo moved calmly and attentively, he noticed the tiny key hidden in the moss and heard the wind.',
        simplifiedExplanation: 'Being quiet and observant helped Leo discover the hidden key.',
        difficulty: 'HARD',
        concept: 'Thematic Inference',
      },
      {
        questionText: 'What did the wind seem to do as it moved through the emerald leaves?',
        options: [
          'It knocked down the oak tree',
          'It seemed to hum a mysterious tune pointing toward a hidden clearing',
          'It froze the forest moss solid',
          'It chased away every colorful bird',
        ],
        correctAnswer: 1,
        explanation:
          'The story describes the wind humming a mysterious tune through the emerald leaves and pointing toward a hidden clearing.',
        simplifiedExplanation: 'The wind hummed a quiet tune pointing toward a hidden clearing.',
        difficulty: 'EASY',
        concept: 'Sensory Detail',
      },
      {
        questionText: 'What did Leo do right after noticing the silver key in the moss?',
        options: [
          'He ran straight back to the market',
          'He leaned closer and listened carefully',
          'He climbed to the top of the oak tree',
          'He buried the key deeper under leaves',
        ],
        correctAnswer: 1,
        explanation:
          'After spotting the silver key nestled in the moss, Leo leaned closer and listened.',
        simplifiedExplanation: 'Leo leaned down closer and listened.',
        difficulty: 'MEDIUM',
        concept: 'Sequence of Events',
      },
    ],
  },
  {
    slug: 'lesson-2',
    courseSlug: 'scientific-concepts-systems',
    title: 'Chapter 2: Ecosystems and Food Webs',
    summary: 'Understand how plants, consumers, and sunlight keep natural ecosystems balanced.',
    content:
      'An ecosystem consists of interacting organisms and their physical environment. Primary producers, such as green plants, convert sunlight into chemical energy through photosynthesis. Primary consumers then eat these plants to survive. Herbivores pass part of this energy up the food web to predators, maintaining equilibrium across trophic levels.',
    simplifiedContent:
      'An ecosystem is a group of living things that work together with their environment. Plants use sunlight to make food. Plant-eating animals eat plants to get energy and keep nature balanced.',
    difficulty: 'MEDIUM',
    order: 2,
    estimatedReadabilityScore: -0.18,
    vocabularyGlossary: [
      {
        term: 'ecosystem',
        simpleDefinition: 'A community of plants, animals, and non-living things sharing an area.',
        example: 'A forest pond is a busy ecosystem.',
      },
      {
        term: 'photosynthesis',
        simpleDefinition: 'How green plants use sunlight, water, and air to make food.',
        example: 'Leaves capture morning sunlight for photosynthesis.',
      },
    ],
    questions: [
      {
        questionText: 'How do primary producers (plants) make food in an ecosystem?',
        options: [
          'By drinking lake water only',
          'By converting sunlight into chemical energy via photosynthesis',
          'By eating soil insects',
          'By storing rock minerals at night',
        ],
        correctAnswer: 1,
        explanation:
          'Plants capture radiant energy from sunlight and convert it into sugars through photosynthesis.',
        simplifiedExplanation: 'Plants use sunlight to make their food through photosynthesis.',
        difficulty: 'EASY',
        concept: 'Scientific Process',
      },
      {
        questionText: 'What do primary consumers eat to survive?',
        options: [
          'Rocks and gravel',
          'Plants (primary producers)',
          'Apex predators like eagles',
          'Rain clouds',
        ],
        correctAnswer: 1,
        explanation: 'Primary consumers are herbivores that obtain energy directly by eating plants.',
        simplifiedExplanation: 'Primary consumers are animals that eat plants.',
        difficulty: 'EASY',
        concept: 'Food Chain Basics',
      },
      {
        questionText: 'Why is less biomass present at higher trophic levels in a food web?',
        options: [
          'Predators refuse to eat during summer',
          'Most energy is spent on body heat and movement rather than passed upward',
          'Plants take energy back from hawks',
          'Sunlight only reaches mountains',
        ],
        correctAnswer: 1,
        explanation:
          'Each organism uses most consumed energy for metabolism and heat, leaving roughly 10% for the next level.',
        simplifiedExplanation: 'Animals use up most energy just moving and staying warm.',
        difficulty: 'HARD',
        concept: 'Energy Flow',
      },
      {
        questionText: 'What are the two main parts that make up an ecosystem?',
        options: [
          'Only tall trees and rain clouds',
          'Interacting living organisms and their physical environment',
          'Only deep oceans and coral reefs',
          'Rocks and empty desert sand',
        ],
        correctAnswer: 1,
        explanation:
          'An ecosystem consists of living organisms interacting together with their surrounding physical environment.',
        simplifiedExplanation: 'An ecosystem includes living things and the environment around them.',
        difficulty: 'EASY',
        concept: 'Definition Comprehension',
      },
      {
        questionText: 'How do herbivores help keep the food web balanced?',
        options: [
          'By blocking sunlight from reaching plants',
          'By passing part of plant energy upward to predators across trophic levels',
          'By turning water directly into sugar',
          'By stopping all predators from hunting',
        ],
        correctAnswer: 1,
        explanation:
          'Herbivores transfer energy gained from plants upward to predators, helping maintain equilibrium across trophic levels.',
        simplifiedExplanation: 'Plant-eating animals pass energy from plants up to predators.',
        difficulty: 'MEDIUM',
        concept: 'Ecosystem Balance',
      },
    ],
  },
  {
    slug: 'lesson-3',
    courseSlug: 'scientific-concepts-systems',
    title: 'Chapter 3: The Deep-Sea Coral Odyssey',
    summary: 'Dive into the ocean twilight zone to explore bioluminescent creatures and coral reefs.',
    content:
      'Far beneath the sunlit ocean waves lies the twilight zone, a realm where daylight fades to velvet blue. Here, marine creatures create their own light through bioluminescence. Glowing jellyfish pulse like living lanterns, guiding sea turtles toward the shelter of the coral reef. Corals are colonies of tiny animals called polyps that build vast limestone habitats supporting millions of species.',
    simplifiedContent:
      'Deep under the ocean waves, sunlight disappears. Many deep-sea animals glow in the dark to communicate or hunt. Corals are tiny ocean animals called polyps that build huge underwater homes for fish.',
    difficulty: 'MEDIUM',
    order: 3,
    estimatedReadabilityScore: -0.05,
    vocabularyGlossary: [
      {
        term: 'bioluminescence',
        simpleDefinition: 'Light made naturally inside a living animal’s body.',
        example: 'Deep-sea jellyfish glow with blue bioluminescence.',
      },
      {
        term: 'polyps',
        simpleDefinition: 'Tiny sea animals that live together to build coral reefs.',
        example: 'Thousands of polyps form a single coral branch.',
      },
    ],
    questions: [
      {
        questionText: 'What ability allows twilight-zone marine creatures to make their own light?',
        options: ['Ocean lightning', 'Bioluminescence', 'Mirror scales', 'Sunlight trapping'],
        correctAnswer: 1,
        explanation: 'Bioluminescence is the biochemical creation of light by living ocean organisms.',
        simplifiedExplanation: 'Bioluminescence is when living creatures create their own light.',
        difficulty: 'EASY',
        concept: 'Marine Adaptations',
      },
      {
        questionText: 'What are coral structures actually made of?',
        options: [
          'Painted volcano rocks',
          'Colonies of tiny living animals called polyps',
          'Frozen sea salt',
          'Hardened kelp stems',
        ],
        correctAnswer: 1,
        explanation: 'Corals are living colonies of tiny invertebrates called polyps.',
        simplifiedExplanation: 'Corals are colonies of tiny living animals called polyps.',
        difficulty: 'MEDIUM',
        concept: 'Biological Structure',
      },
      {
        questionText: 'Why are coral reefs frequently compared to underwater cities?',
        options: [
          'They have traffic signs',
          'They offer complex shelter, nurseries, and food webs for millions of species',
          'They are built out of cement blocks',
          'Only whales live inside them',
        ],
        correctAnswer: 1,
        explanation: 'Like bustling cities, reefs organize dense food, shelter, and habitats.',
        simplifiedExplanation: 'Reefs hold shelter and food for huge numbers of sea creatures.',
        difficulty: 'MEDIUM',
        concept: 'Metaphorical Reasoning',
      },
      {
        questionText: 'What happens to daylight inside the ocean twilight zone?',
        options: [
          'It grows brighter than midday on land',
          'It fades away into a deep velvet blue realm',
          'It turns into warm lava light',
          'It bounces directly back into space',
        ],
        correctAnswer: 1,
        explanation:
          'Far beneath sunlit ocean waves in the twilight zone, daylight gradually fades into velvet blue darkness.',
        simplifiedExplanation: 'Sunlight fades away into dark blue underwater.',
        difficulty: 'EASY',
        concept: 'Setting & Environment',
      },
      {
        questionText: 'How are glowing jellyfish described in the deep ocean passage?',
        options: [
          'Like fast submarines',
          'Like living lanterns pulsing to guide sea turtles toward reef shelter',
          'Like frozen icebergs',
          'Like silent volcanic rocks',
        ],
        correctAnswer: 1,
        explanation:
          'The passage compares glowing jellyfish to living lanterns whose light guides sea turtles toward coral reefs.',
        simplifiedExplanation: 'Glowing jellyfish pulse like living lanterns near the coral reef.',
        difficulty: 'MEDIUM',
        concept: 'Figurative Imagery',
      },
    ],
  },
  {
    slug: 'lesson-4',
    courseSlug: 'space-history-discovery',
    title: 'Chapter 4: The Mystery of the Starlit Observatory',
    summary: 'Join astronomer Maya atop Mount Silver as she spots an uncharted blue constellation.',
    content:
      'At the summit of Mount Silver, the observatory dome slowly opened toward the midnight sky. Maya peered through the brass telescope, adjusting its focusing wheel. Suddenly, a shimmering cluster of blue stars caught her eye. It formed a pattern like a soaring falcon. Across the vast cosmos, starlight travels for thousands of years before finally reaching our eyes on Earth.',
    simplifiedContent:
      'Maya looked through a giant telescope on top of a mountain. She saw a bright group of blue stars shaped like a flying bird. Starlight travels across space for thousands of years before we see it.',
    difficulty: 'MEDIUM',
    order: 4,
    estimatedReadabilityScore: 0.14,
    vocabularyGlossary: [
      {
        term: 'observatory',
        simpleDefinition: 'A dome building holding big telescopes to study stars and planets.',
        example: 'Astronomers worked inside the mountain observatory all night.',
      },
      {
        term: 'constellation',
        simpleDefinition: 'A group of stars in the night sky that forms a recognizable shape.',
        example: 'Maya traced a falcon constellation in the dark sky.',
      },
    ],
    questions: [
      {
        questionText: 'What shape did Maya notice in the uncharted cluster of blue stars?',
        options: ['A coiled dragon', 'A soaring falcon', 'A silver key', 'A ring of fire'],
        correctAnswer: 1,
        explanation: 'The text states the blue star cluster looked like a soaring falcon.',
        simplifiedExplanation: 'The stars looked like a soaring falcon.',
        difficulty: 'EASY',
        concept: 'Literal Recall',
      },
      {
        questionText: 'Why does looking at distant starlight show us how stars looked in the past?',
        options: [
          'Telescopes contain old photographs',
          'Light travels at a finite speed across enormous distances and takes thousands of years to arrive',
          'Stars only turn on once every century',
          'Moonlight slows stars down',
        ],
        correctAnswer: 1,
        explanation:
          'Even at the speed of light, photons from distant stars travel across light-years before hitting our telescopes.',
        simplifiedExplanation: 'Space is so big that starlight takes thousands of years to reach Earth.',
        difficulty: 'HARD',
        concept: 'Astrophysical Reasoning',
      },
      {
        questionText: 'Where was Maya’s observatory located?',
        options: [
          'Deep under the ocean floor',
          'At the summit of Mount Silver',
          'Inside an underground subway station',
          'In the middle of a crowded harbor',
        ],
        correctAnswer: 1,
        explanation:
          'The passage begins at the summit of Mount Silver where the observatory dome opened toward the midnight sky.',
        simplifiedExplanation: 'The observatory sat on top of Mount Silver.',
        difficulty: 'EASY',
        concept: 'Detail Retrieval',
      },
      {
        questionText: 'Which tool did Maya adjust to spot the shimmering blue stars?',
        options: [
          'A pocket compass',
          'A brass telescope with a focusing wheel',
          'A pair of swimming goggles',
          'A sundial on the roof',
        ],
        correctAnswer: 1,
        explanation:
          'Maya peered through a brass telescope and adjusted its focusing wheel to see the blue star cluster clearly.',
        simplifiedExplanation: 'She used a brass telescope and turned its focusing wheel.',
        difficulty: 'EASY',
        concept: 'Scientific Instruments',
      },
      {
        questionText: 'What does the word "observatory" mean in this chapter?',
        options: [
          'A factory that builds bicycles',
          'A dome building holding large telescopes for studying stars and planets',
          'A cave where miners dig for silver',
          'A sailboat used for ocean races',
        ],
        correctAnswer: 1,
        explanation:
          'An observatory is a building topped with an opening dome designed to house telescopes for viewing the night sky.',
        simplifiedExplanation: 'An observatory is a domed building with telescopes to watch the sky.',
        difficulty: 'MEDIUM',
        concept: 'Contextual Vocabulary',
      },
    ],
  },
  {
    slug: 'lesson-5',
    courseSlug: 'space-history-discovery',
    title: "Chapter 5: The Clockmaker's Mechanical Secret",
    summary: 'Explore gears, pendulums, and how precision timekeeping transformed ocean navigation.',
    content:
      'Inside his quiet Prague workshop, master clockmaker Anton calibrated an intricate tower timepiece. Golden brass cogs with finely machined teeth interlocked in steady rhythm. Each swing of the suspended pendulum converted gravitational potential energy into uniform seconds. By partitioning time mathematically, reliable marine chronometers enabled sailors to compute longitude and cross open oceans safely.',
    simplifiedContent:
      'In a quiet workshop, Anton built a large clock with shiny brass gears. A swinging pendulum moved the gears smoothly. Accurate clocks helped ships measure where they were at sea.',
    difficulty: 'HARD',
    order: 5,
    estimatedReadabilityScore: -0.62,
    vocabularyGlossary: [
      {
        term: 'pendulum',
        simpleDefinition: 'A hanging weight that swings steadily back and forth to keep time.',
        example: 'Every swing of the pendulum moved the clock hand one second.',
      },
      {
        term: 'longitude',
        simpleDefinition: 'East-west position measurement on Earth.',
        example: 'Sailors used accurate clocks to calculate longitude on the ocean.',
      },
    ],
    questions: [
      {
        questionText: 'What physical form of energy drives a swinging clock pendulum?',
        options: [
          'Chemical battery energy',
          'Gravitational potential energy',
          'Solar wind energy',
          'Nuclear fusion',
        ],
        correctAnswer: 1,
        explanation: 'Gravity pulls the raised pendulum downward, converting potential energy into regular motion.',
        simplifiedExplanation: 'Gravity pulls the weighted pendulum back and forth steadily.',
        difficulty: 'HARD',
        concept: 'Energy Transformation',
      },
      {
        questionText: 'What metal formed the interlocking gears inside Anton’s clock?',
        options: ['Soft tin', 'Golden brass', 'Cast rubber', 'White chalk'],
        correctAnswer: 1,
        explanation: 'The passage specifies golden brass cogs with finely machined teeth.',
        simplifiedExplanation: 'Anton used golden brass gears.',
        difficulty: 'EASY',
        concept: 'Detail Recognition',
      },
      {
        questionText: 'In which city was Anton’s quiet clockmaking workshop located?',
        options: ['London', 'Prague', 'Venice', 'Kyoto'],
        correctAnswer: 1,
        explanation:
          'The opening sentence places Anton inside his quiet workshop in Prague.',
        simplifiedExplanation: 'Anton worked in a workshop in Prague.',
        difficulty: 'EASY',
        concept: 'Setting Retrieval',
      },
      {
        questionText: 'How did reliable marine chronometers help sailors cross open oceans safely?',
        options: [
          'They pushed ships forward without wind',
          'They kept accurate time so sailors could calculate east-west longitude at sea',
          'They melted sea ice ahead of the ship',
          'They warned sailors about coral reefs by glowing blue',
        ],
        correctAnswer: 1,
        explanation:
          'By keeping accurate time on rolling ships, marine chronometers let sailors calculate their east-west longitude position.',
        simplifiedExplanation: 'Accurate sea clocks helped sailors measure where they were on the ocean.',
        difficulty: 'MEDIUM',
        concept: 'Historical Application',
      },
      {
        questionText: 'What does a pendulum do inside Anton’s tower clock?',
        options: [
          'It heats up the brass workshop',
          'It swings back and forth steadily to turn each cycle into uniform seconds',
          'It paints numbers on the clock dial',
          'It stores electrical charge for ship radios',
        ],
        correctAnswer: 1,
        explanation:
          'Each regular swing of the suspended pendulum measures steady intervals and turns gears at uniform seconds.',
        simplifiedExplanation: 'A pendulum swings steadily back and forth to keep exact seconds.',
        difficulty: 'MEDIUM',
        concept: 'Mechanical Function',
      },
    ],
  },
  {
    slug: 'lesson-6',
    courseSlug: 'scientific-concepts-systems',
    title: "Chapter 6: Earth's Restless Volcanoes & Shifting Plates",
    summary: 'Uncover how tectonic plates, magma chambers, and nutrient-rich volcanic soil shape our planet.',
    content:
      'The solid ground beneath our feet feels motionless, yet Earth’s outer crust is divided into colossal moving slabs called tectonic plates. Driven by heat currents inside the hot mantle, these plates slowly collide or pull apart. Along boundary cracks, molten magma rises to erupt as volcanoes. Afterward, volcanic ash deposits phosphorus and potassium minerals that turn surrounding valleys into extraordinarily fertile farmland.',
    simplifiedContent:
      'Earth’s surface is made of giant moving rock pieces called tectonic plates. Hot melted rock called magma rises through cracks to make volcanoes. Volcanic ash helps plants grow by making the soil rich.',
    difficulty: 'MEDIUM',
    order: 6,
    estimatedReadabilityScore: -0.29,
    vocabularyGlossary: [
      {
        term: 'tectonic plates',
        simpleDefinition: 'Huge puzzle-like slabs forming Earth’s outer crust that move very slowly.',
        example: 'Volcanoes often appear along the edges of tectonic plates.',
      },
      {
        term: 'magma',
        simpleDefinition: 'Hot, melted liquid rock stored underneath Earth’s surface.',
        example: 'Rising magma pushes upward through cracks in the crust.',
      },
    ],
    questions: [
      {
        questionText: 'What are the colossal moving pieces of Earth’s crust called?',
        options: ['Ocean rafts', 'Tectonic plates', 'Marble slabs', 'Ice glaciers'],
        correctAnswer: 1,
        explanation: 'Tectonic plates form the shifting outer shell of Earth.',
        simplifiedExplanation: 'They are called tectonic plates.',
        difficulty: 'EASY',
        concept: 'Geological Terminology',
      },
      {
        questionText: 'What helpful ecological effect can volcanic ash have over long periods?',
        options: [
          'It freezes nearby rivers permanently',
          'It enriches surrounding soil with minerals for fertile plants and farms',
          'It turns clouds into solid rock',
          'It blocks sunlight forever',
        ],
        correctAnswer: 1,
        explanation: 'Volcanic ash provides rich nutrients like phosphorus and potassium to soil.',
        simplifiedExplanation: 'Volcanic ash gives the soil minerals that help crops grow.',
        difficulty: 'MEDIUM',
        concept: 'Ecological Regeneration',
      },
      {
        questionText: 'Where does the heat come from that drives tectonic plate movement?',
        options: [
          'Ocean waves splashing onto beaches',
          'Heat currents deep inside Earth’s hot mantle',
          'Wind blowing across high mountains',
          'Moonlight warming the rocks at night',
        ],
        correctAnswer: 1,
        explanation:
          'The chapter explains that tectonic plates move slowly because of heat currents inside Earth’s hot mantle.',
        simplifiedExplanation: 'Heat deep inside Earth pushes the giant crust plates slowly.',
        difficulty: 'MEDIUM',
        concept: 'Cause and Effect',
      },
      {
        questionText: 'What is magma before it erupts out of a volcano?',
        options: [
          'Frozen river ice deep underground',
          'Hot, melted liquid rock stored underneath Earth’s surface',
          'Dry desert sand blown into caves',
          'Compressed plant leaves inside soil',
        ],
        correctAnswer: 1,
        explanation:
          'Magma is molten (melted) liquid rock beneath Earth’s crust that pushes up through boundary cracks.',
        simplifiedExplanation: 'Magma is hot melted rock beneath Earth’s surface.',
        difficulty: 'EASY',
        concept: 'Vocabulary Comprehension',
      },
      {
        questionText: 'Which two soil minerals mentioned in the passage help ash-covered valleys become fertile farmland?',
        options: [
          'Gold and silver',
          'Phosphorus and potassium',
          'Chalk and table salt',
          'Mercury and neon',
        ],
        correctAnswer: 1,
        explanation:
          'After eruptions, volcanic ash deposits phosphorus and potassium minerals that enrich surrounding valleys for crops.',
        simplifiedExplanation: 'Volcanic ash adds phosphorus and potassium minerals to help farms grow.',
        difficulty: 'HARD',
        concept: 'Specific Evidence',
      },
    ],
  },
];
