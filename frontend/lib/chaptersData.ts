export interface Question {
  id: string;
  questionText: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  simplifiedExplanation?: string;
  difficulty: string;
  concept: string;
}

export interface Chapter {
  id: string;
  slug: string;
  title: string;
  summary: string;
  content: string;
  simplifiedContent: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  order: number;
  course: {
    id: string;
    title: string;
    category: string;
    icon: string;
  };
  questions: Question[];
  isAIGenerated?: boolean;
}

export const CHAPTER_1: Chapter = {
  id: '01331cdc-7831-428f-82c5-36f05ee7be17',
  slug: 'lesson-1',
  title: 'Chapter 1: The Whispering Forest Journey',
  summary: 'Follow Leo as he travels through the enchanted woods, discovering how animals communicate.',
  content: 'The little boy walked quietly to the market through the dense green forest. High above, colorful birds sang soft melodies. Leo stopped near an ancient oak tree and noticed a small silver key nestled in the moss. He leaned closer and listened. The wind seemed to hum a mysterious tune through the emerald leaves, pointing the way toward a hidden clearing.',
  simplifiedContent: 'Leo walked to the market through the green woods. Birds sang above him. He stopped at a big oak tree and found a silver key in the soft moss. The wind blew softly through the leaves.',
  difficulty: 'EASY',
  order: 1,
  course: {
    id: '6c25cff9-89ca-4bf6-b7fa-e49b60baf0c1',
    title: 'Reading & Vocabulary Essentials',
    category: 'Language Arts',
    icon: 'BookOpen',
  },
  questions: [
    {
      id: 'q1-1',
      questionText: 'Where was Leo walking when he found the silver key?',
      options: ["To his friend's house", "To the market through the forest", "To the school library", "To the riverbank"],
      correctAnswer: 1,
      explanation: 'The story mentions Leo was walking to the market through the dense green forest when he stopped near the oak tree.',
      simplifiedExplanation: 'Leo was walking to the market through the forest when he found the key.',
      difficulty: 'EASY',
      concept: 'Detail Retrieval',
    },
    {
      id: 'q1-2',
      questionText: 'What did Leo find near the ancient oak tree?',
      options: ['A wooden box', 'A silver key in the moss', 'A blue bird feather', 'A golden coin'],
      correctAnswer: 1,
      explanation: 'Near the oak tree, Leo noticed a small silver key resting on top of the moss.',
      simplifiedExplanation: 'Leo saw a silver key resting on the moss.',
      difficulty: 'EASY',
      concept: 'Vocabulary Decoding',
    },
    {
      id: 'q1-3',
      questionText: 'What does the word "nestled" mean in the phrase "nestled in the moss"?',
      options: ['Thrown far away into the bushes', 'Resting snugly and protected in the moss', 'Broken into sharp pieces', 'Buried deep under heavy stones'],
      correctAnswer: 1,
      explanation: '"Nestled" means settled or lying comfortably and snugly within something soft.',
      simplifiedExplanation: '"Nestled" means tucked comfortably like an egg in a nest.',
      difficulty: 'MEDIUM',
      concept: 'Contextual Vocabulary',
    },
  ],
};

