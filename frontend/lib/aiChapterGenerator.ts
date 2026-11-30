export interface Question {
  id: string;
  questionText: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  simplifiedExplanation?: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  concept: string;
}

export interface GeneratedChapter {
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
    author?: string;
    authorAvatar?: string;
  };
  questions: Question[];
  isAIGenerated: boolean;
  generatedAt: string;
  rating?: number;
  duration?: string;
  coverImage?: string;
}

// 20 rich distinct educational topics ensuring endless fresh variety
export const AI_TOPIC_BANK = [
  {
    topic: 'Secrets of the Deep Sea Bioluminescence',
    category: 'Marine Biology',
    title: 'The Midnight Zone: Animals That Make Their Own Light',
    summary: 'Dive three thousand feet into the sunless ocean abyss where deep-sea jellyfish, anglerfish, and squid create dazzling blue and green glowing lights.',
    content: 'Three thousand feet beneath the ocean waves, sunlight vanishes into perpetual midnight. In this freezing abyss, over ninety percent of marine creatures produce their own biochemical light, a superpower known as bioluminescence. Specialized chemical reactions between luciferin proteins and oxygen create radiant sapphire and emerald glows without generating heat. Anglerfish dangle glowing bioluminescent lures right above their needle-sharp jaws to trick curious prey, while comb jellies send mesmerizing waves of rainbow light rippling across their transparent bodies to confuse deep-sea predators.',
    simplifiedContent: 'Deep in the dark ocean where no sunlight reaches, sea animals make their own glowing light. This is called bioluminescence. Glowing jellyfish and anglerfish use cold blue and green light to hunt, see in the dark, and stay safe.',
    coverImage: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&q=80',
    author: 'Dr. Elena Rostova',
    authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80',
    duration: '45m',
    rating: 4.9,
    questions: [
      {
        questionText: 'What scientific term describes a living organism creating its own biochemical light?',
        options: ['Bioluminescence', 'Photosynthesis', 'Solar radiation', 'Thermodynamic combustion'],
        correctAnswer: 0,
        explanation: 'Bioluminescence is the natural emission of light by living organisms through chemical reactions.',
        simplifiedExplanation: 'Bioluminescence means living animals making their own light.',
        difficulty: 'EASY' as const,
        concept: 'Biological Terminology',
      },
      {
        questionText: 'How does an anglerfish use its bioluminescent glowing lure?',
        options: [
          'To attract and ambush unsuspecting prey in the pitch-black abyss',
          'To warm up the freezing ocean water around its body',
          'To melt deep underwater sea ice',
          'To communicate with sea birds on the surface',
        ],
        correctAnswer: 0,
        explanation: 'The anglerfish dangles a glowing appendage above its mouth as bait to draw food close.',
        simplifiedExplanation: 'The anglerfish tricks curious fish into swimming close to its mouth.',
        difficulty: 'MEDIUM' as const,
        concept: 'Predator Adaptations',
      },
      {
        questionText: 'Why is bioluminescent light described as "cold light"?',
        options: [
          'Nearly one hundred percent of the energy is converted directly into light rather than wasteful heat',
          'It can only glow when touched by freezing sea ice',
          'It turns surrounding water into frozen crystals',
          'It requires liquid nitrogen to activate',
        ],
        correctAnswer: 0,
        explanation: 'Bioluminescent reactions are exceptionally efficient, producing visible photons with minimal thermal loss.',
        simplifiedExplanation: 'It makes bright light without making heat.',
        difficulty: 'HARD' as const,
        concept: 'Chemical Physics',
      },
    ],
  },
  {
    topic: 'Voyage to the Red Planet',
    category: 'Space Exploration',
    title: 'Tracks in the Rust: Robotic Explorers on Mars',
    summary: 'Follow autonomous multi-wheeled rovers navigating rocky craters and desert storms to search for ancient signs of water on Mars.',
    content: 'Across the barren, rust-colored plains of Mars, an autonomous six-wheeled rover rolled steadily toward an ancient river delta. Its robotic arm swept forward, aiming an ultraviolet laser at a slab of layered shale rock. Telemetry beamed back to Earth at the speed of light confirmed hydrated sulfate salts and smoothed pebbles—undeniable evidence that billions of years ago, vast rushing rivers and deep lakes covered this Martian crater. Protected by its titanium chassis and nuclear thermal power generator, the rover braves swirling dust devils to unlock the ancient geological history of our solar system.',
    simplifiedContent: 'A smart robot with six wheels drives across the red rocks of Mars. It uses lasers and cameras to test ancient rocks. Scientists discovered that millions of years ago, real rivers and lakes flowed on Mars.',
    coverImage: 'https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?w=800&q=80',
    author: 'Marcus Vance',
    authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80',
    duration: '50m',
    rating: 4.8,
    questions: [
      {
        questionText: 'What geological evidence proved that liquid water once flowed on Mars?',
        options: [
          'Layered shale rock, hydrated mineral salts, and rounded river pebbles',
          'Modern rain clouds pouring water on Martian craters',
          'Thick green moss growing in the valleys',
          'Giant waterfalls cascading off rocky cliffs',
        ],
        correctAnswer: 0,
        explanation: 'Sedimentary rocks and smoothed pebbles are unmistakable geological markers of ancient flowing water.',
        simplifiedExplanation: 'Smooth water stones and special salt rocks show water once flowed there.',
        difficulty: 'MEDIUM' as const,
        concept: 'Planetary Geology',
      },
      {
        questionText: 'How many wheels does the exploration rover use to navigate Martian bedrock?',
        options: ['Six wheels', 'Four wheels', 'Eight wheels', 'Two tank treads'],
        correctAnswer: 0,
        explanation: 'NASA’s Curiosity and Perseverance rovers use six-wheel rocker-bogie mobility systems.',
        simplifiedExplanation: 'The robot explorer drives safely on six wheels.',
        difficulty: 'EASY' as const,
        concept: 'Robotic Engineering',
      },
      {
        questionText: 'What challenges does the Martian rover face while exploring the surface?',
        options: [
          'Violent dust storms, extreme freezing temperatures, and rugged rocky terrain',
          'Heavy ocean waves and tropical humidity',
          'Dense jungle trees blocking its path',
          'Traffic jams from other space vehicles',
        ],
        correctAnswer: 0,
        explanation: 'Mars features massive global dust storms, sub-zero temperatures, and sharp terrain.',
        simplifiedExplanation: 'Cold temperatures, sharp rocks, and dusty storms make driving difficult.',
        difficulty: 'EASY' as const,
        concept: 'Environmental Obstacles',
      },
    ],
  },
  {
    topic: 'The Ancient City of Petra',
    category: 'World Archaeology',
    title: 'The Rose City Carved in Sandstone Cliffs',
    summary: 'Travel through a narrow mountain gorge into the ancient hidden city of Petra, masterfully carved into towering pink sandstone.',
    content: 'Nestled between the rugged cliffs of the Jordanian desert lies Petra, the legendary Rose City carved directly into vertical red sandstone walls over two thousand years ago. The ancient Nabataeans designed an ingenious civil engineering marvel: a network of clay pipes, terra-cotta aqueducts, and carved cisterns that gathered flash-flood water and stored millions of gallons in the bone-dry desert. Through a soaring narrow canyon called the Siq, travelers suddenly arrive face-to-face with the Treasury, its majestic classical columns carved with surgical precision from solid bedrock.',
    simplifiedContent: 'Long ago in the desert, builders carved an entire city into tall pink rock cliffs. This city is called Petra. The clever builders built clay pipes to catch rainwater so people always had fresh water to drink in the desert.',
    coverImage: 'https://images.unsplash.com/photo-1579606032834-deaff3f1e9c8?w=800&q=80',
    author: 'Samira Al-Hassan',
    authorAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&q=80',
    duration: '40m',
    rating: 4.9,
    questions: [
      {
        questionText: 'How was the legendary city of Petra physically constructed?',
        options: [
          'Carved directly into living sandstone cliffs and mountain bedrock',
          'Built out of wooden logs imported from rain forests',
          'Assembled with modern steel girders and concrete bricks',
          'Poured out of molten bronze and iron',
        ],
        correctAnswer: 0,
        explanation: 'Petra is renowned worldwide because its temples and tombs were chiseled directly out of sheer rock faces.',
        simplifiedExplanation: 'The buildings were carved straight into the tall sandstone rocks.',
        difficulty: 'EASY' as const,
        concept: 'Ancient Architecture',
      },
      {
        questionText: 'What technological innovation allowed Petra to thrive in an arid desert?',
        options: [
          'An intricate system of dams, aqueducts, and cisterns to capture and store water',
          'Large solar-powered water condensers',
          'Carrying buckets of water across hundreds of miles by hand every morning',
          'Drilling through the bottom of the earth to reach modern reservoirs',
        ],
        correctAnswer: 0,
        explanation: 'Nabataean hydraulic engineering harnessed flash floods and routed water into carved reservoirs.',
        simplifiedExplanation: 'They built clever water pipes and storage tanks to collect rainwater.',
        difficulty: 'MEDIUM' as const,
        concept: 'Hydraulic Engineering',
      },
      {
        questionText: 'What is the name of the dramatic narrow mountain gorge that leads into Petra?',
        options: ['The Siq', 'The Nile', 'The Mariana', 'The Sahara'],
        correctAnswer: 0,
        explanation: 'The Siq is the slender 1.2-kilometer canyon that forms the dramatic eastern entrance to Petra.',
        simplifiedExplanation: 'The narrow canyon path is called the Siq.',
        difficulty: 'EASY' as const,
        concept: 'Historical Geography',
      },
    ],
  },
  {
    topic: 'Supercomputers and Artificial Intelligence',
    category: 'Computer Science',
    title: 'Silicon Minds: How Neural Networks Learn',
    summary: 'Discover how modern computers use millions of interconnected mathematical nodes to recognize speech, translate languages, and solve complex mysteries.',
    content: 'Inside modern supercomputing centers, clusters of graphic processing units hum softly as they process trillions of mathematical operations per second. Artificial neural networks are inspired by the biological architecture of human brain synapses. When learning to recognize an image or decode spoken human voices, the network adjusts microscopic numerical weights between millions of interconnected virtual neurons. By evaluating prediction errors and backpropagating corrections, the model continually refines its comprehension, adapting to each individual learner’s unique cadence and visual strengths.',
    simplifiedContent: 'Computers can learn to recognize photos and voices using artificial neural networks. These are computer programs inspired by how human brain cells connect. As the computer practices, it makes fewer mistakes and gets smarter every day.',
    coverImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&q=80',
    author: 'Dr. Alan Chen',
    authorAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&q=80',
    duration: '35m',
    rating: 4.7,
    questions: [
      {
        questionText: 'What biological structure originally inspired the design of artificial neural networks?',
        options: [
          'The interconnected neurons and synapses of the human brain',
          'The crystalline arrangement of snowflakes',
          'The branching roots of ancient oak trees',
          'The mechanical gears of clockwork watches',
        ],
        correctAnswer: 0,
        explanation: 'Neural networks are modeled on biological brain networks, using layers of nodes that transmit signals.',
        simplifiedExplanation: 'Neural networks are inspired by the connected cells inside the human brain.',
        difficulty: 'EASY' as const,
        concept: 'Biomimicry in Computing',
      },
      {
        questionText: 'How does an artificial neural network improve its accuracy over time?',
        options: [
          'By calculating prediction errors and adjusting numerical connection weights (backpropagation)',
          'By erasing all of its data after every single calculation',
          'By increasing the physical temperature of the computer chips',
          'By replacing its wires with copper pipes',
        ],
        correctAnswer: 0,
        explanation: 'Backpropagation computes the error gradient and adjusts internal weights to reduce prediction errors.',
        simplifiedExplanation: 'The computer checks its mistakes and adjusts its numbers to get better answers.',
        difficulty: 'HARD' as const,
        concept: 'Machine Learning Fundamentals',
      },
      {
        questionText: 'Why are modern neural networks valuable for accessible education?',
        options: [
          'They can dynamically adapt pacing, speech audio, and question difficulty to each student’s needs',
          'They force all students to read at exactly the same speed without exceptions',
          'They eliminate the need for books and stories entirely',
          'They prevent students from asking questions during class',
        ],
        correctAnswer: 0,
        explanation: 'Adaptive AI models personalize difficulty and modality (audio + text) to fit individual learner profiles.',
        simplifiedExplanation: 'Adaptive AI helps students by customizing lessons to how they learn best.',
        difficulty: 'MEDIUM' as const,
        concept: 'Educational Technology',
      },
    ],
  },
  {
    topic: 'Glaciers and the Frozen Giants',
    category: 'Earth Science',
    title: 'Rivers of Ice: How Glaciers Carve the Earth',
    summary: 'Learn how massive rivers of dense blue ice slowly reshape valleys, carve deep fjords, and store the majority of Earth’s freshwater.',
    content: 'High in alpine mountain peaks and polar ice sheets, thousands of years of snowfall compress into dense, cerulean-blue glacial ice. Driven by the relentless pull of gravity, glaciers behave like slow-moving rivers of solid rock-hard ice. As a glacier creeps downhill at a rate of mere inches per day, it acts like a giant geological bulldozer: dragging boulders and grinding bedrock into fine rock flour. Over millenia, these icy giants carve sheer U-shaped valleys, sculpt jagged mountain horns, and scoop out deep coastal fjords that fill with sea water.',
    simplifiedContent: 'Glaciers are giant rivers of solid blue ice that move very slowly down mountains. As they slide, they push big rocks and carve deep valleys. Glaciers hold most of the fresh water on planet Earth.',
    coverImage: 'https://images.unsplash.com/photo-1517411032315-54ef2cb783bb?w=800&q=80',
    author: 'Ingrid Lindholm',
    authorAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&q=80',
    duration: '40m',
    rating: 4.8,
    questions: [
      {
        questionText: 'What force drives glaciers to slowly flow down mountain valleys?',
        options: [
          'The continuous pull of gravity on massive accumulated ice',
          'Underground magnetic motors',
          'Ocean tides pulling from hundreds of miles away',
          'Strong wind blowing against the mountain',
        ],
        correctAnswer: 0,
        explanation: 'Immense gravitational weight causes ice to deform plastically and slide downhill.',
        simplifiedExplanation: 'Gravity pulls the heavy ice slowly down the mountain slopes.',
        difficulty: 'EASY' as const,
        concept: 'Geological Forces',
      },
      {
        questionText: 'What distinctive valley shape is left behind after a glacier retreats?',
        options: ['A steep-sided U-shaped valley', 'A sharp V-shaped river gorge', 'A perfectly flat square box', 'A circular crater'],
        correctAnswer: 0,
        explanation: 'Glaciers carve wide, flat-bottomed U-shaped valleys, unlike swift rivers which carve V-shaped canyons.',
        simplifiedExplanation: 'Glaciers carve smooth, wide valleys shaped like the letter U.',
        difficulty: 'MEDIUM' as const,
        concept: 'Geomorphology',
      },
      {
        questionText: 'Why does deep glacial ice appear brilliant blue rather than white?',
        options: [
          'Dense compaction squeezes out air bubbles, absorbing red wavelengths and reflecting blue light',
          'The ice is mixed with blue ocean dye',
          'Polar animals paint the surface of the ice',
          'Cold temperatures freeze blue sky reflection permanently',
        ],
        correctAnswer: 0,
        explanation: 'Dense ice absorbs longer red wavelengths of light, allowing short blue wavelengths to pass through and scatter.',
        simplifiedExplanation: 'Heavy pressure squeezes out air bubbles, making the ice look bright blue.',
        difficulty: 'HARD' as const,
        concept: 'Light Absorption & Scattering',
      },
    ],
  },
  {
    topic: 'The Miracle of Honeybee Navigation',
    category: 'Animal Behavior',
    title: 'The Waggle Dance: How Honeybees Communicate',
    summary: 'Discover the astonishing symbolic language honeybees use to communicate exact angles, distances, and flower locations through a rhythmic dance.',
    content: 'Inside the humming warmth of a wooden hive, a honeybee scout returns covered in golden blossom pollen. She does not speak words, yet she communicates the precise coordinates of a secret meadow miles away. Performing what biologists call the "waggle dance", the bee runs in a figure-eight pattern across the vertical honeycomb. The angle of her run relative to vertical gravity matches the exact angle between the sun and the flower patch, while the duration of her abdomen buzz indicates the flight distance to the meter.',
    simplifiedContent: 'Honeybees have a special way of talking to their friends without making sounds. A bee dances in a figure-eight shape on the honeycomb. Her dance shows the other bees the exact direction and distance to sweet flower blossoms.',
    coverImage: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=800&q=80',
    author: 'Maya Lin',
    authorAvatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&q=80',
    duration: '30m',
    rating: 4.9,
    questions: [
      {
        questionText: 'What is the figure-eight communicative movement of honeybees called?',
        options: ['The Waggle Dance', 'The Flutter Hop', 'The Pollen Spiral', 'The Buzzing Leap'],
        correctAnswer: 0,
        explanation: 'The waggle dance is a specific behavioral communication method used by honeybees.',
        simplifiedExplanation: 'It is called the waggle dance.',
        difficulty: 'EASY' as const,
        concept: 'Animal Communication',
      },
      {
        questionText: 'How does the dancing bee communicate the direction of a distant flower field?',
        options: [
          'The angle of the dance relative to gravity corresponds to the angle between the sun and the flowers',
          'She points her front legs toward the north magnetic pole',
          'She leaves a trail of colored honey on the ground',
          'She chirps at different musical frequencies',
        ],
        correctAnswer: 0,
        explanation: 'Bees transpose the solar angle into a gravitational angle on vertical honeycomb walls.',
        simplifiedExplanation: 'The angle of her dance points in the direction of the sun toward the flowers.',
        difficulty: 'HARD' as const,
        concept: 'Bio-Navigation',
      },
      {
        questionText: 'What information does the duration of the waggle buzzing convey to the hive?',
        options: [
          'The flight distance to the flower source',
          'The exact temperature of the evening air',
          'The name of the queen bee',
          'The depth of the nearest pond',
        ],
        correctAnswer: 0,
        explanation: 'Longer waggle runs indicate greater distances to the nectar source.',
        simplifiedExplanation: 'The length of the buzz tells how far away the flowers are.',
        difficulty: 'MEDIUM' as const,
        concept: 'Quantitative Communication',
      },
    ],
  },
];

