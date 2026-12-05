import { useEffect, useRef, useState } from 'react';
import {
  Send,
  Mic,
  RotateCcw,
  Copy,
  Check,
} from 'lucide-react';
import heroChibiRobot from '../../assets/hero-chibi-robot.png';
import { GROUP_LABELS, getForYouData } from '../../data/forYouData';
import {
  COMPARE_COLLEGES,
  SAMPLE_MEDICAL_COLLEGES,
  SAMPLE_TNEA_COLLEGES,
} from '../../data/journeyData';
import { useLang } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';

const SUGGESTED_PROMPTS = [
  {
    en: 'Which CSE colleges are safe for 184.5 (BC) in TNEA?',
    ta: '184.5 (BC) கட்-ஆஃப்க்கு TNEA-வில் பாதுகாப்பான CSE கல்லூரிகள் எவை?',
  },
  {
    en: 'Which scholarships am I eligible for?',
    ta: 'எனக்குத் தகுதியான கல்வி உதவித்தொகைகள் எவை?',
  },
  {
    en: 'Best degree courses & exams for my 12th group?',
    ta: 'என் 12-ஆம் வகுப்பு பிரிவுக்கு சிறந்த படிப்புகள் மற்றும் தேர்வுகள் எவை?',
  },
  {
    en: 'Tell me about college fees & education loans',
    ta: 'கல்லூரி கட்டணம் மற்றும் கல்விக் கடன் பற்றி கூறுங்கள்',
  },
];

function extractCommunity(text, fallback = 'BC') {
  const m = text.toUpperCase().match(/\b(OC|BCM|BC|MBC|SCA|SC|ST)\b/);
  return m ? m[1] : fallback || 'BC';
}

function extractNumber(text) {
  const m = text.match(/\b(\d{2,3}(?:\.\d+)?)\b/);
  return m ? Number(m[1]) : null;
}