export const CHAPTER_2: Chapter = {
  id: 'e052e372-4b43-483e-b277-6d3b7513f3a6',
  slug: 'lesson-2',
  title: 'Chapter 2: Ecosystems and Food Webs',
  summary: 'Understand how plants and animals interact to balance natural ecosystems.',
  content: 'An ecosystem consists of interacting organisms and their physical environment. Primary producers, such as plants, convert sunlight into chemical energy through photosynthesis. Primary consumers then eat these plants to survive. Herbivores pass this energy up the food chain to predators, maintaining balance across all trophic levels.',
  simplifiedContent: 'An ecosystem is a group of living things that interact with each other and their home. Plants use sunlight to make food. Herbivores eat plants to get energy.',
  difficulty: 'MEDIUM',
  order: 2,
  course: {
    id: '94d8a789-2188-4508-8cf0-4619f8364305',
    title: 'Scientific Concepts & Systems',
    category: 'Science & Nature',
    icon: 'Microscope',
  },
  questions: [
    {
      id: 'q2-1',
      questionText: 'How do plants make food in an ecosystem?',
      options: ['By drinking lake water', 'By capturing sunlight through photosynthesis', 'By taking energy from soil bacteria', 'By storing heat at night'],
      correctAnswer: 1,
      explanation: 'Plants use photosynthesis to convert light energy from the sun into chemical energy (food).',
      simplifiedExplanation: 'Plants use sunlight to make their own food through photosynthesis.',
      difficulty: 'EASY',
      concept: 'Scientific Process',
    },
    {
      id: 'q2-2',
      questionText: 'What do primary consumers eat to survive?',
      options: ['Rocks and sand', 'Plants (primary producers)', 'Apex predators like eagles', 'Clouds and rainwater'],
      correctAnswer: 1,
      explanation: 'Primary consumers are herbivores that feed directly on primary producers (plants).',
      simplifiedExplanation: 'Primary consumers are animals that eat plants for energy.',
      difficulty: 'EASY',
      concept: 'Food Chain Basics',
    },
    {
      id: 'q2-3',
      questionText: 'According to the 10% rule in ecology, why is there less biomass at higher trophic levels?',
      options: ['Predators refuse to eat large amounts of food', 'Approximately 90% of energy is lost as heat and metabolic maintenance at each transfer', 'Plants absorb chemical energy back from apex predators', 'Herbivores destroy energy permanently during digestion'],
      correctAnswer: 1,
      explanation: 'Only about 10% of energy is incorporated into new biomass at the next trophic level; 90% is consumed in cellular respiration or lost as thermal heat.',
      simplifiedExplanation: 'Most energy is used up for body heat and running, so only a little energy is passed up to top animals.',
      difficulty: 'HARD',
      concept: 'Thermodynamics in Ecology',
    },
  ],
};

export const CHAPTER_3: Chapter = {
  id: '3c81e592-1234-4b43-9876-000000000003',
  slug: 'lesson-3',
  title: 'Chapter 3: The Deep-Sea Coral Odyssey',
  summary: 'Dive deep into the ocean to explore glowing bioluminescent life and coral reef networks.',
  content: 'Far beneath the sunlit ocean waves lies the twilight zone, a realm where daylight fades to velvet blue. Here, marine creatures create their own light through bioluminescence. Glowing jellyfish pulse like living lanterns, guiding sea turtles toward the vibrant shelter of the great coral barrier. Corals are not stones; they are colonies of tiny animals called polyps that build vast limestone cities supporting millions of ocean species.',
  simplifiedContent: 'Deep under the ocean waves, sunlight disappears. Many deep-sea animals make their own light to see. Corals are colonies of tiny animals that build big underwater cities for fish.',
  difficulty: 'MEDIUM',
  order: 3,
  course: {
    id: '94d8a789-2188-4508-8cf0-4619f8364305',
    title: 'Scientific Concepts & Systems',
    category: 'Marine Biology',
    icon: 'Compass',
  },
  questions: [
    {
      id: 'q3-1',
      questionText: 'What special ability allows twilight-zone marine creatures to produce their own light?',
      options: ['Electricity from ocean currents', 'Bioluminescence', 'Solar reflection', 'Fire inside their scales'],
      correctAnswer: 1,
      explanation: 'Bioluminescence is the biochemical production of light by living organisms in deep waters.',
      simplifiedExplanation: 'Bioluminescence is when animals make their own light.',
      difficulty: 'EASY',
      concept: 'Marine Adaptations',
    },
    {
      id: 'q3-2',
      questionText: 'What are corals made of according to the text?',
      options: ['Carved ocean rocks', 'Hardened volcanic salt', 'Colonies of tiny animals called polyps', 'Pressed seaweed leaves'],
      correctAnswer: 2,
      explanation: 'Corals are living colonies of microscopic invertebrate animals called polyps.',
      simplifiedExplanation: 'Corals are living colonies made by tiny sea polyps.',
      difficulty: 'MEDIUM',
      concept: 'Biological Structure',
    },
    {
      id: 'q3-3',
      questionText: 'Why are coral reefs often compared to "cities"?',
      options: ['They have tall buildings made of glass', 'They provide shelter, food, and complex habitats for millions of species', 'Humans built them with cement', 'They contain streets and traffic lights'],
      correctAnswer: 1,
      explanation: 'Corals create massive structured ecosystems that shelter and nurture roughly a quarter of all marine life.',
      simplifiedExplanation: 'Reefs are like underwater cities because so many fish live and eat there.',
      difficulty: 'MEDIUM',
      concept: 'Metaphorical Analysis',
    },
  ],
};