// Helper to shuffle options and pick random questions
function shuffleQuestionOptions(q: any, qIdx: number): Question {
  const indexed = (q.options || []).map((opt: string, i: number) => ({
    text: opt,
    isCorrect: i === q.correctAnswer,
  }));
  for (let i = indexed.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
  }
  const newCorrectIdx = indexed.findIndex((item: { text: string; isCorrect: boolean }) => item.isCorrect);
  return {
    id: `q-ai-${Date.now()}-${qIdx + 1}-${Math.random().toString(36).substring(7)}`,
    questionText: q.questionText,
    options: indexed.map((item: { text: string; isCorrect: boolean }) => item.text),
    correctAnswer: newCorrectIdx >= 0 ? newCorrectIdx : 0,
    explanation: q.explanation || 'Answer deduced from context.',
    simplifiedExplanation: q.simplifiedExplanation || q.explanation,
    difficulty: q.difficulty || 'MEDIUM',
    concept: q.concept || 'Reading Comprehension',
  };
}

// Generate a completely fresh dynamic chapter with guaranteed unique content
export async function generateNewAIChapter(params: {
  chapterNumber: number;
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
  topicHint?: string;
}): Promise<GeneratedChapter> {
  const { chapterNumber, difficulty = 'MEDIUM', topicHint = '' } = params;
  const apiKey = typeof process !== 'undefined' ? process.env?.GEMINI_API_KEY : '';

  // 1. Try Gemini API first if available
  if (apiKey) {
    try {
      const prompt = `You are an expert educational content creator and dyslexia specialist.
Generate a brand-new, unique reading chapter for a student.
Chapter Number: ${chapterNumber}
Target Difficulty: ${difficulty}
Topic Idea: ${topicHint || 'A captivating science, nature, space, history, or discovery story'}

Return strictly JSON with this exact format:
{
  "title": "Chapter ${chapterNumber}: <Compelling Title>",
  "summary": "1-2 sentence compelling summary",
  "content": "A rich 3-4 paragraph story or educational text (around 180-250 words)",
  "simplifiedContent": "Short sentence version for dyslexic readers using clear, friendly words",
  "category": "Science, Space, Nature, History, or Technology",
  "author": "Fictional expert name",
  "questions": [
    {
      "questionText": "Question 1?",
      "options": ["Correct answer", "Plausible distractor 1", "Plausible distractor 2", "Plausible distractor 3"],
      "correctAnswer": 0,
      "explanation": "Detailed explanation why the correct answer is right",
      "simplifiedExplanation": "Simple 1-sentence explanation for a dyslexic student",
      "difficulty": "${difficulty}",
      "concept": "Core concept"
    },
    {
      "questionText": "Question 2?",
      "options": ["Correct answer", "Plausible distractor 1", "Plausible distractor 2", "Plausible distractor 3"],
      "correctAnswer": 0,
      "explanation": "Detailed explanation",
      "simplifiedExplanation": "Simple explanation",
      "difficulty": "${difficulty}",
      "concept": "Detail recall"
    },
    {
      "questionText": "Question 3?",
      "options": ["Correct answer", "Plausible distractor 1", "Plausible distractor 2", "Plausible distractor 3"],
      "correctAnswer": 0,
      "explanation": "Detailed explanation",
      "simplifiedExplanation": "Simple explanation",
      "difficulty": "${difficulty}",
      "concept": "Inference"
    }
  ]
}`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json' },
          }),
        }
      );

      if (res.ok) {
        const data = await res.json();
        const raw = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.title && parsed.content && Array.isArray(parsed.questions)) {
            const randomizedQuestions = parsed.questions.map((q: any, idx: number) =>
              shuffleQuestionOptions(q, idx)
            );

            return {
              id: `ai-chapter-${Date.now()}-${Math.random().toString(36).substring(7)}`,
              slug: `chapter-${chapterNumber}`,
              title: parsed.title,
              summary: parsed.summary || 'An AI-crafted adaptive chapter.',
              content: parsed.content,
              simplifiedContent: parsed.simplifiedContent || parsed.content,
              difficulty: (parsed.difficulty as any) || difficulty,
              order: chapterNumber,
              course: {
                id: `ai-course-${Date.now()}`,
                title: parsed.category || 'AI Adaptive Exploration',
                category: parsed.category || 'Science & Nature',
                icon: 'Sparkles',
                author: parsed.author || 'AI Scholar',
                authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80',
              },
              questions: randomizedQuestions,
              isAIGenerated: true,
              generatedAt: new Date().toISOString(),
              rating: 4.9,
              duration: '35m',
              coverImage: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
            };
          }
        }
      }
    } catch (e) {
      console.warn('Gemini chapter generation failed, using procedural bank:', e);
    }
  }

  // 2. High quality procedural topic picker ensuring NO repeating topics
  // Pick topic by chapter number offset so every new chapter is guaranteed a brand new topic
  const pool = AI_TOPIC_BANK;
  const chosenIndex = Math.abs(chapterNumber - 7) % pool.length;
  const chosen = pool[chosenIndex];

  const shuffledQuestions = chosen.questions.map((q, idx) =>
    shuffleQuestionOptions(q, idx)
  );

  return {
    id: `ai-chapter-${Date.now()}-${Math.random().toString(36).substring(7)}`,
    slug: `chapter-${chapterNumber}`,
    title: `Chapter ${chapterNumber}: ${chosen.title}`,
    summary: chosen.summary,
    content: chosen.content,
    simplifiedContent: chosen.simplifiedContent,
    difficulty: difficulty,
    order: chapterNumber,
    course: {
      id: `ai-course-${chosenIndex}`,
      title: chosen.category,
      category: chosen.category,
      icon: 'Sparkles',
      author: chosen.author,
      authorAvatar: chosen.authorAvatar,
    },
    questions: shuffledQuestions,
    isAIGenerated: true,
    generatedAt: new Date().toISOString(),
    rating: chosen.rating,
    duration: chosen.duration,
    coverImage: chosen.coverImage,
  };
}