function buildAiReply(query, student, lang) {
  const q = query.trim().toLowerCase();
  const isTa = lang === 'ta';
  const studentName = student?.name || 'Student';
  const groupCode = student?.group || '';
  const groupLabel =
    GROUP_LABELS[groupCode] || groupCode || 'your 12th group';
  const { courses, exams, scholarships } = getForYouData(student);
  const com = extractCommunity(query, student?.community || 'BC');
  const num = extractNumber(query);

  const canMedical = !groupCode || ['bm', 'ps'].includes(groupCode);
  const canEngineering = !groupCode || ['bm', 'cs'].includes(groupCode);

  const topScholLines = scholarships
    .slice(0, 3)
    .map((s) => `• ${s.name} — ${s.amount} (${s.portal})`)
    .join('\n');

  // 1. Greetings
  if (/^(hi|hello|hey|vanakkam|வணக்கம்|good\s*(morning|afternoon|evening))\b/i.test(q)) {
    return isTa
      ? `வணக்கம் ${studentName}! நான் யாழினி, உங்கள் Vetri360 AI ஆலோசகர்.\n\nஉங்கள் பதிவு செய்யப்பட்ட பிரிவு: ${groupLabel}${student?.course ? ` · ${student.course}` : ''}.\n\nநீங்கள் என்னிடம் கேட்கலாம்:\n• "என் கட்-ஆஃப்க்கு எந்தக் கல்லூரி கிடைக்கும்?"\n• "எனக்குப் பொருத்தமான உதவித்தொகைகள் எவை?"\n• "கல்லூரி கட்டணம் & கட்-ஆஃப் விவரம்"`
      : `Hello ${studentName}! I'm Yazhini, your Vetri360 AI Counsellor.\n\nI have your profile ready: ${groupLabel}${student?.course ? ` · ${student.course}` : ''}${student?.community ? ` (${student.community})` : ''}.\n\nAsk me things like:\n• "Which colleges are recommended for my group?"\n• "My cut-off is 184.5 BC — which CSE colleges can I get?"\n• "Which scholarships & fee discounts can I get?"`;
  }

  // 2. NEET / MBBS / BDS / Medical queries
  if (q.includes('neet') || q.includes('mbbs') || q.includes('bds') || q.includes('medical') || q.includes('மருத்துவ')) {
    if (!canMedical) {
      const altColleges = COMPARE_COLLEGES.filter(
        (c) => !groupCode || c.groups.includes(groupCode),
      )
        .slice(0, 3)
        .map((c) => `• ${c.name} (${c.city}) — ${c.courses} | Fees: ${c.fees}${c.discount ? ` | ${c.discount}` : ''}`)
        .join('\n');
      return isTa
        ? `உங்கள் 12-ஆம் வகுப்பு பிரிவு (${groupLabel}) MBBS / BDS படிப்பிற்குத் தகுதியற்றது (Biology அவசியம்).\n\nஉங்கள் பிரிவிற்குப் பரிந்துரைக்கப்படும் கல்லூரிகள்:\n${altColleges}\n\nபொருத்தமான உதவித்தொகைகள்:\n${topScholLines}`
        : `Since your 12th group is ${groupLabel}, MBBS/BDS requires Biology (PCMB / PCB).\n\nHere are top eligible colleges recommended for your ${groupLabel} group:\n${altColleges}\n\nEligible scholarships:\n${topScholLines}`;
    }

    const score = num && num <= 720 ? num : 540;
    const medLines = SAMPLE_MEDICAL_COLLEGES.map((c) => {
      const req = c.cutoffs[com] ?? c.cutoffs.BC;
      const diff = score - req;
      const tag = diff >= 15 ? 'Safe' : diff >= -25 ? 'Target' : 'Dream (Govt)';
      return `• ${c.name} (${tag}) — ${com} ~${req} | Fees: ${c.fee}`;
    }).join('\n');

    const seatNote =
      score < 560
        ? isTa
          ? `குறிப்பு: ${score} (${com}) மதிப்பெண்ணிற்கு அரசு MBBS இடங்கள் சற்று கடினம்; தனியார்/Management quota MBBS, BDS, AYUSH (BSMS/BAMS/BHMS) அல்லது B.Sc Nursing/Allied Health சிறந்த தேர்வாகும்.`
          : `Note: At ${score} (${com}), Govt MBBS seats are competitive — consider BDS, AYUSH (BSMS/BAMS/BHMS), Management quota, or B.Sc Nursing / Allied Health alongside these options.`
        : isTa
          ? `${score} (${com}) மதிப்பெண்ணிற்கு அரசு மருத்துவக் கல்லூரிகளில் சிறந்த வாய்ப்பு உள்ளது!`
          : `At ${score} (${com}), you have strong chances in Tamil Nadu Govt Medical colleges!`;

    return isTa
      ? `NEET மதிப்பெண் ${score} (${com}) — MBBS/BDS கட்-ஆஃப் & கட்டண விவரம்:\n\n${medLines}\n\n${seatNote}\n\nஉங்கள் பிரிவிற்கான உதவித்தொகைகள்:\n${topScholLines}`
      : `For NEET score ${score} (${com}), here is your TN Medical (MBBS/BDS) match:\n\n${medLines}\n\n${seatNote}\n\nMatching scholarships:\n${topScholLines}`;
  }

  // 3. Scholarships
  if (q.includes('scholar') || q.includes('உதவித்தொகை')) {
    const allSchol = scholarships
      .slice(0, 5)
      .map((s) => `• ${s.name} — ${s.amount} (${s.portal})`)
      .join('\n');
    return isTa
      ? `${groupLabel} பிரிவில் உள்ள உங்களுக்கு ${scholarships.length} கல்வி உதவித்தொகைகள் பொருந்தும்:\n\n${allSchol}`
      : `For your profile (${groupLabel}${student?.community ? `, ${student.community}` : ''}${student?.gender ? ` · ${student.gender}` : ''}), here are ${scholarships.length} matching scholarships:\n\n${allSchol}`;
  }

  // 4. College recommendation / Cut-off / Engineering / Arts
  if (
    q.includes('recommend') ||
    q.includes('which college') ||
    q.includes('college for me') ||
    q.includes('cut-off') ||
    q.includes('cutoff') ||
    q.includes('tnea') ||
    q.includes('cse') ||
    q.includes('கல்லூரி') ||
    q.includes('கட்-ஆஃப்')
  ) {
    if (canEngineering && !q.includes('arts')) {
      const cutoff = num && num <= 200 ? num : 184.5;
      const matches = SAMPLE_TNEA_COLLEGES.map((c) => {
        const req = c.cutoffs[com] ?? c.cutoffs.BC;
        const diff = cutoff - req;
        const tag = diff >= 2 ? 'Safe' : diff >= -5 ? 'Target' : 'Dream';
        return { ...c, req, tag };
      })
        .filter((c) => c.tag !== 'Dream')
        .slice(0, 4);

      const colLines = (matches.length ? matches : SAMPLE_TNEA_COLLEGES.slice(0, 4).map((c) => ({ ...c, req: c.cutoffs[com] ?? c.cutoffs.BC, tag: 'Target' })))
        .map((c) => `• ${c.name} [${c.tag}] — ${c.branch} | ${com} ~${c.req} | Fees: ${c.fee}`)
        .join('\n');

      return isTa
        ? `உங்கள் ${groupLabel} பிரிவு மற்றும் கட்-ஆஃப் ${cutoff} (${com})-க்குப் பரிந்துரைக்கப்படும் கல்லூரிகள்:\n\n${colLines}\n\nபொருத்தமான உதவித்தொகைகள்:\n${topScholLines}`
        : `For your 12th group (${groupLabel}) with cut-off ${cutoff} (${com}), here are recommended colleges & fee structures:\n\n${colLines}\n\nMatching scholarships:\n${topScholLines}`;
    }

    const eligibleCols = COMPARE_COLLEGES.filter(
      (c) => !groupCode || c.groups.includes(groupCode),
    ).slice(0, 4);
    const colLines = eligibleCols
      .map((c) => `• ${c.name} (${c.city}) — ${c.courses} | Fees: ${c.fees}${c.discount ? ` | Vetri360: ${c.discount}` : ''}`)
      .join('\n');

    return isTa
      ? `உங்கள் ${groupLabel} பிரிவிற்குப் பரிந்துரைக்கப்படும் கல்லூரிகள் & கட்டண விவரம்:\n\n${colLines}\n\nஉதவித்தொகைகள்:\n${topScholLines}`
      : `For your 12th group (${groupLabel}), here are recommended eligible colleges with fee structures:\n\n${colLines}\n\nMatching scholarships:\n${topScholLines}`;
  }

  // 5. Fees / Loans
  if (q.includes('fee') || q.includes('loan') || q.includes('emi') || q.includes('discount') || q.includes('கட்டணம்') || q.includes('கடன்')) {
    const feeCols = COMPARE_COLLEGES.filter(
      (c) => !groupCode || c.groups.includes(groupCode),
    )
      .slice(0, 4)
      .map((c) => `• ${c.name}: ${c.fees}${c.discount ? ` (${c.discount})` : ''}`)
      .join('\n');

    return isTa
      ? `${groupLabel} பிரிவிற்கான கல்லூரி கட்டணம் & Vetri360 தள்ளுபடி விவரங்கள்:\n\n${feeCols}\n\nகல்விக் கடன்: ₹4 லட்சம் வரை பிணையம் இல்லாமல் பெறலாம்.`
      : `Fee structures & Vetri360 fee discounts for your ${groupLabel} group:\n\n${feeCols}\n\nEducation Loans: Up to ₹4L without collateral via Vidya Lakshmi / bank tie-ups.\n\nMatching scholarships:\n${topScholLines}`;
  }

  // 6. Courses & Exams
  if (q.includes('course') || q.includes('degree') || q.includes('exam') || q.includes('group') || q.includes('படிப்பு') || q.includes('தேர்வு')) {
    const topCourses = courses
      .slice(0, 5)
      .map((c) => `• ${c.name} (${c.admission})`)
      .join('\n');
    const topExams = exams
      .slice(0, 3)
      .map((e) => `• ${e.name} — ${e.schedule}`)
      .join('\n');
    return isTa
      ? `${groupLabel} பிரிவிற்கு ${courses.length} பட்டப் படிப்புகள் மற்றும் ${exams.length} நுழைவுத் தேர்வுகள் உள்ளன.\n\nமுக்கிய படிப்புகள்:\n${topCourses}\n\nமுக்கிய தேர்வுகள்:\n${topExams}`
      : `For ${groupLabel}, you are eligible for ${courses.length} degree paths and ${exams.length} entrance exams.\n\nTop courses:\n${topCourses}\n\nKey exams:\n${topExams}`;
  }

  return isTa
    ? `உங்கள் ${groupLabel} பிரிவிற்கு ஏற்ப நான் ${courses.length} படிப்புகள், ${exams.length} தேர்வுகள், கல்லூரி கட்டணங்கள் மற்றும் ${scholarships.length} உதவித்தொகைகள் குறித்து உதவ முடியும்.\n\nஉங்கள் கட்-ஆஃப் அல்லது NEET மதிப்பெண்ணை அனுப்பினால் சரியான கல்லூரிகளைப் பரிந்துரைக்கிறேன்!`
    : `For your ${groupLabel} profile, I can recommend colleges, fee structures, and ${scholarships.length} eligible scholarships.\n\nTry asking: "Which colleges are recommended for me?" or share your TNEA cut-off / NEET score!`;
}