export const CHAPTER_4: Chapter = {
  id: '4c81e592-1234-4b43-9876-000000000004',
  slug: 'lesson-4',
  title: 'Chapter 4: The Mystery of the Starlit Observatory',
  summary: 'Join astronomer Maya atop Mount Silver as she discovers an uncharted constellation.',
  content: 'At the summit of Mount Silver, the astronomical observatory dome slowly opened toward the midnight sky. Maya peered through the giant brass telescope, adjusting the focusing wheel. Suddenly, a cluster of shimmering blue stars caught her eye. It was an uncharted constellation shaped like a soaring falcon. In space, star light travels across billions of miles, meaning the light reaching our eyes tonight began its cosmic journey thousands of years ago.',
  simplifiedContent: 'Maya looked through a giant telescope high on a mountain. She found a new group of bright blue stars shaped like a flying bird. The light from stars travels through space for thousands of years before we see it.',
  difficulty: 'MEDIUM',
  order: 4,
  course: {
    id: '6c25cff9-89ca-4bf6-b7fa-e49b60baf0c1',
    title: 'Space & Astronomy',
    category: 'Astronomy',
    icon: 'Sparkles',
  },
  questions: [
    {
      id: 'q4-1',
      questionText: 'What shape did the uncharted cluster of blue stars resemble?',
      options: ['A coiled dragon', 'A soaring falcon', 'A giant silver key', 'A crown of jewels'],
      correctAnswer: 1,
      explanation: 'The passage explicitly states Maya noticed a constellation shaped like a soaring falcon.',
      simplifiedExplanation: 'Maya saw stars shaped like a soaring falcon.',
      difficulty: 'EASY',
      concept: 'Literal Retrieval',
    },
    {
      id: 'q4-2',
      questionText: 'Why does starlight tell us about the past?',
      options: ['Stars only glow when they are old', 'Light travels at a finite speed and takes thousands of years to reach Earth', 'Telescopes can rewind time', 'Stars reflect sunlight from centuries ago'],
      correctAnswer: 1,
      explanation: 'Because light travels across vast cosmic distances, the photons we observe today left the star thousands or millions of years in the past.',
      simplifiedExplanation: 'Light takes a very long time to travel across space, so we see stars as they were long ago.',
      difficulty: 'HARD',
      concept: 'Astrophysical Principles',
    },
  ],
};

export const CHAPTER_5: Chapter = {
  id: '5c81e592-1234-4b43-9876-000000000005',
  slug: 'lesson-5',
  title: "Chapter 5: The Clockmaker's Mechanical Secret",
  summary: 'Discover the ingenious world of gears, pendulums, and mechanical energy.',
  content: 'Inside the dusty workshop of Prague, master horologist Anton worked on an intricate tower clock. Golden brass cogs with precisely carved teeth locked together in rhythmic harmony. Every swing of the weighted pendulum converted gravitational potential energy into steady, measurable ticking seconds. By dividing time into precise mathematical intervals, mechanical clocks allowed sailors to navigate oceans and towns to coordinate their daily lives.',
  simplifiedContent: 'Inside an old workshop, Anton built a clock with golden brass gears. A heavy swinging pendulum moved the gears in rhythm. Mechanical clocks helped people count seconds and travel safely across the sea.',
  difficulty: 'HARD',
  order: 5,
  course: {
    id: '6c25cff9-89ca-4bf6-b7fa-e49b60baf0c1',
    title: 'Inventions & History',
    category: 'History & Physics',
    icon: 'Clock',
  },
  questions: [
    {
      id: 'q5-1',
      questionText: 'What physical energy does a clock pendulum convert into steady motion?',
      options: ['Chemical combustion energy', 'Gravitational potential energy', 'Atomic nuclear energy', 'Solar thermal radiation'],
      correctAnswer: 1,
      explanation: 'A pendulum uses gravitational potential energy as it swings back and forth, regulating clock escapements.',
      simplifiedExplanation: 'The pendulum uses gravity to swing and count time steadily.',
      difficulty: 'HARD',
      concept: 'Energy Transformation',
    },
    {
      id: 'q5-2',
      questionText: 'What metal was Anton using for the interlocking clock gears?',
      options: ['Lightweight aluminum', 'Golden brass', 'Soft lead', 'Black iron'],
      correctAnswer: 1,
      explanation: 'The story describes golden brass cogs with precisely carved teeth.',
      simplifiedExplanation: 'The gears were made of golden brass.',
      difficulty: 'EASY',
      concept: 'Material Identification',
    },
  ],
};

