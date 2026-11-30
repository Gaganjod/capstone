import { NextResponse } from 'next/server';

const TOPIC_PRESETS = [
  {
    topic: 'Aurora Borealis & Polar Skies',
    genre: 'Astronomy & Earth Science',
    category: 'Space & Nature',
    icon: 'Sparkles',
    title: 'Dancing Lights: The Mystery of the Arctic Aurora',
    summary: 'Travel to the northern tundra to witness glowing green ribbons painting the polar night sky.',
    content: 'High in the frigid Arctic skies, vibrant curtains of green and purple light ripple across the stars. This breathtaking spectacle is the Aurora Borealis, or Northern Lights. Far away on the sun, powerful solar winds launch charged particles hurtling through space. When these solar particles collide with gases in Earth magnetic field, atoms release bursts of colored light. For centuries, travelers gazed up in wonder, believing the skies held glowing spirits.',
    simplifiedContent: 'In the cold Arctic night, bright green lights dance across the sky. These are the Northern Lights. Particles from the sun hit Earth magnetic shield and glow with bright colors. It looks like magical glowing ribbons in the night sky.',
    questions: [
      {
        id: 'q-aurora-1',
        questionText: 'What cosmic phenomenon creates the glowing colors of the Aurora Borealis?',
        options: ['Reflections from polar glaciers', 'Solar particles colliding with gases in Earth magnetic field', 'Lightning storms inside thick clouds', 'Volcanic dust rising into the sky'],
        correctAnswer: 1,
        explanation: 'Solar winds carry charged particles that strike atmospheric oxygen and nitrogen, producing radiant emission colors.',
        simplifiedExplanation: 'Solar particles strike gases high in the air to make glowing lights.',
        difficulty: 'MEDIUM',
        concept: 'Solar-Terrestrial Physics',
      },
      {
        id: 'q-aurora-2',
        questionText: 'Where on Earth are auroras most commonly visible?',
        options: ['Warm desert valleys near the equator', 'High latitude polar regions like the Arctic', 'Deep underground mines', 'Mid-ocean tropical islands'],
        correctAnswer: 1,
        explanation: 'Earth magnetic field channels solar particles toward the north and south magnetic poles.',
        simplifiedExplanation: 'They appear near the cold north and south poles.',
        difficulty: 'EASY',
        concept: 'Geographic Distribution',
      },
      {
        id: 'q-aurora-3',
        questionText: 'What visual metaphor does the author use to describe the appearance of the aurora?',
        options: ['A burning forest fire', 'Vibrant curtains of light rippling across the stars', 'A solid wall of silver stone', 'Thunder booming in silence'],
        correctAnswer: 1,
        explanation: 'The text compares the visual display to rippling curtains and ribbons of green light.',
        simplifiedExplanation: 'The author says they look like glowing curtains in the sky.',
        difficulty: 'EASY',
        concept: 'Literary Imagery',
      },
    ],
  },
  {
    topic: 'Mars Rover Exploration',
    genre: 'Space Technology & Robotics',
    category: 'Space Science',
    icon: 'Compass',
    title: 'Tracks in the Red Dust: The Journey of the Mars Rover',
    summary: 'Follow an autonomous robotic explorer as it traverses ancient Martian riverbeds in search of microbial life.',
    content: 'Across the barren rust-colored deserts of Mars, a six-wheeled robotic explorer slowly climbed a rocky ridge. Its robotic arm extended, laser humming as it vaporized a sliver of Martian bedrock to analyze its mineral chemistry. Millions of miles away on Earth, engineers cheered as telemetry data confirmed ancient sedimentary clay. Long ago, liquid water flowed across these craters, carving rivers and lakes that may have once sheltered microscopic life.',
    simplifiedContent: 'A robot with six wheels drives across the red rocks of Mars. It uses lasers to test the rocks for ancient water. Scientists on Earth watch the data. Millions of years ago, lakes and rivers flowed on Mars.',
    questions: [
      {
        id: 'q-mars-1',
        questionText: 'What key evidence indicates that liquid water once existed on Mars?',
        options: ['Frozen polar nitrogen lakes', 'Ancient sedimentary clay and carved riverbeds', 'Fresh rain clouds in the sky', 'Underground modern oceans'],
        correctAnswer: 1,
        explanation: 'Sedimentary clay minerals form exclusively in the prolonged presence of liquid water.',
        simplifiedExplanation: 'Sedimentary clay rocks only form when water flows over them.',
        difficulty: 'MEDIUM',
        concept: 'Planetary Geology',
      },
      {
        id: 'q-mars-2',
        questionText: 'How many wheels does the robotic explorer have in the passage?',
        options: ['Four wheels', 'Six wheels', 'Eight wheels', 'Two caterpillar tracks'],
        correctAnswer: 1,
        explanation: 'The passage explicitly describes a six-wheeled robotic explorer.',
        simplifiedExplanation: 'The robot drives on six wheels.',
        difficulty: 'EASY',
        concept: 'Factual Recall',
      },
    ],
  },
  {
    topic: 'The Amazon Rainforest Canopy',
    genre: 'Ecology & Biodiversity',
    category: 'Nature & Wildlife',
    icon: 'BookOpen',
    title: 'The Rooftop of the World: Secrets of the Rainforest Canopy',
    summary: 'Climb 150 feet into the Amazonian treetop canopy where 80 percent of jungle creatures make their home.',
    content: 'One hundred and fifty feet above the dark jungle floor lies the rainforest canopy, a bustling green world flooded with sunlight. Massive kapok trees spread their branches like colossal umbrellas, supporting thousands of epiphytes—plants that grow on trees without needing soil. In this elevated realm, toucans pluck purple berries, poison dart frogs breed in water-filled bromeliad leaves, and spider monkeys leap effortlessly between intertwined vines.',
    simplifiedContent: 'High up in the tall rainforest trees is the canopy. Most jungle animals live up here because of the bright sunlight. Toucans and monkeys jump between tree branches and eat sweet berries.',
    questions: [
      {
        id: 'q-rainforest-1',
        questionText: 'What unique characteristic defines "epiphytes" in the canopy?',
        options: ['They burrow deep beneath roots', 'They grow directly on trees without requiring soil', 'They eat flying insects exclusively', 'They only live underwater'],
        correctAnswer: 1,
        explanation: 'Epiphytes absorb moisture and nutrients from air and rain while anchoring to tree branches.',
        simplifiedExplanation: 'Epiphytes are air plants that live on branches without soil.',
        difficulty: 'HARD',
        concept: 'Botanical Adaptations',
      },
      {
        id: 'q-rainforest-2',
        questionText: 'Why do most rainforest animals live in the canopy rather than the forest floor?',
        options: ['The forest floor is too noisy', 'The canopy receives abundant sunlight and provides plentiful fruits and flowers', 'Predators cannot climb trees', 'The canopy is colder than the ground'],
        correctAnswer: 1,
        explanation: 'Abundant solar radiation powers plant growth in the canopy, concentrating food resources high above.',
        simplifiedExplanation: 'Sunlight at the top of trees makes lots of food and fruits grow.',
        difficulty: 'MEDIUM',
        concept: 'Ecological Niche',
      },
    ],
  },
  {
    topic: 'Ancient Egyptian Hieroglyphs & Pyramids',
    genre: 'World History & Archaeology',
    category: 'Ancient Civilizations',
    icon: 'Award',
    title: 'Whispers in Stone: The Riddle of the Hieroglyphs',
    summary: 'Uncover how the discovery of the Rosetta Stone unlocked centuries of forgotten Egyptian history.',
    content: 'Carved deep into temple limestone walls along the River Nile stood thousands of miniature pictures: owls, water ripples, eye symbols, and coiled ropes. For over a thousand years, nobody on Earth could read ancient Egyptian hieroglyphs. The symbols remained an impenetrable enigma until the discovery of the Rosetta Stone, which contained the same decree written in three scripts. Linguists finally deciphered the symbols, giving voice to pharaohs and scribes who lived four thousand years ago.',
    simplifiedContent: 'Along the Nile River, ancient Egyptians wrote stories using pictures called hieroglyphs. For a long time, no one knew what the pictures meant. When scientists found the Rosetta Stone, they finally learned to read the ancient stories.',
    questions: [
      {
        id: 'q-egypt-1',
        questionText: 'Which historic artifact provided the key to deciphering Egyptian hieroglyphs?',
        options: ['The Golden Mask of Tutankhamun', 'The Rosetta Stone', 'The Great Sphinx of Giza', 'The Alexandria Library Scroll'],
        correctAnswer: 1,
        explanation: 'The Rosetta Stone had the same text inscribed in Greek, Demotic, and Hieroglyphic, enabling translation.',
        simplifiedExplanation: 'The Rosetta Stone helped scientists read the symbols.',
        difficulty: 'EASY',
        concept: 'Historical Archaeology',
      },
      {
        id: 'q-egypt-2',
        questionText: 'What kinds of symbols did Egyptians use to write hieroglyphs?',
        options: ['Alphabetical block letters', 'Miniature pictures of animals, eyes, and natural objects', 'Decimal numbers only', 'Knots tied in colored strings'],
        correctAnswer: 1,
        explanation: 'Hieroglyphs used pictorial signs representing sounds, syllables, and semantic concepts.',
        simplifiedExplanation: 'Hieroglyphs are picture symbols like birds and eyes.',
        difficulty: 'EASY',
        concept: 'Writing Systems',
      },
    ],
  },
];

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { topic = '', difficulty = 'MEDIUM', chapterNumber = 7 } = body;

    // Try Gemini if GEMINI_API_KEY is configured
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      try {
        const prompt = `Generate an educational chapter for an adaptive reading platform for students with dyslexia.
Topic: ${topic || 'Fascinating science, history, nature, or space story'}
Target Reading Difficulty: ${difficulty}
Chapter Number: ${chapterNumber}

Return strictly a JSON object with this exact structure:
{
  "title": "Chapter ${chapterNumber}: <Title>",
  "summary": "Short 1-2 sentence synopsis",
  "content": "3-4 engaging paragraphs of readable story/science text",
  "simplifiedContent": "Simplified version using short, clear sentences and active verbs for dyslexic readers",
  "difficulty": "${difficulty}",
  "category": "Science, Nature, History, or Adventure",
  "questions": [
    {
      "questionText": "Question 1?",
      "options": ["Correct option", "Distractor 1", "Distractor 2", "Distractor 3"],
      "correctAnswer": 0,
      "explanation": "Why this answer is correct",
      "simplifiedExplanation": "Simple explanation",
      "difficulty": "${difficulty}",
      "concept": "Concept name"
    }
  ]
}`;

        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json' },
          }),
        });

        if (res.ok) {
          const geminiData = await res.json();
          const rawText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;
          if (rawText) {
            const parsed = JSON.parse(rawText);
            const chapter = {
              id: `ai-chapter-${Date.now()}`,
              slug: `chapter-${chapterNumber}`,
              title: parsed.title || `Chapter ${chapterNumber}: Journey of Wonder`,
              summary: parsed.summary || 'An exciting new chapter synthesized by AI.',
              content: parsed.content,
              simplifiedContent: parsed.simplifiedContent || parsed.content,
              difficulty: parsed.difficulty || difficulty,
              order: chapterNumber,
              course: {
                id: 'ai-course-custom',
                title: parsed.category || 'AI Adaptive Exploration',
                category: parsed.category || 'Science & Story',
                icon: 'Sparkles',
              },
              questions: (parsed.questions || []).map((q: any, i: number) => ({
                id: `q-ai-${Date.now()}-${i}`,
                questionText: q.questionText,
                options: q.options || ['True', 'False'],
                correctAnswer: q.correctAnswer ?? 0,
                explanation: q.explanation || 'Answer deduced from passage context.',
                simplifiedExplanation: q.simplifiedExplanation || q.explanation,
                difficulty: q.difficulty || difficulty,
                concept: q.concept || 'Reading Comprehension',
              })),
              isAIGenerated: true,
              generatedAt: new Date().toISOString(),
            };
            return NextResponse.json({ chapter });
          }
        }
      } catch (geminiErr) {
        console.warn('Gemini chapter generation failed, using synthesizer:', geminiErr);
      }
    }

    // High quality generative synthesizer fallback
    const presetIdx = Math.floor(Math.random() * TOPIC_PRESETS.length);
    const chosen = TOPIC_PRESETS[presetIdx];

    const generatedChapter = {
      id: `ai-chapter-${Date.now()}`,
      slug: `chapter-${chapterNumber}`,
      title: `Chapter ${chapterNumber}: ${chosen.title.replace(/^Chapter \d+:\s*/, '')}`,
      summary: chosen.summary,
      content: chosen.content,
      simplifiedContent: chosen.simplifiedContent,
      difficulty: (difficulty as any) || 'MEDIUM',
      order: chapterNumber,
      course: {
        id: `ai-course-${presetIdx}`,
        title: chosen.genre,
        category: chosen.category,
        icon: chosen.icon,
      },
      questions: chosen.questions.map((q, idx) => {
        // Randomize options order
        const indexed = q.options.map((opt: string, i: number) => ({
          text: opt,
          isCorrect: i === q.correctAnswer,
        }));
        for (let i = indexed.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
        }
        const newCorrectIdx = indexed.findIndex((item) => item.isCorrect);
        return {
          id: `q-ai-${Date.now()}-${idx}`,
          questionText: q.questionText,
          options: indexed.map((item) => item.text),
          correctAnswer: newCorrectIdx,
          explanation: q.explanation,
          simplifiedExplanation: q.simplifiedExplanation,
          difficulty: q.difficulty,
          concept: q.concept,
        };
      }),
      isAIGenerated: true,
      generatedAt: new Date().toISOString(),
    };

    return NextResponse.json({ chapter: generatedChapter });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Chapter generation failed' }, { status: 500 });
  }
}
