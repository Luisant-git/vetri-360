import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowUp, Maximize2, Mic, Send, X } from 'lucide-react';
import heroChibiRobot from '../../assets/hero-chibi-robot.png';
import { useLang } from '../../context/LanguageContext';

const QUICK_PROMPTS = [
  'Which CSE colleges match 180+ cutoff?',
  'What scholarships can I apply for?',
  'How do I book a 1-on-1 counselling session?',
];

function getQuickReply(text) {
  const q = text.toLowerCase();
  if (q.includes('cutoff') || q.includes('college') || q.includes('tnea')) {
    return 'You can check your personalized TNEA / NEET college matches and fee structures inside Dashboard → Admission Journey & For You. Click Full View above for the complete AI assistant.';
  }
  if (q.includes('scholar') || q.includes('loan') || q.includes('fee')) {
    return 'Vetri360 lists TN Government, First Graduate, and minority scholarships plus Vidyalakshmi education loans in Dashboard → Funding & Scholarships.';
  }
  if (q.includes('session') || q.includes('book') || q.includes('counsell')) {
    return 'Go to Dashboard → Book a Session to pick Career Discovery, TNEA Choice Filling, or Resume Prep. Admin will review and move your booking to Scheduled.';
  }
  return 'I can help with Tamil Nadu college cutoffs, courses, scholarships, mock tests, and career guidance. Click Full View for detailed personalized answers!';
}

function getLoggedInUserName() {
  try {
    const raw = localStorage.getItem('vetri360_student');
    if (!raw) return '';
    const parsed = JSON.parse(raw);
    return (parsed?.name || parsed?.email || '').trim();
  } catch {
    return '';
  }
}