export const CHAPTER_6: Chapter = {
  id: '6c81e592-1234-4b43-9876-000000000006',
  slug: 'lesson-6',
  title: "Chapter 6: Earth's Restless Volcanoes & Shifting Plates",
  summary: 'Journey into the planet crust to uncover tectonic plates, magma chambers, and geothermal power.',
  content: 'The solid ground beneath our feet feels steady, but Earth crust is actually broken into colossal jigsaw puzzle pieces called tectonic plates. These plates float slowly on a layer of hot, semi-liquid mantle rock. Where plates collide or pull apart, molten magma rises toward the surface, erupting as majestic volcanoes. While eruptions are powerful, volcanic ash enriches the soil with vital minerals, allowing lush farms and forests to flourish over centuries.',
  simplifiedContent: 'Earth surface is divided into huge moving pieces called tectonic plates. Hot melted rock called magma rises through cracks to form volcanoes. Volcanic soil is very rich and helps plants grow well.',
  difficulty: 'MEDIUM',
  order: 6,
  course: {
    id: '94d8a789-2188-4508-8cf0-4619f8364305',
    title: 'Earth & Geosciences',
    category: 'Geology',
    icon: 'Zap',
  },
  questions: [
    {
      id: 'q6-1',
      questionText: 'What are the giant floating puzzle pieces of Earth crust called?',
      options: ['Continental rafts', 'Tectonic plates', 'Granite sheets', 'Mantle stones'],
      correctAnswer: 1,
      explanation: 'Tectonic plates are massive segments of the Earth lithosphere that move relative to one another.',
      simplifiedExplanation: 'The moving pieces of Earth crust are called tectonic plates.',
      difficulty: 'EASY',
      concept: 'Geological Terminology',
    },
    {
      id: 'q6-2',
      questionText: 'What positive ecological benefit does volcanic ash provide to the surrounding land?',
      options: ['It cools the air permanently', 'It deposits rich minerals that create highly fertile soil', 'It turns all stone into drinking water', 'It stops all future earthquakes'],
      correctAnswer: 1,
      explanation: 'Volcanic ash is rich in nutrients like potassium and phosphorus, producing fertile agricultural land.',
      simplifiedExplanation: 'Volcanic ash gives the soil good minerals that help crops and forests grow.',
      difficulty: 'MEDIUM',
      concept: 'Ecological Regeneration',
    },
  ],
};

export const BUILTIN_CHAPTERS: Chapter[] = [
  CHAPTER_1,
  CHAPTER_2,
  CHAPTER_3,
  CHAPTER_4,
  CHAPTER_5,
  CHAPTER_6,
];

export function getCustomChapters(): Chapter[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem('adaptlearn_custom_chapters');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveCustomChapter(chapter: Chapter) {
  if (typeof window === 'undefined') return;
  try {
    const existing = getCustomChapters();
    const updated = [chapter, ...existing.filter((c) => c.id !== chapter.id)];
    localStorage.setItem('adaptlearn_custom_chapters', JSON.stringify(updated));
  } catch (e) {
    console.warn('Failed to save custom chapter:', e);
  }
}

export function getAllChapters(): Chapter[] {
  const custom = getCustomChapters();
  return [...BUILTIN_CHAPTERS, ...custom];
}

export function getChapterById(idOrSlug: string): Chapter {
  const clean = String(idOrSlug).toLowerCase().trim();
  const all = getAllChapters();

  // Check direct slug or id
  const direct = all.find(
    (c) => c.id.toLowerCase() === clean || c.slug.toLowerCase() === clean
  );
  if (direct) return direct;

  // Check order / number match
  const match = clean.match(/(?:lesson|chapter)-?(\d+)/);
  if (match) {
    const num = parseInt(match[1], 10);
    const byOrder = all.find((c) => c.order === num);
    if (byOrder) return byOrder;
  }

  // Fallbacks
  if (clean.includes('6')) return CHAPTER_6;
  if (clean.includes('5')) return CHAPTER_5;
  if (clean.includes('4')) return CHAPTER_4;
  if (clean.includes('3')) return CHAPTER_3;
  if (clean.includes('2')) return CHAPTER_2;

  return CHAPTER_1;
}

export function getNextChapter(currentIdOrSlug: string): Chapter {
  const current = getChapterById(currentIdOrSlug);
  const all = getAllChapters();
  const currentIndex = all.findIndex((c) => c.id === current.id);

  if (currentIndex >= 0 && currentIndex < all.length - 1) {
    return all[currentIndex + 1];
  }
  // If at the end, cycle to Chapter 1 or return next
  return all[0];
}