export default function AskVetriAiView({ student }) {
  const { lang, tr } = useLang();
  const { showToast } = useToast();
  const studentName = student?.name || 'Student';
  const groupLabel =
    GROUP_LABELS[student?.group] || student?.group || '12th Student';

  const makeWelcomeMessage = () => ({
    id: 'welcome',
    role: 'assistant',
    text: tr(
      `Hi ${studentName}! I'm Yazhini, your Vetri360 AI Counsellor. I've loaded your ${groupLabel} profile${student?.course ? ` (${student.course})` : ''}. Ask me anything about TNEA & medical cut-offs, colleges, fees, or scholarships in English or தமிழ்.`,
      `வணக்கம் ${studentName}! நான் யாழினி, உங்கள் Vetri360 AI ஆலோசகர். உங்கள் ${groupLabel} விவரங்களுக்கு ஏற்ப TNEA & மருத்துவ கட்-ஆஃப், கல்லூரிகள், கட்டணம் மற்றும் உதவித்தொகைகள் குறித்து தமிழ் அல்லது ஆங்கிலத்தில் கேளுங்கள்.`,
    ),
    time: 'Now',
  });

  const [messages, setMessages] = useState(() => [makeWelcomeMessage()]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [listening, setListening] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const bottomRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping, input, listening]);

  const sendMessage = (textToSend) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || isTyping) return;

    if (listening) {
      try {
        recognitionRef.current?.abort();
      } catch {
        // ignore
      }
      setListening(false);
    }
    setLiveTranscript('');

    const nowLabel = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      time: nowLabel,
    };

    if (recognitionRef.current) {
      recognitionRef.current.onresult = null;
      recognitionRef.current.onend = null;
      recognitionRef.current.onerror = null;
      try {
        recognitionRef.current.abort();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    setListening(false);
    setLiveTranscript('');

    setMessages((prev) => [...prev, userMsg]);
    if (textToSend === undefined) setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const replyText = buildAiReply(trimmed, student, lang);
      const aiMsg = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: replyText,
        time: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };
      setMessages((prev) => [...prev, aiMsg]);
      setIsTyping(false);
    }, 550);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  const handleCopy = (id, text) => {
    try {
      navigator.clipboard?.writeText(text);
      setCopiedId(id);
      showToast(tr('Response copied to clipboard', 'பதில் நகலெடுக்கப்பட்டது'));
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleVoiceToggle = () => {
    if (listening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setListening(false);
      return;
    }

    const SpeechRecognition =
      typeof window !== 'undefined' &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);

    if (!SpeechRecognition) {
      setLiveTranscript('');
      setListening(true);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.lang = lang === 'ta' ? 'ta-IN' : 'en-IN';
      recognition.interimResults = true;
      recognition.continuous = true;
      const baseInput = input.trim();

      recognition.onresult = (event) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i += 1) {
          transcript += event.results[i][0]?.transcript || '';
        }
        const cleaned = transcript.trim();
        setLiveTranscript(cleaned);
        if (cleaned) {
          setInput(baseInput ? `${baseInput} ${cleaned}` : cleaned);
        }
      };
      recognition.onerror = () => setListening(false);
      recognition.onend = () => setListening(false);
      setLiveTranscript('');
      setListening(true);
      recognition.start();
    } catch {
      setListening(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-11rem)] min-h-[540px] flex-col overflow-hidden rounded-2xl border border-brand-100 bg-white shadow-sm">
      {/* Chatbot Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-100 bg-gradient-to-r from-brand-950 via-brand-900 to-brand-800 px-5 py-4 text-white">
        <div className="flex items-center gap-3">
          <div className="relative">
            <img
              src={heroChibiRobot}
              alt="Yazhini AI"
              className="h-11 w-11 rounded-xl bg-white/10 object-contain p-1"
            />
            <span
              className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-brand-900 bg-emerald-400"
              aria-hidden="true"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-base font-extrabold text-white">
                {tr('Yazhini · Vetri360 AI', 'யாழினி · Vetri360 AI')}
              </h2>
              <span className="rounded-full bg-accent-500/20 px-2 py-0.5 text-[10px] font-bold text-accent-300">
                Online
              </span>
            </div>
            <p className="text-xs text-brand-100/80">
              {tr(
                `24/7 Tamil & English Guidance · ${groupLabel}`,
                `24/7 தமிழ் & ஆங்கில வழிகாட்டுதல் · ${groupLabel}`,
              )}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setMessages([makeWelcomeMessage()]);
            setIsTyping(false);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-white/20 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{tr('New chat', 'புதிய உரையாடல்')}</span>
        </button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 space-y-4 overflow-y-auto bg-[#FAF8FF] p-4 sm:p-6">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {!isUser && (
                <img
                  src={heroChibiRobot}
                  alt="Yazhini AI"
                  className="mt-1 h-8 w-8 shrink-0 object-contain"
                />
              )}

              <div
                className={`group relative max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm sm:max-w-[72%] ${
                  isUser
                    ? 'rounded-tr-sm bg-brand-900 text-white'
                    : 'rounded-tl-sm border border-brand-100 bg-white text-slate-800'
                }`}
              >
                <div className="whitespace-pre-line">{msg.text}</div>

                <div
                  className={`mt-1.5 flex items-center justify-between gap-3 text-[10px] ${
                    isUser ? 'text-brand-100/70' : 'text-slate-400'
                  }`}
                >
                  <span>{msg.time}</span>
                  {!isUser && (
                    <button
                      type="button"
                      onClick={() => handleCopy(msg.id, msg.text)}
                      className="inline-flex items-center gap-1 font-semibold text-slate-400 transition hover:text-brand-700 cursor-pointer"
                      aria-label="Copy response"
                    >
                      {copiedId === msg.id ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-600" />
                          <span className="text-emerald-600">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {isTyping && (
          <div className="flex items-start gap-3">
            <img
              src={heroChibiRobot}
              alt="Yazhini AI typing"
              className="mt-1 h-8 w-8 shrink-0 object-contain"
            />
            <div className="rounded-2xl rounded-tl-sm border border-brand-100 bg-white px-4 py-3 shadow-sm">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 animate-bounce rounded-full bg-brand-400 [animation-delay:-0.2s]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-brand-500 [animation-delay:-0.1s]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-accent-500" />
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Quick Prompt Chips */}
      <div className="flex gap-2 overflow-x-auto border-t border-brand-100 bg-white px-4 py-2.5">
        {SUGGESTED_PROMPTS.map((prompt) => {
          const label = lang === 'ta' ? prompt.ta : prompt.en;
          return (
            <button
              key={prompt.en}
              type="button"
              onClick={() => sendMessage(label)}
              className="shrink-0 rounded-full border border-brand-200 bg-brand-50/70 px-3 py-1.5 text-xs font-semibold text-brand-800 transition hover:border-accent-400 hover:bg-accent-50 hover:text-accent-700 cursor-pointer"
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Chat Input Composer */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-slate-100 bg-white p-3 sm:px-4"
      >
        <button
          type="button"
          onClick={handleVoiceToggle}
          aria-label="Voice input"
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition cursor-pointer ${
            listening
              ? 'border-accent-500 bg-accent-500 text-white ring-4 ring-accent-500/20'
              : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-brand-300 hover:text-brand-800'
          }`}
        >
          <Mic className="h-4 w-4" />
        </button>

        {listening ? (
          <div className="flex h-10 flex-1 items-center justify-between gap-3 rounded-xl border border-brand-200 bg-brand-50/70 px-3.5">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-red-500 animate-pulse" />

            {liveTranscript ? (
              <div className="flex-1 truncate text-sm font-medium text-brand-900">
                {liveTranscript}
              </div>
            ) : (
              <div className="flex flex-1 items-center justify-center gap-1 h-5 overflow-hidden" aria-hidden="true">
                {[40, 75, 55, 95, 65, 85, 45, 90, 60, 80, 50, 95, 70, 55, 85, 40].map(
                  (pct, idx) => (
                    <span
                      key={idx}
                      className="w-0.5 rounded-full bg-brand-700 animate-voice-wave"
                      style={{
                        height: `${pct}%`,
                        animationDelay: `${(idx % 5) * 0.14}s`,
                      }}
                    />
                  ),
                )}
              </div>
            )}
          </div>
        ) : (
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={tr(
              'Ask Yazhini about cut-offs, colleges, fees or scholarships…',
              'கட்-ஆஃப், கல்லூரிகள், கட்டணம் அல்லது உதவித்தொகை பற்றி கேளுங்கள்…',
            )}
            className="h-10 flex-1 rounded-xl border border-slate-200 bg-slate-50/70 px-4 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-500/15"
          />
        )}

        <button
          type="submit"
          disabled={!input.trim() || isTyping}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-accent-500 px-4 text-sm font-bold text-white shadow-sm transition hover:bg-accent-600 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
          <span className="hidden sm:inline">{tr('Send', 'அனுப்பு')}</span>
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
