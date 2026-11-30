import { NextResponse } from 'next/server';

function shuffleOptions(questions: any[]) {
  return questions.map((q, qIdx) => {
    const indexed = q.options.map((opt: string, i: number) => ({
      text: opt,
      isCorrect: i === q.correctAnswer,
    }));
    for (let i = indexed.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
    }
    const newCorrectIdx = indexed.findIndex((item: any) => item.isCorrect);
    return {
      id: `ai-gen-${Date.now()}-${qIdx + 1}-${Math.random().toString(36).substring(7)}`,
      questionText: q.questionText,
      options: indexed.map((item: any) => item.text),
      correctAnswer: newCorrectIdx,
      explanation: q.explanation,
      simplifiedExplanation: q.simplifiedExplanation,
      difficulty: q.difficulty,
      concept: q.concept,
    };
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { lessonText = '', lessonTitle = '', difficulty = 'MEDIUM' } = body;

    // 1. If Gemini API key is available, generate dynamically from Gemini
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && lessonText) {
      try {
        const prompt = `You are an adaptive AI reading tutor for students with dyslexia.
Given the following lesson text, generate 3 brand-new, unique multiple-choice comprehension questions at ${difficulty} difficulty.
Lesson Title: "${lessonTitle}"
Lesson Text: "${lessonText}"

Return strictly a JSON object with this structure:
{
  "questions": [
    {
      "questionText": "Question text here?",
      "options": ["Correct answer", "Plausible distractor 1", "Plausible distractor 2", "Plausible distractor 3"],
      "correctAnswer": 0,
      "explanation": "Detailed explanation why the correct answer is right.",
      "simplifiedExplanation": "Simple 1-sentence explanation for a dyslexic student.",
      "difficulty": "${difficulty}",
      "concept": "Concept name (e.g. Vocabulary in Context, Inference, Detail Retrieval)"
    }
  ]
}`;

        const geminiRes = await fetch(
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

        if (geminiRes.ok) {
          const geminiData = await geminiRes.json();
          const raw = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;
          if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed.questions) && parsed.questions.length > 0) {
              const randomized = shuffleOptions(parsed.questions);
              return NextResponse.json({
                questions: randomized,
                source: 'gemini-api',
                generatedAt: new Date().toISOString(),
              });
            }
          }
        }
      } catch (geminiErr) {
        console.warn('Gemini question call failed, using multi-bank synthesizer:', geminiErr);
      }
    }

    // 2. Multi-genre contextual synthesizer with randomized questions every time
    const lower = (lessonText + ' ' + lessonTitle).toLowerCase();
    let candidates: any[] = [];

    if (lower.includes('whispering forest') || (lower.includes('leo') && lower.includes('key')) || lower.includes('chapter 1') || lower.includes('lesson-1')) {
      candidates = [
        {
          questionText: 'What shiny object caught Leo’s attention nestled in the moss?',
          options: ['A small silver key', 'A copper wristwatch', 'A glowing glass marble', 'A golden coin'],
          correctAnswer: 0,
          explanation: 'The passage explicitly mentions Leo spotted a small silver key nestled in the moss.',
          simplifiedExplanation: 'Leo found a small silver key in the green moss.',
          difficulty: 'EASY',
          concept: 'Detail Retrieval',
        },
        {
          questionText: 'Where was Leo heading as he walked through the woods?',
          options: ['To the market through the dense forest', 'To an underground cave', 'Climbing a steep mountain', 'Running to catch a train'],
          correctAnswer: 0,
          explanation: 'Leo was walking quietly to the market through the dense green forest.',
          simplifiedExplanation: 'Leo was on his way to the market.',
          difficulty: 'EASY',
          concept: 'Reading Comprehension',
        },
        {
          questionText: 'What does the word "nestled" imply about how the key was situated?',
          options: ['Resting safely and comfortably cushioned in the moss', 'Thrown carelessly into the bushes', 'Jammed violently between sharp rocks', 'Dangling from a high tree branch'],
          correctAnswer: 0,
          explanation: '"Nestled" evokes warmth and safe positioning, like a bird inside a soft nest.',
          simplifiedExplanation: 'Nestled means tucked comfortably into something soft.',
          difficulty: 'MEDIUM',
          concept: 'Contextual Semantics',
        },
        {
          questionText: 'How does Leo walking "quietly" set the mood of the passage?',
          options: ['It creates a calm, mindful atmosphere that helps him notice small details', 'It indicates he is frightened and running away', 'It proves he is late for school', 'It shows the woods are noisy and crowded'],
          correctAnswer: 0,
          explanation: 'Walking quietly emphasizes attentiveness, enabling him to spot the tiny silver key.',
          simplifiedExplanation: 'Being quiet and watchful helps Leo see hidden things.',
          difficulty: 'HARD',
          concept: 'Thematic Tone',
        },
        {
          questionText: 'What kind of sounds filled the morning air around Leo?',
          options: ['Colorful birds singing soft melodies', 'Sirens echoing in the distance', 'Thunder booming in a storm', 'Waves crashing against rocks'],
          correctAnswer: 0,
          explanation: 'High above, colorful birds sang soft melodies as the wind hummed through the leaves.',
          simplifiedExplanation: 'Gentle birds were singing high in the branches.',
          difficulty: 'EASY',
          concept: 'Sensory Detail',
        },
      ];
    } else if (lower.includes('ecosystem') || lower.includes('photosynthesis') || lower.includes('food web') || lower.includes('producer') || lower.includes('consumer') || lower.includes('chapter 2') || lower.includes('lesson-2')) {
      candidates = [
        {
          questionText: 'What role do primary producers play in an ecosystem?',
          options: ['They synthesize organic energy directly from sunlight via photosynthesis', 'They hunt other animals at night', 'They decompose bedrock into sea water', 'They consume oxygen to produce heat'],
          correctAnswer: 0,
          explanation: 'Producers convert abiotic solar energy into chemical energy that fuels all other living organisms.',
          simplifiedExplanation: 'Plants turn sunlight into food for the rest of the ecosystem.',
          difficulty: 'EASY',
          concept: 'Ecosystem Function',
        },
        {
          questionText: 'What happens to the energy as it moves up from plants to herbivores to predators?',
          options: ['Approximately 90 percent is lost as heat and metabolic energy at each level', 'It increases ten times at every level', 'It remains 100 percent identical at all stages', 'It transforms into pure sunlight again'],
          correctAnswer: 0,
          explanation: 'Under the 10% ecological rule, about 90% of energy is spent on respiration and heat loss.',
          simplifiedExplanation: 'Animals use up most of their energy for moving and body heat.',
          difficulty: 'HARD',
          concept: 'Energy Transfer',
        },
        {
          questionText: 'Which organism is a direct example of a primary consumer?',
          options: ['An herbivore that feeds directly on green plants', 'A hawk hunting rodents in a field', 'A mushroom decomposing logs', 'A cactus storing water'],
          correctAnswer: 0,
          explanation: 'Primary consumers feed on primary producers (plants) to obtain their caloric nutrients.',
          simplifiedExplanation: 'Primary consumers are animals that eat plants.',
          difficulty: 'MEDIUM',
          concept: 'Trophic Classification',
        },
        {
          questionText: 'Why is sunlight considered the foundation of terrestrial food webs?',
          options: ['It powers the photosynthetic process that generates almost all plant biomass', 'It prevents all plant diseases', 'It pulls water directly from clouds', 'It provides warmth only during nighttime'],
          correctAnswer: 0,
          explanation: 'Solar radiation provides the initial radiant energy that plants convert into biological sugars.',
          simplifiedExplanation: 'Sunlight gives plants the energy they need to grow and make food.',
          difficulty: 'EASY',
          concept: 'Energy Origin',
        },
      ];
    } else if (lower.includes('coral') || lower.includes('polyps') || lower.includes('bioluminescence') || lower.includes('chapter 3') || lower.includes('lesson-3')) {
      candidates = [
        {
          questionText: 'What biochemical adaptation allows twilight-zone creatures to glow in the deep ocean?',
          options: ['Bioluminescence', 'Photosynthesis', 'Solar reflection', 'Electric shocks'],
          correctAnswer: 0,
          explanation: 'Bioluminescence is the biochemical generation of light produced by specialized deep-sea organisms.',
          simplifiedExplanation: 'Bioluminescence is when animals make their own glowing light.',
          difficulty: 'EASY',
          concept: 'Marine Biology',
        },
        {
          questionText: 'What are corals biologically classified as?',
          options: ['Colonies of tiny invertebrate animals called polyps', 'Hardened volcanic salt formations', 'Sculpted deep-sea rocks', 'Pressed ocean algae'],
          correctAnswer: 0,
          explanation: 'Corals are living marine invertebrates that build limestone skeletons in colonies.',
          simplifiedExplanation: 'Corals are living colonies made by tiny sea polyps.',
          difficulty: 'MEDIUM',
          concept: 'Biological Taxonomy',
        },
        {
          questionText: 'Why are coral reef ecosystems often described as "underwater cities"?',
          options: ['They provide shelter, food, and complex habitats for millions of species', 'They have straight paved roads and lights', 'Humans constructed them with cement blocks', 'They only exist near harbor cities'],
          correctAnswer: 0,
          explanation: 'Reefs support approximately 25% of all marine life, offering complex structural niches.',
          simplifiedExplanation: 'Coral reefs give shelter and food to millions of different fish.',
          difficulty: 'MEDIUM',
          concept: 'Metaphorical Inference',
        },
      ];
    } else if (lower.includes('telescope') || lower.includes('observatory') || lower.includes('constellation') || (lower.includes('maya') && lower.includes('star')) || lower.includes('chapter 4') || lower.includes('lesson-4')) {
      candidates = [
        {
          questionText: 'What shape did the newly discovered cluster of blue stars form in the night sky?',
          options: ['A soaring falcon', 'A coiled dragon', 'A silver key', 'A circular crown'],
          correctAnswer: 0,
          explanation: 'The passage mentions Maya spotted an uncharted constellation resembling a soaring falcon.',
          simplifiedExplanation: 'The stars formed the shape of a soaring falcon.',
          difficulty: 'EASY',
          concept: 'Factual Recall',
        },
        {
          questionText: 'Why does observing distant starlight mean looking into the past?',
          options: ['Light travels across immense cosmic distances and takes years to reach our eyes', 'Telescopes can rewind historical time', 'Stars only emit light after they have died', 'Starlight reflects off historical mirrors'],
          correctAnswer: 0,
          explanation: 'Because light moves at 300,000 km/s across light-years, the photons observed tonight left stars long ago.',
          simplifiedExplanation: 'Light takes a very long time to travel across space to reach Earth.',
          difficulty: 'HARD',
          concept: 'Astrophysics',
        },
        {
          questionText: 'Where was the observatory dome located in the story?',
          options: ['At the summit of Mount Silver', 'Inside a deep underground cave', 'On an island in the Pacific', 'On the roof of a city library'],
          correctAnswer: 0,
          explanation: 'The observatory was built high atop the summit of Mount Silver for clear atmospheric viewing.',
          simplifiedExplanation: 'It was built high on top of Mount Silver.',
          difficulty: 'EASY',
          concept: 'Setting Recall',
        },
      ];
    } else if (lower.includes('clock') || lower.includes('pendulum') || (lower.includes('anton') && lower.includes('gear')) || lower.includes('chronometer') || lower.includes('chapter 5') || lower.includes('lesson-5')) {
      candidates = [
        {
          questionText: 'What physical energy does a clock pendulum convert into steady ticking intervals?',
          options: ['Gravitational potential energy', 'Chemical battery energy', 'Nuclear thermal energy', 'Solar magnetic radiation'],
          correctAnswer: 0,
          explanation: 'A swinging pendulum converts potential energy into kinetic motion to regulate clock gears.',
          simplifiedExplanation: 'The pendulum uses gravity to swing and count seconds.',
          difficulty: 'HARD',
          concept: 'Physics of Motion',
        },
        {
          questionText: 'How did precise mechanical timekeeping historically assist ocean navigators?',
          options: ['It allowed sailors to calculate longitude and track their position across open oceans', 'It helped them paddle the boat faster', 'It scared away dangerous sea creatures', 'It predicted wind storms automatically'],
          correctAnswer: 0,
          explanation: 'Accurate marine chronometers enabled navigators to determine longitude at sea by comparing local solar time to Greenwich time.',
          simplifiedExplanation: 'Accurate clocks helped sailors find their location at sea.',
          difficulty: 'MEDIUM',
          concept: 'Historical Technology',
        },
        {
          questionText: 'What metal were the interlocking clock cogs made of in Anton’s workshop?',
          options: ['Golden brass', 'Soft clay', 'Pure silver', 'Cast iron'],
          correctAnswer: 0,
          explanation: 'The story mentions golden brass cogs with precisely carved interlocking teeth.',
          simplifiedExplanation: 'The gears were made of golden brass.',
          difficulty: 'EASY',
          concept: 'Detail Recognition',
        },
      ];
    } else if (lower.includes('volcano') || lower.includes('tectonic') || lower.includes('magma') || lower.includes('crust') || lower.includes('chapter 6') || lower.includes('lesson-6')) {
      candidates = [
        {
          questionText: 'What are the gigantic moving pieces of Earth’s crust called?',
          options: ['Tectonic plates', 'Continental rafts', 'Granite boulders', 'Mantle rocks'],
          correctAnswer: 0,
          explanation: 'Earth’s lithosphere is divided into large moving segments known as tectonic plates.',
          simplifiedExplanation: 'The moving pieces of Earth crust are tectonic plates.',
          difficulty: 'EASY',
          concept: 'Earth Geology',
        },
        {
          questionText: 'What long-term ecological benefit does volcanic ash provide to the surrounding land?',
          options: ['It deposits vital minerals that create highly fertile soil', 'It permanently cools the regional climate', 'It turns all stones into fresh water', 'It stops all future seismic activity'],
          correctAnswer: 0,
          explanation: 'Volcanic ash contains phosphorus, potassium, and trace minerals that enrich farming soils.',
          simplifiedExplanation: 'Volcanic ash makes the soil very rich and fertile for plants.',
          difficulty: 'MEDIUM',
          concept: 'Ecological Regeneration',
        },
        {
          questionText: 'Where does molten magma form before erupting onto the surface?',
          options: ['In the semi-liquid upper mantle and crust beneath the surface', 'Inside deep ocean waves', 'From frozen mountain snow', 'From lightning striking sand'],
          correctAnswer: 0,
          explanation: 'Magma forms from molten rock in the upper mantle and crust before escaping through volcanic vents.',
          simplifiedExplanation: 'Magma comes from hot melted rock deep under the ground.',
          difficulty: 'EASY',
          concept: 'Geophysical Processes',
        },
      ];
    } else if (lower.includes('canopy') || lower.includes('rainforest') || lower.includes('chapter 7')) {
      candidates = [
        {
          questionText: 'What layer of the rainforest absorbs over 80 percent of all sunlight?',
          options: ['The high rainforest canopy', 'The dark forest floor', 'Underground riverbeds', 'The mountain summit above'],
          correctAnswer: 0,
          explanation: 'The dense umbrella of canopy branches intercepts more than eighty percent of available solar energy.',
          simplifiedExplanation: 'The high tree canopy absorbs most of the sunlight.',
          difficulty: 'EASY',
          concept: 'Rainforest Ecology',
        },
        {
          questionText: 'Why do many rainforest animals spend their entire lives in the high canopy?',
          options: ['The canopy provides abundant fruit, flowers, rainwater pools, and safety from ground predators', 'They are afraid of ocean water', 'The forest floor lacks oxygen', 'They cannot tolerate any sunshine'],
          correctAnswer: 0,
          explanation: 'The canopy contains rich biodiversity, nesting pockets, and abundant fruit supplies.',
          simplifiedExplanation: 'High tree branches offer plenty of food, water, and safety.',
          difficulty: 'MEDIUM',
          concept: 'Animal Adaptations',
        },
        {
          questionText: 'How do epiphytes (air plants) survive high in tree branches without soil roots?',
          options: ['By absorbing water and nutrients directly from humid air and rainfall', 'By eating insects like Venus flytraps', 'By growing roots hundreds of feet down into the earth', 'By converting bark directly into stone'],
          correctAnswer: 0,
          explanation: 'Epiphytes rely on aerial roots and leaf cups that collect moisture and organic dust from the humid air.',
          simplifiedExplanation: 'Air plants drink rain and mist straight from the humid air.',
          difficulty: 'HARD',
          concept: 'Botanical Survival',
        },
      ];
    } else if (lower.includes('aurora') || lower.includes('arctic') || lower.includes('northern lights') || lower.includes('chapter 8')) {
      candidates = [
        {
          questionText: 'What causes the glowing green and purple curtains of the Northern Lights?',
          options: ['Solar particles colliding with atmospheric gases in Earth’s magnetic field', 'Reflections from polar glaciers and icebergs', 'Lightning storms inside thick clouds', 'Volcanic dust rising into the sky'],
          correctAnswer: 0,
          explanation: 'Charged solar particles collide with atmospheric oxygen and nitrogen, producing radiant light photons.',
          simplifiedExplanation: 'Particles from the sun hit Earth’s air shield and glow with bright colors.',
          difficulty: 'EASY',
          concept: 'Space Science',
        },
        {
          questionText: 'Which planet-wide feature shields Earth by deflecting intense solar winds toward the polar regions?',
          options: ['Earth’s magnetic field (magnetosphere)', 'The ozone layer over the equator', 'The frozen Arctic ocean surface', 'The ring of volcanoes'],
          correctAnswer: 0,
          explanation: 'The magnetosphere deflects solar particles around Earth, funneling them toward the magnetic poles.',
          simplifiedExplanation: 'Earth’s magnetic shield steers solar particles toward the North and South poles.',
          difficulty: 'MEDIUM',
          concept: 'Geomagnetism',
        },
        {
          questionText: 'Why do auroras appear in different colors, such as emerald green and crimson purple?',
          options: ['Different atmospheric gases (oxygen and nitrogen) emit distinct light wavelengths when struck', 'The sun changes color every hour', 'Polar ice reflects varying ocean depths', 'Airplanes shine colored spotlights on the sky'],
          correctAnswer: 0,
          explanation: 'Oxygen atoms release green and red wavelengths, while nitrogen molecules emit deep violet and blue.',
          simplifiedExplanation: 'Different air gases glow with different colors when solar particles touch them.',
          difficulty: 'HARD',
          concept: 'Atomic Emission Spectrum',
        },
      ];
    } else {
      // Universal dynamic questions for any custom AI-generated chapter
      const sentences = lessonText
        .split(/(?<=[.!?])\s+/)
        .map((s: string) => s.trim())
        .filter((s: string) => s.length > 20);

      const snippet = sentences[0] || lessonTitle;
      const snippet2 = sentences[1] || snippet;

      candidates = [
        {
          questionText: `What is the central focus explored in "${lessonTitle || 'the lesson'}"?`,
          options: [
            `Understanding how "${snippet.slice(0, 65)}..." reveals key discoveries`,
            'Describing why explorers should avoid asking questions',
            'Listing prices of modern goods in distant markets',
            'Explaining how to construct heavy industrial factories',
          ],
          correctAnswer: 0,
          explanation: `The passage explores this core theme: "${snippet}".`,
          simplifiedExplanation: 'The passage explores key discoveries in nature and science.',
          difficulty: 'EASY',
          concept: 'Main Idea & Focus',
        },
        {
          questionText: 'Based on the passage, what key insight is emphasized?',
          options: [
            `That "${snippet2.slice(0, 65)}..." is an essential principle to understand`,
            'That careful observation is completely useless in science',
            'That all scientific concepts can be understood without reading',
            'That stories should avoid having any factual meaning',
          ],
          correctAnswer: 0,
          explanation: 'The context highlights how structured evidence supports deeper understanding.',
          simplifiedExplanation: 'Watching closely and understanding how things work helps us learn.',
          difficulty: 'MEDIUM',
          concept: 'Inference & Comprehension',
        },
        {
          questionText: 'Which conclusion is best supported by the evidence in this text?',
          options: [
            'Interacting components and careful investigation reveal the deeper workings of the world',
            'All events happen purely by random coincidence without natural laws',
            'Reading about science prevents students from asking good questions',
            'Traveling into nature causes all technology to stop functioning',
          ],
          correctAnswer: 0,
          explanation: 'The interconnected evidence demonstrates that structured patterns govern the topic.',
          simplifiedExplanation: 'How things connect and work together helps explain the big idea.',
          difficulty: 'HARD',
          concept: 'Evidence Analysis',
        },
      ];
    }

    // Pick 3-4 questions randomly, shuffle their order, and randomize their options
    const shuffledPool = [...candidates].sort(() => Math.random() - 0.5);
    const selected = shuffledPool.slice(0, 3);
    const formatted = shuffleOptions(selected);

    return NextResponse.json({
      questions: formatted,
      source: 'adaptive-synthesizer',
      generatedAt: new Date().toISOString(),
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Generation failed' }, { status: 500 });
  }
}
