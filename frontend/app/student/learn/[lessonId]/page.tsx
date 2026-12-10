'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Navbar } from '../../../../components/Navbar';
import { AccessibilityToolbar } from '../../../../components/AccessibilityToolbar';
import { SHAPVisualizer } from '../../../../components/SHAPVisualizer';
import { useAccessibility } from '../../../../context/AccessibilityContext';
import { useAuth } from '../../../../context/AuthContext';
import { apiClient } from '../../../../lib/apiClient';
import {
  evaluateReading,
  ReadingAssessmentResult,
} from '../../../../lib/speechAssessment';
import {
  Volume2,
  Pause,
  Square,
  Sparkles,
  BookOpen,
  HelpCircle,
  CheckCircle2,
  XCircle,
  ArrowRight,
  ChevronLeft,
  ChevronUp,
  ChevronDown,
  Loader2,
  Eye,
  Mic,
  AlertCircle,
  RefreshCw,
  ShieldCheck,
  Sliders,
} from 'lucide-react';

interface VocabInfo {
  word: string;
  simpleDefinition: string;
  syllableBreakdown?: string;
  exampleSentence?: string;
  pronunciationHint?: string;
}

export default function DyslexiaReadingStudioPage() {
  const params = useParams();
  const router = useRouter();
  const lessonId = (params?.lessonId as string) || 'lesson-1';
  const { settings, updateSettings } = useAccessibility();
  const { user, isAuthenticated } = useAuth();
  const studentId = user?.studentId || user?.id;

  // Lesson & Quiz State
  const [lesson, setLesson] = useState<any>(null);
  const [allLessons, setAllLessons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [isSimplified, setIsSimplified] = useState(false);
  const [simplifying, setSimplifying] = useState(false);
  const [simplifiedText, setSimplifiedText] = useState<string | null>(null);

  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [chosenOption, setChosenOption] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [hintText, setHintText] = useState<string | null>(null);
  const [loadingHint, setLoadingHint] = useState(false);
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  const [retryCount, setRetryCount] = useState(0);
  const [scoreStats, setScoreStats] = useState({ correct: 0, total: 0 });
  const [showQuiz, setShowQuiz] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [generatingQuestions, setGeneratingQuestions] = useState(false);

  // Personalized Feedback & Next Adaptive Recommendation on completion
  const [personalizedFeedback, setPersonalizedFeedback] = useState<string | null>(null);
  const [nextRecommendation, setNextRecommendation] = useState<any>(null);

  // Studio quick controls drawer & Paragraph/Line focus
  const [showStudioControls, setShowStudioControls] = useState(true);
  const [focusedParagraphIdx, setFocusedParagraphIdx] = useState<number>(0);

  // Vocabulary Explainer State
  const [selectedVocab, setSelectedVocab] = useState<VocabInfo | null>(null);
  const [loadingVocab, setLoadingVocab] = useState(false);

  // Synchronized TTS Karaoke State
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [activeWordIndex, setActiveWordIndex] = useState<number | null>(null);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Oral Reading Fluency + Informed Consent State
  const [isRecording, setIsRecording] = useState(false);
  const [spokenTranscript, setSpokenTranscript] = useState('');
  const [oralResult, setOralResult] = useState<ReadingAssessmentResult | null>(null);
  const [recordingError, setRecordingError] = useState<string | null>(null);
  const [speechConsentGranted, setSpeechConsentGranted] = useState(false);
  const [showConsentPrompt, setShowConsentPrompt] = useState(false);
  const [savingOralSession, setSavingOralSession] = useState(false);
  const [oralSavedMsg, setOralSavedMsg] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const isRecordingRef = useRef(false);
  const recStartTimeRef = useRef<number>(0);
  const finalTranscriptRef = useRef<string>('');
  const studyStartMsRef = useRef<number>(Date.now());

  // Fetch Lesson from Express/MongoDB backend
  useEffect(() => {
    const fetchLessonData = async () => {
      setLoading(true);
      setLoadError(null);
      try {
        const [found, catalog] = await Promise.all([
          apiClient.getLesson(lessonId, studentId),
          apiClient.getLessons('limit=50'),
        ]);
        setLesson(found);
        setAllLessons(Array.isArray(catalog?.data) ? catalog.data : []);
        if (found.simplifiedContent) {
          setSimplifiedText(found.simplifiedContent);
        }
        if (studentId) {
          try {
            const ov = await apiClient.getStudentOverview(studentId);
            setSpeechConsentGranted(Boolean(ov?.student?.speechRecognitionConsent));
          } catch {
            // Ignore secondary overview check
          }
        }
      } catch (err: any) {
        setLoadError(err.message || 'Unable to load chapter from server.');
      } finally {
        setLoading(false);
      }
    };
    fetchLessonData();

    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (timerRef.current) clearInterval(timerRef.current);
      if (recognitionRef.current) {
        isRecordingRef.current = false;
        try {
          recognitionRef.current.stop();
        } catch {}
      }
    };
  }, [lessonId, studentId]);

  const activeContent: string = isSimplified && simplifiedText ? simplifiedText : lesson?.content || '';
  const paragraphs = useMemo(
    () =>
      activeContent
        .split(/\n+/)
        .map((p) => p.trim())
        .filter(Boolean),
    [activeContent]
  );

  // Build paragraph-grouped words with global sequential index for karaoke sync
  const { words, paragraphTokens } = useMemo(() => {
    let globalIdx = 0;
    const flatWords: string[] = [];
    const grouped = paragraphs.map((para) => {
      const tokens = para.split(/\s+/).filter(Boolean);
      return tokens.map((token) => {
        const idx = globalIdx++;
        flatWords.push(token);
        return { token, idx };
      });
    });
    return { words: flatWords, paragraphTokens: grouped };
  }, [paragraphs]);

  // Synchronized TTS
  const handleSpeak = () => {
    setSpeechError(null);
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSpeechError('Text-to-Speech is not supported by this browser.');
      return;
    }

    if (isSpeaking && isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      return;
    }
    if (isSpeaking && !isPaused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
      return;
    }

    window.speechSynthesis.cancel();
    if (timerRef.current) clearInterval(timerRef.current);

    const text = activeContent;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = settings.readingSpeed || 1.0;

    let currentCharBoundary = 0;
    let boundaryTriggered = false;
    const charOffsets: number[] = [];
    let runningPos = 0;
    for (const w of words) {
      const foundPos = text.indexOf(w, runningPos);
      const pos = foundPos !== -1 ? foundPos : runningPos;
      charOffsets.push(pos);
      runningPos = pos + w.length;
    }

    utterance.onboundary = (event: any) => {
      boundaryTriggered = true;
      if (event.name === 'word') {
        currentCharBoundary = event.charIndex;
        let idx = 0;
        for (let i = 0; i < charOffsets.length; i++) {
          if (charOffsets[i] <= currentCharBoundary + 2) idx = i;
          else break;
        }
        setActiveWordIndex(idx);
      }
    };

    const startTime = Date.now();
    const estimatedMsPerWord = Math.round(375 / (settings.readingSpeed || 1.0));
    timerRef.current = setInterval(() => {
      if (!boundaryTriggered && !window.speechSynthesis.paused) {
        const elapsed = Date.now() - startTime;
        const wordPos = Math.min(words.length - 1, Math.floor(elapsed / estimatedMsPerWord));
        setActiveWordIndex(wordPos);
      }
    }, 100);

    utterance.onend = () => {
      setIsSpeaking(false);
      setIsPaused(false);
      setActiveWordIndex(null);
      if (timerRef.current) clearInterval(timerRef.current);
    };

    utterance.onerror = () => {
      setIsSpeaking(false);
      setIsPaused(false);
      setActiveWordIndex(null);
      if (timerRef.current) clearInterval(timerRef.current);
    };

    setIsSpeaking(true);
    setIsPaused(false);
    setActiveWordIndex(0);
    window.speechSynthesis.speak(utterance);
  };

  const handleStopSpeaking = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (timerRef.current) clearInterval(timerRef.current);
    setIsSpeaking(false);
    setIsPaused(false);
    setActiveWordIndex(null);
  };

  const handleSpeakWord = (rawWord: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const clean = rawWord.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"']/g, '');
    if (!clean) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(clean);
    u.rate = Math.max(0.7, (settings.readingSpeed || 1.0) - 0.1);
    window.speechSynthesis.speak(u);
  };

  const handleExplainWord = async (rawWord: string, contextSentence: string) => {
    const clean = rawWord.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"']/g, '');
    if (!clean || clean.length < 2) return;
    handleSpeakWord(clean);

    // Check local glossary first for instant response
    const glossaryMatch = (lesson?.vocabularyGlossary || []).find(
      (g: any) => (g.word || g.term)?.toLowerCase() === clean.toLowerCase()
    );
    if (glossaryMatch) {
      setSelectedVocab({
        word: glossaryMatch.word || glossaryMatch.term,
        simpleDefinition: glossaryMatch.simpleDefinition,
        exampleSentence: glossaryMatch.exampleSentence || glossaryMatch.example,
      });
      return;
    }

    setLoadingVocab(true);
    try {
      const res = await apiClient.explainVocabulary({
        word: clean,
        contextSentence,
        studentId,
      });
      setSelectedVocab({
        word: res.word || res.term || clean,
        simpleDefinition: res.simpleDefinition,
        syllableBreakdown: res.syllableBreakdown,
        exampleSentence: res.exampleSentence,
        pronunciationHint: res.pronunciationHint || res.memoryTip,
      });
    } catch {
      setSelectedVocab({
        word: clean,
        simpleDefinition: 'Tap Read Aloud above to practice hearing this word in sentence context.',
      });
    } finally {
      setLoadingVocab(false);
    }
  };

  // AI Simplification
  const handleToggleSimplify = async () => {
    if (!isSimplified && !simplifiedText && lesson?.content) {
      setSimplifying(true);
      try {
        const res = await apiClient.simplifyText({
          text: lesson.content,
          readingLevel: 'elementary',
          studentId,
        });
        setSimplifiedText(res.simplifiedText);
      } catch {
        // Leave original text intact if unavailable
      } finally {
        setSimplifying(false);
      }
    }
    setIsSimplified(!isSimplified);
    handleStopSpeaking();
  };

  // Oral Reading Fluency Recording (requires explicit informed consent)
  const beginSpeechRecording = () => {
    setRecordingError(null);
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      setRecordingError(
        'Microphone speech recognition requires a Chromium-based browser (Chrome or Edge). You can still use Audio playback and comprehension questions.'
      );
      return;
    }

    handleStopSpeaking();
    setOralResult(null);
    setOralSavedMsg(null);
    setSpokenTranscript('');
    finalTranscriptRef.current = '';
    recStartTimeRef.current = Date.now();

    try {
      const recognition = new SpeechRec();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const text = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscriptRef.current += text + ' ';
          } else {
            interim += text;
          }
        }
        setSpokenTranscript((finalTranscriptRef.current + interim).trim());
      };

      recognition.onerror = (event: any) => {
        if (event.error === 'not-allowed') {
          setRecordingError('Microphone permission denied. Please enable mic access to use oral fluency evaluation.');
          isRecordingRef.current = false;
          setIsRecording(false);
        } else if (event.error === 'audio-capture') {
          setRecordingError('No working microphone was detected on this device.');
          isRecordingRef.current = false;
          setIsRecording(false);
        }
      };

      recognition.onend = () => {
        if (isRecordingRef.current) {
          try {
            recognition.start();
          } catch {
            isRecordingRef.current = false;
            setIsRecording(false);
          }
        }
      };

      recognitionRef.current = recognition;
      isRecordingRef.current = true;
      setIsRecording(true);
      recognition.start();
    } catch (err: any) {
      setRecordingError(err.message || 'Could not start speech recognition.');
      setIsRecording(false);
    }
  };

  const handleMicClick = () => {
    if (isRecording) {
      stopRecordingAndEvaluate();
      return;
    }
    if (!speechConsentGranted) {
      setShowConsentPrompt(true);
      return;
    }
    beginSpeechRecording();
  };

  const handleAcceptSpeechConsent = async () => {
    setSpeechConsentGranted(true);
    setShowConsentPrompt(false);
    if (isAuthenticated && studentId) {
      try {
        await apiClient.updateConsent({ speechRecognitionConsent: true });
      } catch {}
    }
    beginSpeechRecording();
  };

  const stopRecordingAndEvaluate = async () => {
    isRecordingRef.current = false;
    setIsRecording(false);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }

    const durSec = Math.max(1, (Date.now() - recStartTimeRef.current) / 1000);
    const spoken = (finalTranscriptRef.current + ' ' + spokenTranscript).trim();
    const res = evaluateReading(words, spoken, durSec);
    setOralResult(res);

    if (isAuthenticated && studentId && (lesson?.id || lesson?._id)) {
      setSavingOralSession(true);
      try {
        await apiClient.recordReadingSession({
          studentId,
          lessonId: String(lesson.id || lesson._id),
          modalityUsed: isSpeaking ? 'AUDIO_TEXT' : 'HIGHLIGHTED_TEXT',
          readingSpeed: settings.readingSpeed,
          pageTint: settings.pageTint,
          simplifiedModeUsed: isSimplified,
          lineFocusUsed: settings.lineFocus,
          durationSeconds: Math.round(durSec),
          wordsTotal: res.totalWords,
          wordsMatched: res.matchedCount,
          oralAccuracy: res.accuracy,
          wordsPerMinute: res.wordsPerMinute,
          missedWords: res.missedWords.slice(0, 20),
          speechConsentGiven: true,
          completed: false,
        });
        setOralSavedMsg('Fluency score synced to MongoDB (raw audio never uploaded).');
      } catch (err: any) {
        setOralSavedMsg(err.message || 'Could not sync fluency metrics.');
      } finally {
        setSavingOralSession(false);
      }
    }
  };

  // Quiz Handlers
  const currentQuestions = lesson?.questions || [];
  const currentQ = currentQuestions[currentQIndex];

  const handleSubmitAnswer = async () => {
    if (chosenOption === null || !currentQ) return;

    const correctIdx = currentQ.correctAnswer ?? currentQ.correctOption ?? 0;
    const correct = chosenOption === correctIdx;
    const responseTimeMs = Math.max(500, Date.now() - questionStartTime);

    setIsCorrect(correct);
    setIsSubmitted(true);

    if (!correct) {
      setRetryCount((r) => r + 1);
      if (isAuthenticated && studentId) {
        try {
          const hint = await apiClient.generateHint({
            questionText: currentQ.questionText,
            concept: lesson.title,
            errorCount: retryCount + 1,
            studentId,
          });
          setHintText(hint.hintText);
        } catch {
          setHintText(currentQ.hintText || 'Re-read the highlighted paragraph carefully.');
        }
      } else {
        setHintText(currentQ.hintText || 'Re-read the passage carefully.');
      }
    } else {
      setScoreStats((prev) => ({ correct: prev.correct + 1, total: prev.total + 1 }));
    }

    if (isAuthenticated && studentId && (lesson?.id || lesson?._id) && (currentQ?.id || currentQ?._id)) {
      try {
        await apiClient.submitAttempt({
          studentId,
          lessonId: String(lesson.id || lesson._id),
          questionId: String(currentQ.id || currentQ._id),
          chosenOption,
          isCorrect: correct,
          responseTimeMs,
          modalityUsed: isSpeaking ? 'AUDIO_TEXT' : settings.highlightReading ? 'HIGHLIGHTED_TEXT' : 'TEXT',
          hintUsed: Boolean(hintText),
          retryCount,
          engineType: 'ML_ADAPTIVE',
        });
      } catch {
        // Do not block UI progression
      }
    }
  };

  const handleNextQuestion = async () => {
    if (currentQIndex < currentQuestions.length - 1) {
      setCurrentQIndex((i) => i + 1);
      setChosenOption(null);
      setIsSubmitted(false);
      setIsCorrect(false);
      setHintText(null);
      setQuestionStartTime(Date.now());
      setRetryCount(0);
    } else {
      setIsComplete(true);
      const quizAccuracy =
        currentQuestions.length > 0
          ? Math.round((scoreStats.correct / currentQuestions.length) * 100)
          : 80;
      const totalReadSeconds = Math.max(10, Math.round((Date.now() - studyStartMsRef.current) / 1000));

      if (isAuthenticated && studentId && (lesson?.id || lesson?._id)) {
        try {
          const sessionRes = await apiClient.recordReadingSession({
            studentId,
            lessonId: String(lesson.id || lesson._id),
            modalityUsed: isSpeaking ? 'AUDIO_TEXT' : 'HIGHLIGHTED_TEXT',
            readingSpeed: settings.readingSpeed,
            pageTint: settings.pageTint,
            simplifiedModeUsed: isSimplified,
            lineFocusUsed: settings.lineFocus,
            durationSeconds: totalReadSeconds,
            oralAccuracy: oralResult?.accuracy,
            wordsPerMinute: oralResult?.wordsPerMinute,
            speechConsentGiven: speechConsentGranted,
            completed: true,
            engineType: 'ML_ADAPTIVE',
          });
          const [fb, rec] = await Promise.all([
            apiClient.generateFeedback({
              accuracy: quizAccuracy,
              oralAccuracy: oralResult?.accuracy,
              difficulty: lesson.difficulty || 'MEDIUM',
              studentId,
            }),
            sessionRes?.recommendation
              ? Promise.resolve(sessionRes.recommendation)
              : apiClient.getRecommendation(studentId, 'ML_ADAPTIVE'),
          ]);
          setPersonalizedFeedback(fb.feedbackText || fb.feedback || null);
          setNextRecommendation(rec);
        } catch {
          // Graceful non-blocking completion
        }
      }
    }
  };

  const handleRefreshQuestions = async () => {
    if (!isAuthenticated || !lesson?.content) return;
    setGeneratingQuestions(true);
    try {
      const res = await apiClient.generateQuestions({
        lessonId: String(lesson.id || lesson._id),
        lessonText: lesson.content,
        lessonTitle: lesson.title,
        difficulty: lesson.difficulty || 'MEDIUM',
        studentId,
      });
      if (Array.isArray(res?.questions) && res.questions.length > 0) {
        setLesson((prev: any) => ({ ...prev, questions: res.questions }));
        setCurrentQIndex(0);
        setChosenOption(null);
        setIsSubmitted(false);
        setHintText(null);
        setScoreStats({ correct: 0, total: 0 });
        setIsComplete(false);
      }
    } finally {
      setGeneratingQuestions(false);
    }
  };

  // Comfort & Typography classes
  const getTintClass = () => {
    switch (settings.pageTint) {
      case 'cream':
        return 'bg-[#FDF6E3] text-[#1E1B18] border-[#EAE0C8]';
      case 'sage':
        return 'bg-[#EFF6EE] text-[#1A2E22] border-[#CDE0CC]';
      case 'blue':
        return 'bg-[#EDF5FA] text-[#14253D] border-[#C9DCEB]';
      case 'night':
        return 'bg-[#0E142B] text-[#FAF7F0] border-[#24315E]';
      default:
        return 'bg-white dark:bg-navy-900 text-navy-900 dark:text-ivory-100 border-ivory-300 dark:border-navy-700';
    }
  };

  const getFontClass = () => {
    if (settings.fontFamily === 'OpenDyslexic') return 'font-opendyslexic';
    if (settings.fontFamily === 'Lexend') return 'font-lexend';
    if (settings.fontFamily === 'Inter') return 'font-sans';
    return 'font-sans';
  };

  const getSizeClass = () => {
    if (settings.fontSize === 'small') return 'text-base';
    if (settings.fontSize === 'large') return 'text-xl';
    if (settings.fontSize === 'extra-large') return 'text-2xl';
    return 'text-lg';
  };

  const getLetterClass = () => {
    if (settings.letterSpacing === 'wide') return 'letter-spacing-wide';
    if (settings.letterSpacing === 'extra-wide') return 'letter-spacing-extra-wide';
    return '';
  };

  const getWordSpacingClass = () => {
    if (settings.wordSpacing === 'wide') return 'word-spacing-wide';
    if (settings.wordSpacing === 'extra-wide') return 'word-spacing-extra-wide';
    return '';
  };

  const getLineSpacingClass = () => {
    if (settings.lineSpacing === 'comfortable') return 'line-spacing-comfortable';
    if (settings.lineSpacing === 'large') return 'line-spacing-large';
    return 'leading-relaxed';
  };

  const getWidthClass = () => {
    if (settings.readingWidth === 'narrow') return 'reading-width-narrow';
    if (settings.readingWidth === 'wide') return 'reading-width-wide';
    return 'reading-width-comfortable';
  };

  // Next uncompleted lesson in catalog
  const currentIdxInCatalog = allLessons.findIndex(
    (l) => String(l.id || l._id) === String(lesson?.id || lesson?._id) || l.slug === lessonId
  );
  const nextChapter =
    currentIdxInCatalog >= 0 && currentIdxInCatalog + 1 < allLessons.length
      ? allLessons[currentIdxInCatalog + 1]
      : allLessons[0];

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-ivory-100 dark:bg-navy-950">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-12 gap-3 text-slate-500">
          <Loader2 className="w-8 h-8 animate-spin text-brand-600" />
          <p className="text-sm font-bold">Loading Dyslexia-First Reading Studio...</p>
        </div>
      </div>
    );
  }

  if (loadError || !lesson) {
    return (
      <div className="min-h-screen flex flex-col bg-ivory-100 dark:bg-navy-950">
        <Navbar />
        <div className="flex-1 max-w-xl mx-auto p-12 flex flex-col items-center justify-center text-center gap-4">
          <AlertCircle className="w-10 h-10 text-red-500" />
          <h1 className="font-display text-2xl font-bold">Could not open chapter</h1>
          <p className="text-sm text-slate-500">{loadError || 'Chapter not found.'}</p>
          <Link href="/student" className="px-5 py-2.5 rounded-xl bg-brand-600 text-white text-xs font-bold">
            Return to Student Portal
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-ivory-100 dark:bg-navy-950 text-navy-900 dark:text-ivory-100 pb-24">
      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Top Studio Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/student"
              className="p-2 rounded-xl bg-white dark:bg-navy-900 border border-ivory-300 dark:border-navy-700 hover:border-brand-500"
            >
              <ChevronLeft className="w-5 h-5" />
            </Link>
            <div>
              <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500">
                <span className="text-brand-600">{lesson.course?.title || 'Adaptive Reading'}</span>
                <span>·</span>
                <span className="uppercase">{lesson.difficulty}</span>
              </div>
              <h1 className="font-display text-xl sm:text-2xl font-bold">{lesson.title}</h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowStudioControls(!showStudioControls)}
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-navy-900 border border-ivory-300 dark:border-navy-700 text-xs font-bold flex items-center gap-1.5"
            >
              <Sliders className="w-3.5 h-3.5 text-brand-600" />
              Reading Comfort
            </button>

            <button
              type="button"
              onClick={handleToggleSimplify}
              disabled={simplifying}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-all ${
                isSimplified
                  ? 'bg-cyanInsight-500 text-white border-cyanInsight-500'
                  : 'bg-white dark:bg-navy-900 border-ivory-300 dark:border-navy-700'
              }`}
            >
              {simplifying ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-brand-600" />}
              {isSimplified ? 'Simplified ON' : 'Simplify Text'}
            </button>

            <button
              type="button"
              onClick={() => updateSettings({ paragraphFocus: !settings.paragraphFocus })}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 ${
                settings.paragraphFocus
                  ? 'bg-brand-600 text-white border-brand-600'
                  : 'bg-white dark:bg-navy-900 border-ivory-300 dark:border-navy-700'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              Paragraph Focus
            </button>

            <button
              type="button"
              onClick={handleMicClick}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 ${
                isRecording
                  ? 'bg-red-600 text-white border-red-600'
                  : 'bg-white dark:bg-navy-900 border-ivory-300 dark:border-navy-700'
              }`}
            >
              <Mic className="w-3.5 h-3.5" />
              {isRecording ? 'Stop Fluency Mic' : 'Read Aloud Check'}
            </button>
          </div>
        </div>

        {/* Inline Reading Comfort Ribbon */}
        {showStudioControls && (
          <div className="editorial-card p-4 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 text-xs">
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Background Tint</span>
              <div className="flex gap-1.5">
                {([
                  { k: 'cream', bg: '#FDF6E3', label: 'Warm Cream' },
                  { k: 'sage', bg: '#EFF6EE', label: 'Sage' },
                  { k: 'blue', bg: '#EDF5FA', label: 'Cloud Blue' },
                  { k: 'night', bg: '#0E142B', label: 'Night' },
                ] as const).map((t) => (
                  <button
                    type="button"
                    key={t.k}
                    title={t.label}
                    onClick={() => updateSettings({ pageTint: t.k })}
                    style={{ backgroundColor: t.bg }}
                    className={`w-7 h-7 rounded-full border-2 ${
                      settings.pageTint === t.k ? 'border-brand-600 scale-110' : 'border-slate-300'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Font Family</span>
              <select
                value={settings.fontFamily}
                onChange={(e) => updateSettings({ fontFamily: e.target.value as any })}
                className="w-full px-2 py-1.5 rounded-lg bg-ivory-100 dark:bg-navy-800 border border-ivory-300 dark:border-navy-700 font-semibold"
              >
                <option value="Lexend">Lexend</option>
                <option value="OpenDyslexic">OpenDyslexic</option>
                <option value="Inter">Inter</option>
                <option value="System">System</option>
              </select>
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Letter Spacing</span>
              <select
                value={settings.letterSpacing}
                onChange={(e) => updateSettings({ letterSpacing: e.target.value as any })}
                className="w-full px-2 py-1.5 rounded-lg bg-ivory-100 dark:bg-navy-800 border border-ivory-300 dark:border-navy-700 font-semibold"
              >
                <option value="normal">Standard</option>
                <option value="wide">Wide</option>
                <option value="extra-wide">Extra Wide</option>
              </select>
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Word Spacing</span>
              <select
                value={settings.wordSpacing}
                onChange={(e) => updateSettings({ wordSpacing: e.target.value as any })}
                className="w-full px-2 py-1.5 rounded-lg bg-ivory-100 dark:bg-navy-800 border border-ivory-300 dark:border-navy-700 font-semibold"
              >
                <option value="normal">Standard</option>
                <option value="wide">Wide</option>
                <option value="extra-wide">Extra Wide</option>
              </select>
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Column Width</span>
              <select
                value={settings.readingWidth}
                onChange={(e) => updateSettings({ readingWidth: e.target.value as any })}
                className="w-full px-2 py-1.5 rounded-lg bg-ivory-100 dark:bg-navy-800 border border-ivory-300 dark:border-navy-700 font-semibold"
              >
                <option value="narrow">Narrow (52ch)</option>
                <option value="comfortable">Balanced (68ch)</option>
                <option value="wide">Wide (82ch)</option>
              </select>
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Line Focus Overlay</span>
              <button
                type="button"
                onClick={() => updateSettings({ lineFocus: !settings.lineFocus })}
                className={`w-full py-1.5 px-2 rounded-lg border font-bold ${
                  settings.lineFocus
                    ? 'bg-brand-600 text-white border-brand-600'
                    : 'bg-ivory-100 dark:bg-navy-800 border-ivory-300 dark:border-navy-700'
                }`}
              >
                {settings.lineFocus ? 'Line Focus ON' : 'Line Focus OFF'}
              </button>
            </div>
          </div>
        )}

        {/* Informed Speech Consent Dialog */}
        {showConsentPrompt && (
          <div className="editorial-card p-6 border-2 border-brand-500 bg-brand-50/70 dark:bg-navy-900 space-y-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-6 h-6 text-brand-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="font-bold text-sm">Informed Consent for Oral Reading Fluency</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  AdaptLearn AI uses your browser’s built-in SpeechRecognition API locally on this device to count matched words and reading pace (WPM). Raw audio is never recorded or uploaded to any server. Do you consent to starting the microphone check?
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowConsentPrompt(false)}
                className="px-4 py-2 rounded-xl border border-ivory-300 dark:border-navy-700 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAcceptSpeechConsent}
                className="px-5 py-2 rounded-xl bg-brand-600 text-white text-xs font-bold"
              >
                I Consent — Start Reading Check
              </button>
            </div>
          </div>
        )}

        {/* Recording Live & Results Feedback */}
        {(isRecording || spokenTranscript || oralResult || recordingError || speechError) && (
          <div className="editorial-card p-5 space-y-3">
            {(recordingError || speechError) && (
              <p className="text-xs text-amber-700 dark:text-amber-300 font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {recordingError || speechError}
              </p>
            )}

            {isRecording && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-red-600">
                  <span className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-600" />
                    Listening on-device... Read the passage aloud cleanly.
                  </span>
                  <button
                    type="button"
                    onClick={stopRecordingAndEvaluate}
                    className="px-3 py-1 rounded-lg bg-red-600 text-white"
                  >
                    Finish & Score
                  </button>
                </div>
                {spokenTranscript && (
                  <p className="text-xs italic text-slate-500">Heard: &ldquo;{spokenTranscript}&rdquo;</p>
                )}
              </div>
            )}

            {oralResult && !isRecording && (
              <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
                <div className="flex flex-wrap items-center gap-4">
                  <div>
                    <span className="text-slate-500 block">Oral Accuracy</span>
                    <span className="text-xl font-display font-bold text-sageProgress-600">{oralResult.accuracy}%</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Reading Speed</span>
                    <span className="text-xl font-display font-bold text-brand-600">{oralResult.wordsPerMinute} WPM</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Words Matched</span>
                    <span className="text-xl font-display font-bold">
                      {oralResult.matchedCount} / {oralResult.totalWords}
                    </span>
                  </div>
                </div>
                <span className="text-xs font-semibold text-sageProgress-600">
                  {savingOralSession ? 'Saving session...' : oralSavedMsg || 'Evaluated locally'}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Main Studio Split: Passage + Vocabulary Explainer */}
        {!isComplete ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Reading Pane */}
            <div className="lg:col-span-8 space-y-5">
              <div
                className={`rounded-3xl border p-6 sm:p-10 shadow-sm transition-colors ${getTintClass()}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-6 border-b border-current/10 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSpeak}
                      className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm whitespace-nowrap"
                    >
                      {isSpeaking && !isPaused ? <Pause className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                      <span>{isSpeaking && !isPaused ? 'Pause' : isPaused ? 'Resume' : 'Listen to Chapter'}</span>
                    </button>

                    {isSpeaking && (
                      <button
                        type="button"
                        onClick={handleStopSpeaking}
                        className="p-2 rounded-xl border border-current/20 hover:bg-red-500/10"
                        title="Stop audio"
                        aria-label="Stop audio"
                      >
                        <Square className="w-3.5 h-3.5" />
                      </button>
                    )}

                    <div className="flex items-center gap-1 bg-current/[0.04] p-1 rounded-xl">
                      {[0.75, 0.9, 1.0, 1.25].map((spd) => (
                        <button
                          type="button"
                          key={spd}
                          onClick={() => updateSettings({ readingSpeed: spd })}
                          className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                            settings.readingSpeed === spd
                              ? 'bg-navy-950 dark:bg-brand-600 text-white'
                              : 'opacity-75 hover:opacity-100'
                          }`}
                        >
                          {spd}x
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-medium opacity-75 hidden sm:inline">
                      Tap any word for definition &amp; audio
                    </span>
                    {settings.paragraphFocus && paragraphs.length > 1 && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setFocusedParagraphIdx((p) => Math.max(0, p - 1))}
                          className="p-1 rounded-lg border border-current/20"
                          title="Previous paragraph"
                        >
                          <ChevronUp className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-bold">
                          Para {focusedParagraphIdx + 1}/{paragraphs.length}
                        </span>
                        <button
                          type="button"
                          onClick={() => setFocusedParagraphIdx((p) => Math.min(paragraphs.length - 1, p + 1))}
                          className="p-1 rounded-lg border border-current/20"
                          title="Next paragraph"
                        >
                          <ChevronDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div
                  className={`mx-auto ${getWidthClass()} ${getFontClass()} ${getSizeClass()} ${getLetterClass()} ${getWordSpacingClass()} ${getLineSpacingClass()} space-y-6`}
                >
                  {paragraphTokens.map((tokens, pIdx) => {
                    const dimmed = settings.paragraphFocus && pIdx !== focusedParagraphIdx;
                    const paraSentence = paragraphs[pIdx] || '';
                    return (
                      <p
                        key={pIdx}
                        onClick={() => settings.paragraphFocus && setFocusedParagraphIdx(pIdx)}
                        className={`rounded-2xl transition-all p-2 ${
                          dimmed
                            ? 'opacity-25 blur-[0.5px] cursor-pointer'
                            : settings.lineFocus
                            ? 'bg-black/[0.03] dark:bg-white/[0.04] ring-1 ring-brand-500/30'
                            : ''
                        }`}
                      >
                        {tokens.map(({ token, idx }) => {
                          const isCurrentSpoken = settings.highlightReading && activeWordIndex === idx;
                          const spokenStatus = oralResult?.wordStatuses?.[idx]?.status;
                          return (
                            <span key={idx}>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleExplainWord(token, paraSentence);
                                }}
                                className={`inline text-left rounded px-0.5 transition-colors hover:bg-brand-200/50 dark:hover:bg-brand-800/50 ${
                                  isCurrentSpoken
                                    ? 'karaoke-active-word'
                                    : spokenStatus === 'missed'
                                    ? 'underline decoration-wavy decoration-amber-500'
                                    : spokenStatus === 'matched'
                                    ? 'text-sageProgress-700 dark:text-sageProgress-300'
                                    : ''
                                }`}
                              >
                                {token}
                              </button>{' '}
                            </span>
                          );
                        })}
                      </p>
                    );
                  })}
                </div>

                {!showQuiz && currentQuestions.length > 0 && (
                  <div className="pt-8 mt-8 border-t border-current/10 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setShowQuiz(true);
                        setQuestionStartTime(Date.now());
                      }}
                      className="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold flex items-center gap-2 shadow-md"
                    >
                      Continue to Comprehension Check ({currentQuestions.length} questions)
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Comprehension Quiz Drawer */}
              {showQuiz && currentQ && (
                <div className="editorial-card p-6 sm:p-8 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ivory-200 dark:border-navy-700 pb-4">
                    <div>
                      <span className="text-[11px] font-bold uppercase text-brand-600">
                        Comprehension Question {currentQIndex + 1} of {currentQuestions.length}
                      </span>
                      <h2 className="font-display text-xl font-bold mt-0.5">{currentQ.questionText}</h2>
                    </div>

                    {isAuthenticated && (
                      <button
                        type="button"
                        onClick={handleRefreshQuestions}
                        disabled={generatingQuestions}
                        className="px-3 py-1.5 rounded-xl bg-ivory-200 dark:bg-navy-800 text-xs font-bold flex items-center gap-1.5"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${generatingQuestions ? 'animate-spin' : ''}`} />
                        Fresh AI Questions
                      </button>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    {(currentQ.options || []).map((opt: string, idx: number) => {
                      let btnStyle =
                        'bg-ivory-100 dark:bg-navy-800 border-ivory-300 dark:border-navy-700 hover:border-brand-500';
                      if (isSubmitted) {
                        const ansIdx = currentQ.correctAnswer ?? currentQ.correctOption ?? 0;
                        if (idx === ansIdx) {
                          btnStyle = 'bg-sageProgress-50 dark:bg-sageProgress-900/30 border-sageProgress-500 text-sageProgress-800 dark:text-sageProgress-200';
                        } else if (idx === chosenOption) {
                          btnStyle = 'bg-red-50 dark:bg-red-900/30 border-red-400 text-red-700 dark:text-red-200';
                        }
                      } else if (idx === chosenOption) {
                        btnStyle = 'bg-brand-50 dark:bg-brand-900/30 border-brand-600 ring-2 ring-brand-500/30';
                      }

                      return (
                        <button
                          type="button"
                          key={idx}
                          disabled={isSubmitted && isCorrect}
                          onClick={() => {
                            setChosenOption(idx);
                            setIsSubmitted(false);
                          }}
                          className={`w-full p-4 rounded-xl border text-left text-sm font-semibold flex items-center justify-between transition-all ${btnStyle}`}
                        >
                          <span>{opt}</span>
                          {isSubmitted && idx === (currentQ.correctAnswer ?? currentQ.correctOption ?? 0) && (
                            <CheckCircle2 className="w-5 h-5 text-sageProgress-600 shrink-0" />
                          )}
                          {isSubmitted && idx === chosenOption && !isCorrect && (
                            <XCircle className="w-5 h-5 text-red-500 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {hintText && (
                    <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                      <HelpCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{hintText}</span>
                    </div>
                  )}

                  {isSubmitted && currentQ.explanation && (
                    <div className="p-4 rounded-xl bg-ivory-100 dark:bg-navy-800 border border-ivory-300 dark:border-navy-700 text-xs">
                      <strong className="block mb-1">Explanation:</strong>
                      {currentQ.explanation}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      disabled={loadingHint}
                      onClick={async () => {
                        setLoadingHint(true);
                        try {
                          const h = await apiClient.generateHint({
                            questionText: currentQ.questionText,
                            concept: lesson.title,
                            errorCount: retryCount + 1,
                            studentId,
                          });
                          setHintText(h.hintText);
                        } catch {
                          setHintText(currentQ.hintText || 'Look closely at key nouns and actions in the passage.');
                        } finally {
                          setLoadingHint(false);
                        }
                      }}
                      className="px-4 py-2 rounded-xl border border-ivory-300 dark:border-navy-700 text-xs font-bold flex items-center gap-1.5"
                    >
                      <HelpCircle className="w-3.5 h-3.5 text-brand-600" />
                      {loadingHint ? 'Thinking...' : 'Get Hint'}
                    </button>

                    {!isSubmitted || !isCorrect ? (
                      <button
                        type="button"
                        disabled={chosenOption === null}
                        onClick={handleSubmitAnswer}
                        className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white text-xs font-bold"
                      >
                        Check Answer
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleNextQuestion}
                        className="px-6 py-2.5 rounded-xl bg-sageProgress-600 hover:bg-sageProgress-700 text-white text-xs font-bold flex items-center gap-2"
                      >
                        {currentQIndex < currentQuestions.length - 1 ? 'Next Question' : 'Complete Chapter'}
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Interactive Vocabulary Helper */}
            <aside className="lg:col-span-4 space-y-5">
              <div className="editorial-card p-6 space-y-4">
                <h3 className="font-bold text-sm flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-brand-600" />
                  Vocabulary Explainer
                </h3>

                {loadingVocab ? (
                  <div className="py-6 flex items-center gap-2 text-xs text-slate-500">
                    <Loader2 className="w-4 h-4 animate-spin text-brand-600" /> Generating plain-language definition...
                  </div>
                ) : selectedVocab ? (
                  <div className="p-4 rounded-2xl bg-brand-50 dark:bg-navy-800 border border-brand-200 dark:border-navy-700 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-display text-lg font-bold text-brand-700 dark:text-brand-300">
                        {selectedVocab.word}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleSpeakWord(selectedVocab.word)}
                        className="p-1.5 rounded-lg bg-white dark:bg-navy-900 shadow-xs"
                        title="Hear pronunciation"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-brand-600" />
                      </button>
                    </div>
                    {selectedVocab.syllableBreakdown && (
                      <div className="text-[11px] font-mono text-slate-500">
                        Syllables: {selectedVocab.syllableBreakdown}
                        {selectedVocab.pronunciationHint ? ` · (${selectedVocab.pronunciationHint})` : ''}
                      </div>
                    )}
                    <p className="text-xs leading-relaxed">{selectedVocab.simpleDefinition}</p>
                    {selectedVocab.exampleSentence && (
                      <p className="text-[11px] italic text-slate-600 dark:text-slate-300 pt-1">
                        &ldquo;{selectedVocab.exampleSentence}&rdquo;
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Click any word inside the passage to hear it spoken clearly and read a dyslexia-friendly explanation.
                  </p>
                )}

                {Array.isArray(lesson.vocabularyGlossary) && lesson.vocabularyGlossary.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-ivory-200 dark:border-navy-700">
                    <span className="text-[11px] font-bold uppercase text-slate-500 block">
                      Chapter Key Terms
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {lesson.vocabularyGlossary.map((g: any, idx: number) => (
                        <button
                          type="button"
                          key={idx}
                          onClick={() =>
                            setSelectedVocab({
                              word: g.word || g.term,
                              simpleDefinition: g.simpleDefinition,
                              exampleSentence: g.exampleSentence || g.example,
                            })
                          }
                          className="px-2.5 py-1 rounded-lg bg-ivory-200 dark:bg-navy-800 hover:bg-brand-100 text-xs font-semibold"
                        >
                          {g.word || g.term}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </aside>
          </div>
        ) : (
          /* Chapter Completion + Refreshed Adaptive Recommendation */
          <div className="space-y-6">
            <div className="editorial-card p-8 text-center space-y-5">
              <div className="w-16 h-16 rounded-full bg-sageProgress-100 dark:bg-sageProgress-900/40 text-sageProgress-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h2 className="font-display text-3xl font-bold">Chapter Complete!</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
                {personalizedFeedback ||
                  `You completed "${lesson.title}" with ${scoreStats.correct} correct comprehension answers. Your LearnerState has been updated using exponential moving averages.`}
              </p>

              <div className="flex flex-wrap justify-center gap-3 pt-2">
                {nextChapter && (
                  <button
                    type="button"
                    onClick={() => router.push(`/student/learn/${String(nextChapter.id || nextChapter._id)}`)}
                    className="px-6 py-3 rounded-xl bg-brand-600 text-white text-xs font-bold flex items-center gap-2 shadow-md"
                  >
                    Next Chapter: {nextChapter.title}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
                <Link
                  href="/student"
                  className="px-6 py-3 rounded-xl border border-ivory-300 dark:border-navy-700 text-xs font-bold"
                >
                  Back to Student Portal
                </Link>
              </div>
            </div>

            {nextRecommendation && (
              <SHAPVisualizer
                modality={nextRecommendation.modality}
                difficulty={nextRecommendation.difficulty}
                pacing={nextRecommendation.pacing}
                confidence={nextRecommendation.confidence}
                engineType={nextRecommendation.engineType}
                explanation={nextRecommendation.explanation}
              />
            )}
          </div>
        )}
      </main>

      <AccessibilityToolbar />
    </div>
  );
}