export default function FloatingActions() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { lang } = useLang();
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [greetingVisible, setGreetingVisible] = useState(true);
  const [userName, setUserName] = useState(() => getLoggedInUserName());
  const greetingText = userName
    ? `Hello ${userName}! How can I help you today?`
    : 'Hello! How can I help you today?';
  const [typedLength, setTypedLength] = useState(0);
  const [input, setInput] = useState('');
  const [listening, setListening] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const recognitionRef = useRef(null);
  const bottomRef = useRef(null);
  const [messages, setMessages] = useState(() => {
    const name = getLoggedInUserName();
    return [
      {
        role: 'bot',
        text: name
          ? `Hello ${name}! How can I help you today?`
          : 'Hello! How can I help you today?',
      },
    ];
  });

  useEffect(() => {
    setUserName(getLoggedInUserName());
  }, [pathname]);

  const dismissGreeting = () => {
    setGreetingVisible(false);
  };

  useEffect(() => {
    if (!greetingVisible || chatOpen) return undefined;
    setTypedLength(0);
    const interval = setInterval(() => {
      setTypedLength((prev) => {
        if (prev >= greetingText.length) {
          clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 35);
    const hideTimer = setTimeout(() => {
      dismissGreeting();
    }, greetingText.length * 35 + 8000);
    return () => {
      clearInterval(interval);
      clearTimeout(hideTimer);
    };
  }, [greetingText, greetingVisible, chatOpen]);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 220);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (chatOpen) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, chatOpen, listening]);

  useEffect(() => {
    if (!chatOpen && listening) {
      try {
        recognitionRef.current?.abort();
      } catch {
        // ignore
      }
      setListening(false);
    }
  }, [chatOpen, listening]);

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

  const stopVoiceSession = () => {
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
  };

  const handleSend = (text) => {
    const trimmed = (text ?? input).trim();
    if (!trimmed) return;
    stopVoiceSession();
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: trimmed },
      { role: 'bot', text: getQuickReply(trimmed) },
    ]);
    if (text == null) setInput('');
  };

  const openFullAiPage = () => {
    setChatOpen(false);
    navigate('/dashboard/ask');
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      {chatOpen && (
        <div className="w-80 overflow-hidden rounded-3xl border border-brand-200 bg-white shadow-2xl sm:w-96">
          <div className="flex items-center justify-between bg-gradient-to-r from-brand-950 via-brand-900 to-brand-800 px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <img
                src={heroChibiRobot}
                alt="Vetri360 AI"
                className="h-9 w-9 rounded-full bg-white/10 object-contain p-0.5"
              />
              <div>
                <div className="text-xs font-extrabold">Vetri360 AI</div>
                <div className="text-[10px] text-brand-200">
                  Instant admission &amp; career help
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {pathname !== '/dashboard/ask' && (
                <button
                  type="button"
                  onClick={openFullAiPage}
                  title="Open full Vetri360 AI page"
                  className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-2.5 py-1 text-[10px] font-bold text-white transition hover:bg-white/25 cursor-pointer"
                >
                  <Maximize2 className="h-3 w-3" />
                  <span>Full view</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setChatOpen(false)}
                aria-label="Close AI chat"
                className="rounded-lg p-1 text-brand-200 transition hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="max-h-64 space-y-3 overflow-y-auto bg-slate-50 p-3 text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex items-start gap-2 ${
                  m.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {m.role === 'bot' && (
                  <img
                    src={heroChibiRobot}
                    alt="Vetri360 AI"
                    className="mt-0.5 h-7 w-7 shrink-0 object-contain"
                  />
                )}
                <div
                  className={`max-w-[82%] rounded-2xl px-3 py-2 leading-relaxed ${
                    m.role === 'user'
                      ? 'rounded-tr-sm bg-brand-900 text-white'
                      : 'rounded-tl-sm border border-brand-100 bg-white text-slate-800 shadow-xs'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          <div className="border-t border-slate-100 bg-white px-3 pt-2">
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {QUICK_PROMPTS.map((qp) => (
                <button
                  key={qp}
                  type="button"
                  onClick={() => handleSend(qp)}
                  className="shrink-0 rounded-full border border-brand-200 bg-brand-50 px-2.5 py-1 text-[10px] font-semibold text-brand-800 transition hover:bg-brand-100 cursor-pointer"
                >
                  {qp}
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2 border-t border-slate-100 bg-white p-3"
          >
            <button
              type="button"
              onClick={handleVoiceToggle}
              aria-label="Voice input"
              title={listening ? 'Stop voice recording' : 'Voice input'}
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition cursor-pointer ${
                listening
                  ? 'border-accent-500 bg-accent-500 text-white ring-4 ring-accent-500/20'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-brand-300 hover:text-brand-800'
              }`}
            >
              <Mic className="h-4 w-4" />
            </button>

            {listening ? (
              <div className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-xl border border-brand-200 bg-brand-50/70 px-3">
                <span className="h-2 w-2 shrink-0 rounded-full bg-red-500 animate-pulse" />
                {liveTranscript ? (
                  <div className="min-w-0 flex-1 truncate text-xs font-medium text-brand-900">
                    {liveTranscript}
                  </div>
                ) : (
                  <div
                    className="flex h-4 flex-1 items-center justify-center gap-1 overflow-hidden"
                    aria-hidden="true"
                  >
                    {[40, 75, 55, 95, 65, 85, 45, 90, 60, 80, 50, 95].map(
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
                placeholder="Ask Vetri360 AI..."
                className="h-9 min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs outline-none focus:border-brand-500 focus:bg-white"
              />
            )}

            <button
              type="submit"
              disabled={!input.trim()}
              aria-label="Send message"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-500 text-white transition hover:bg-accent-600 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}

      {!chatOpen && greetingVisible && (
        <div className="relative mb-1 mr-1 max-w-[240px] rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xl">
          <div className="flex items-start justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                dismissGreeting();
                setChatOpen(true);
              }}
              className="text-left font-mono text-xs leading-relaxed text-slate-800 hover:text-brand-800 cursor-pointer"
            >
              {greetingText.slice(0, typedLength)}
              {typedLength < greetingText.length && (
                <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-brand-700 align-middle" />
              )}
            </button>
            <button
              type="button"
              onClick={dismissGreeting}
              aria-label="Dismiss greeting"
              className="-mr-1 -mt-1 shrink-0 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <span
            aria-hidden="true"
            className="absolute -bottom-2 right-5 h-4 w-4 rotate-45 border-b border-r border-slate-200 bg-white"
          />
        </div>
      )}

      <div className="flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={() => {
            dismissGreeting();
            setChatOpen((prev) => !prev);
          }}
          title="Ask Vetri360 AI Chatbot"
          aria-label="Ask Vetri360 AI Chatbot"
          className="group relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-tr from-brand-950 via-brand-800 to-accent-500 text-white shadow-[0_12px_30px_-6px_rgba(30,27,75,0.55)] ring-2 ring-white/90 transition-all duration-200 hover:-translate-y-0.5 hover:scale-105 hover:shadow-[0_16px_36px_-6px_rgba(249,115,22,0.55)] cursor-pointer"
        >
          {chatOpen ? (
            <X className="h-5 w-5 transition-transform duration-200" />
          ) : (
            <>
              <img
                src={heroChibiRobot}
                alt="Vetri360 AI"
                className="h-10 w-10 object-contain drop-shadow-md transition-transform duration-200 group-hover:scale-110"
              />
              <span className="absolute bottom-0.5 right-0.5 h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-white" />
            </>
          )}
        </button>

        {showScrollTop && (
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            title="Scroll to top"
            aria-label="Scroll to top"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-200 bg-white text-brand-800 shadow-lg transition hover:bg-brand-50 cursor-pointer"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
