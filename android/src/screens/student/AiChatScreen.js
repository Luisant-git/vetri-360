import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../theme/colors';
import {
  ENTRANCE_EXAMS,
  FOR_YOU_COURSES,
  SAMPLE_MEDICAL_COLLEGES,
  SAMPLE_TNEA_COLLEGES,
  SCHOLARSHIPS,
} from '../../data/mobileData';
import { useLanguage } from '../../i18n/LanguageContext';

const HERO_ROBOT = require('../../../assets/hero-chibi-robot.png');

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
    en: 'Best degree courses & exams for my group?',
    ta: 'என் பிரிவுக்கு சிறந்த படிப்புகள் மற்றும் தேர்வுகள் எவை?',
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

function buildAiReply(query, user, lang) {
  const q = query.trim().toLowerCase();
  const isTa = lang === 'ta';
  const studentName = user?.name || 'Student';
  const stage = user?.educationLevel || '12th';
  const com = extractCommunity(query, user?.community || 'BC');
  const num = extractNumber(query);

  const topScholLines = SCHOLARSHIPS.slice(0, 3)
    .map((s) => `• ${s.name} — ${s.amount} (${s.portal})`)
    .join('\n');

  if (/^(hi|hello|hey|vanakkam|வணக்கம்|good\s*(morning|afternoon|evening))\b/i.test(q)) {
    return isTa
      ? `வணக்கம் ${studentName}! நான் யாழினி, உங்கள் Vetri360 AI ஆலோசகர்.\n\nஉங்கள் நிலை: ${stage}${user?.course ? ` · ${user.course}` : ''}.\n\nநீங்கள் என்னிடம் கேட்கலாம்:\n• "184.5 BC கட்-ஆஃப்க்கு எந்தக் கல்லூரி கிடைக்கும்?"\n• "எனக்குத் தகுதியான உதவித்தொகைகள் எவை?"\n• "கல்லூரி கட்டணம் & கல்விக் கடன் விவரம்"`
      : `Hello ${studentName}! I'm Yazhini, your Vetri360 AI Counsellor.\n\nProfile ready: ${stage}${user?.course ? ` · ${user.course}` : ''}${user?.community ? ` (${user.community})` : ''}.\n\nAsk me things like:\n• "Which CSE colleges are safe for 184.5 (BC)?"\n• "Which scholarships am I eligible for?"\n• "Tell me about college fees & education loans"`;
  }

  if (q.includes('neet') || q.includes('mbbs') || q.includes('bds') || q.includes('medical') || q.includes('மருத்துவ')) {
    const score = num && num <= 720 ? num : 605;
    const medLines = SAMPLE_MEDICAL_COLLEGES.map((c) => {
      const req = c.cutoffs[com] ?? c.cutoffs.BC;
      const diff = score - req;
      const tag = diff >= 15 ? 'Safe' : diff >= -25 ? 'Target' : 'Dream';
      return `• ${c.name} [${tag}] — ${com} ~${req} | ${c.fee}`;
    }).join('\n');

    return isTa
      ? `NEET மதிப்பெண் ${score} (${com}) — மருத்துவக் கல்லூரி கட்-ஆஃப் விவரம்:\n\n${medLines}\n\nஉதவித்தொகைகள்:\n${topScholLines}`
      : `For NEET score ${score} (${com}), here is your TN Medical (MBBS) match:\n\n${medLines}\n\nMatching scholarships:\n${topScholLines}`;
  }

  if (q.includes('scholar') || q.includes('உதவித்தொகை')) {
    const allSchol = SCHOLARSHIPS.slice(0, 5)
      .map((s) => `• ${s.name} — ${s.amount} (${s.portal})`)
      .join('\n');
    return isTa
      ? `உங்கள் விவரத்திற்கு ${SCHOLARSHIPS.length} கல்வி உதவித்தொகைகள் பொருந்தும்:\n\n${allSchol}`
      : `Here are ${SCHOLARSHIPS.length} TN & Central scholarships for you:\n\n${allSchol}`;
  }

  if (
    q.includes('recommend') ||
    q.includes('college') ||
    q.includes('cut-off') ||
    q.includes('cutoff') ||
    q.includes('tnea') ||
    q.includes('cse') ||
    q.includes('கல்லூரி') ||
    q.includes('கட்-ஆஃப்')
  ) {
    const cutoff = num && num <= 200 ? num : 184.5;
    const matches = SAMPLE_TNEA_COLLEGES.map((c) => {
      const req = c.cutoffs[com] ?? c.cutoffs.BC;
      const diff = cutoff - req;
      const tag = diff >= 2 ? 'Safe' : diff >= -5 ? 'Target' : 'Dream';
      return { ...c, req, tag };
    })
      .filter((c) => c.tag !== 'Dream')
      .slice(0, 4);

    const list = matches.length ? matches : SAMPLE_TNEA_COLLEGES.slice(0, 4).map((c) => ({ ...c, req: c.cutoffs[com] ?? c.cutoffs.BC, tag: 'Target' }));
    const colLines = list
      .map((c) => `• ${c.name} [${c.tag}] — ${c.branch} | ${com} ~${c.req} | ${c.fee}`)
      .join('\n');

    return isTa
      ? `கட்-ஆஃப் ${cutoff} (${com})-க்குப் பரிந்துரைக்கப்படும் கல்லூரிகள்:\n\n${colLines}\n\nஉதவித்தொகைகள்:\n${topScholLines}`
      : `For cut-off ${cutoff} (${com}), here are recommended TNEA colleges:\n\n${colLines}\n\nMatching scholarships:\n${topScholLines}`;
  }

  if (q.includes('fee') || q.includes('loan') || q.includes('கட்டணம்') || q.includes('கடன்')) {
    return isTa
      ? `கல்லூரி கட்டணம் & கல்விக் கடன் விவரங்கள்:\n• அரசு / உதவி பெறும் பொறியியல்: ₹18,500 – ₹55,000 / வருடம்\n• தனியார் தன்னாட்சி பொறியியல்: ₹80,000 – ₹1,25,000 / வருடம்\n• PM-Vidyalaxmi & SBI கல்விக் கடன்: ₹7.5 லட்சம் வரை பிணையம் இல்லாமல் பெறலாம்.\n\nமுக்கிய உதவித்தொகைகள்:\n${topScholLines}`
      : `College Fees & Education Loan overview:\n• Govt / Aided Engineering: ₹18,500 – ₹55,000 / yr\n• Autonomous Engineering: ₹80,000 – ₹1,25,000 / yr\n• PM-Vidyalaxmi / SBI Student Loan: Up to ₹7.5L without collateral.\n\nCheck Explore → College Fees for full 38-district fee tables!`;
  }

  if (q.includes('course') || q.includes('degree') || q.includes('exam') || q.includes('group') || q.includes('படிப்பு') || q.includes('தேர்வு')) {
    const topCourses = FOR_YOU_COURSES.slice(0, 4)
      .map((c) => `• ${c.name} (${c.admission})`)
      .join('\n');
    const topExams = ENTRANCE_EXAMS.slice(0, 4)
      .map((e) => `• ${e.name} — ${e.schedule} (${e.fee})`)
      .join('\n');
    return isTa
      ? `${stage} நிலைக்கான முக்கிய படிப்புகள்:\n${topCourses}\n\nமுக்கிய தேர்வுகள்:\n${topExams}`
      : `Top degree paths for your ${stage} profile:\n${topCourses}\n\nKey entrance exams:\n${topExams}`;
  }

  return isTa
    ? `உங்கள் ${stage} விவரத்திற்கு ஏற்ப கல்லூரிகள், கட்-ஆஃப், கட்டணம் மற்றும் ${SCHOLARSHIPS.length} உதவித்தொகைகள் குறித்து உதவ முடியும். உங்கள் கட்-ஆஃப் அல்லது NEET மதிப்பெண்ணை அனுப்புங்கள்!`
    : `For your ${stage} profile, I can help with TNEA / NEET cutoffs, college fees, and ${SCHOLARSHIPS.length} scholarships. Try sharing your cutoff (e.g. "184.5 BC") or tap a quick prompt below!`;
}

const WAVE_BARS = [40, 75, 55, 95, 65, 85, 45, 90, 60, 80, 50, 95, 70, 55, 85, 40];

function TypingDots() {
  const dots = useRef([
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
  ]).current;

  useEffect(() => {
    const anims = dots.map((dot, idx) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(idx * 130),
          Animated.timing(dot, { toValue: -5, duration: 240, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0, duration: 240, useNativeDriver: true }),
          Animated.delay((2 - idx) * 130),
        ])
      )
    );
    anims.forEach((a) => a.start());
    return () => anims.forEach((a) => a.stop());
  }, [dots]);

  const dotColors = ['#818cf8', '#6366f1', COLORS.accent500];
  return (
    <View style={styles.typingDotsRow}>
      {dots.map((dot, idx) => (
        <Animated.View
          key={idx}
          style={[
            styles.typingDot,
            { backgroundColor: dotColors[idx], transform: [{ translateY: dot }] },
          ]}
        />
      ))}
    </View>
  );
}

function VoiceWaveBar() {
  const pulse = useRef(new Animated.Value(0.4)).current;
  const wave = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const pLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 450, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.35, duration: 450, useNativeDriver: true }),
      ])
    );
    const wLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(wave, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.timing(wave, { toValue: 0, duration: 500, useNativeDriver: true }),
      ])
    );
    pLoop.start();
    wLoop.start();
    return () => {
      pLoop.stop();
      wLoop.stop();
    };
  }, [pulse, wave]);

  return (
    <View style={styles.voiceWaveBox}>
      <Animated.View style={[styles.redRecordDot, { opacity: pulse }]} />
      <View style={styles.waveBarsRow}>
        {WAVE_BARS.map((pct, idx) => {
          const scaleY = wave.interpolate({
            inputRange: [0, 1],
            outputRange: [idx % 2 === 0 ? 0.45 : 1, idx % 2 === 0 ? 1 : 0.45],
          });
          return (
            <Animated.View
              key={idx}
              style={[
                styles.waveBar,
                { height: `${pct}%`, transform: [{ scaleY }] },
              ]}
            />
          );
        })}
      </View>
    </View>
  );
}

export default function AiChatScreen({ user }) {
  const { lang, t } = useLanguage();
  const scrollRef = useRef(null);
  const studentName = user?.name || t('student');
  const stage = user?.educationLevel || '12th';

  const makeWelcome = () => ({
    id: 'welcome',
    role: 'bot',
    time: 'Now',
    text:
      lang === 'ta'
        ? `வணக்கம் ${studentName}! நான் யாழினி, உங்கள் Vetri360 AI ஆலோசகர். உங்கள் ${stage} விவரங்களுக்கு ஏற்ப TNEA & மருத்துவ கட்-ஆஃப், கல்லூரிகள், கட்டணம் மற்றும் உதவித்தொகைகள் குறித்து தமிழ் அல்லது ஆங்கிலத்தில் கேளுங்கள்.`
        : `Hi ${studentName}! I'm Yazhini, your Vetri360 AI Counsellor. I've loaded your ${stage} profile${user?.course ? ` (${user.course})` : ''}. Ask me anything about TNEA & medical cutoffs, colleges, fees, or scholarships in English or தமிழ்.`,
  });

  const [aiInput, setAiInput] = useState('');
  const [aiMessages, setAiMessages] = useState([makeWelcome()]);
  const [isTyping, setIsTyping] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceIndex, setVoiceIndex] = useState(0);
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    const sub = Keyboard.addListener('keyboardDidShow', () => {
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (!listening) return undefined;
    const timer = setTimeout(() => {
      const sample = SUGGESTED_PROMPTS[voiceIndex % SUGGESTED_PROMPTS.length];
      const transcript = lang === 'ta' ? sample.ta : sample.en;
      setAiInput((prev) => (prev.trim() ? `${prev.trim()} ${transcript}` : transcript));
      setVoiceIndex((i) => i + 1);
      setListening(false);
    }, 1800);
    return () => clearTimeout(timer);
  }, [listening, voiceIndex, lang]);

  const sendAi = (preset) => {
    const q = (preset ?? aiInput).trim();
    if (!q || isTyping) return;

    setListening(false);
    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setAiMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text: q, time: nowLabel }]);
    if (!preset) setAiInput('');
    setIsTyping(true);

    setTimeout(() => {
      const reply = buildAiReply(q, user, lang);
      const replyTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setAiMessages((prev) => [...prev, { id: `a-${Date.now()}`, role: 'bot', text: reply, time: replyTime }]);
      setIsTyping(false);
    }, 450);
  };

  const handleVoicePress = () => {
    if (listening) {
      const sample = SUGGESTED_PROMPTS[voiceIndex % SUGGESTED_PROMPTS.length];
      const transcript = lang === 'ta' ? sample.ta : sample.en;
      setAiInput((prev) => (prev.trim() ? `${prev.trim()} ${transcript}` : transcript));
      setVoiceIndex((i) => i + 1);
      setListening(false);
    } else {
      setListening(true);
    }
  };

  const handleCopy = (id) => {
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 95 : 24}
    >
      {/* Clean Sub-Header Below AppHeader */}
      <View style={styles.assistantBar}>
        <View style={styles.avatarWrap}>
          <Image source={HERO_ROBOT} style={styles.headerRobotImg} resizeMode="contain" />
          <View style={styles.onlineDot} />
        </View>
        <View style={{ flex: 1 }}>
          <View style={styles.titleRow}>
            <Text style={styles.assistantTitle}>
              {lang === 'ta' ? 'யாழினி AI' : 'Yazhini AI'}
            </Text>
            <Text style={styles.onlineBadge}>Online</Text>
          </View>
          <Text style={styles.assistantSub} numberOfLines={1}>
            {lang === 'ta'
              ? `தமிழ் & ஆங்கில வழிகாட்டுதல் · ${stage}`
              : `Tamil & English Guidance · ${stage}`}
          </Text>
        </View>
        <Pressable
          onPress={() => {
            setAiMessages([makeWelcome()]);
            setIsTyping(false);
          }}
          style={styles.resetBtn}
          accessibilityLabel="New chat"
        >
          <Ionicons name="refresh-outline" size={16} color={COLORS.brand900} />
          <Text style={styles.resetBtnText}>{lang === 'ta' ? 'புதியது' : 'New'}</Text>
        </Pressable>
      </View>

      {/* Messages Area */}
      <ScrollView
        ref={scrollRef}
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
        style={styles.messagesScroll}
        contentContainerStyle={styles.messagesContent}
        showsVerticalScrollIndicator={false}
      >
        {aiMessages.map((m) => (
          <View
            key={m.id}
            style={[styles.msgRow, m.role === 'user' ? styles.msgRowUser : styles.msgRowBot]}
          >
            {m.role === 'bot' ? (
              <Image source={HERO_ROBOT} style={styles.botAvatarImg} resizeMode="contain" />
            ) : null}
            <View style={[styles.msgBubble, m.role === 'user' ? styles.msgUser : styles.msgBot]}>
              <Text style={[styles.msgText, m.role === 'user' && { color: COLORS.white }]}>
                {m.text}
              </Text>
              <View style={styles.msgMetaRow}>
                <Text style={[styles.msgTime, m.role === 'user' && { color: '#c7d2fe' }]}>
                  {m.time}
                </Text>
                {m.role === 'bot' ? (
                  <Pressable onPress={() => handleCopy(m.id)} style={styles.copyBtn}>
                    <Ionicons
                      name={copiedId === m.id ? 'checkmark' : 'copy-outline'}
                      size={12}
                      color={copiedId === m.id ? COLORS.emeraldText : COLORS.textLight}
                    />
                    <Text
                      style={[
                        styles.copyText,
                        copiedId === m.id && { color: COLORS.emeraldText },
                      ]}
                    >
                      {copiedId === m.id ? 'Copied' : 'Copy'}
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            </View>
          </View>
        ))}

        {isTyping ? (
          <View style={[styles.msgRow, styles.msgRowBot]}>
            <Image source={HERO_ROBOT} style={styles.botAvatarImg} resizeMode="contain" />
            <View style={[styles.msgBubble, styles.msgBot]}>
              <TypingDots />
            </View>
          </View>
        ) : null}
      </ScrollView>

      {/* Bottom Prompt Chips + Mic + Composer */}
      <View style={styles.bottomDock}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.promptRow}
        >
          {SUGGESTED_PROMPTS.map((item) => {
            const label = lang === 'ta' ? item.ta : item.en;
            return (
              <Pressable key={item.en} onPress={() => sendAi(label)} style={styles.promptChip}>
                <Text style={styles.promptChipText}>{label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.aiComposer}>
          <Pressable
            onPress={handleVoicePress}
            style={[styles.micBtn, listening && styles.micBtnActive]}
            accessibilityLabel="Voice input"
          >
            <Ionicons
              name={listening ? 'mic' : 'mic-outline'}
              size={20}
              color={listening ? COLORS.white : COLORS.textMuted}
            />
          </Pressable>
          {listening ? (
            <VoiceWaveBar />
          ) : (
            <TextInput
              value={aiInput}
              onChangeText={setAiInput}
              placeholder={t('aiPlaceholder')}
              placeholderTextColor={COLORS.textLight}
              style={styles.aiInput}
              returnKeyType="send"
              onSubmitEditing={() => sendAi()}
            />
          )}
          <Pressable
            onPress={() => sendAi()}
            disabled={!aiInput.trim() || isTyping}
            style={[styles.aiSendBtn, (!aiInput.trim() || isTyping) && styles.aiSendDisabled]}
          >
            <Ionicons name="send" size={18} color={COLORS.white} />
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FAF8FF' },
  assistantBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.white,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  avatarWrap: { position: 'relative' },
  headerRobotImg: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.brand50,
  },
  onlineDot: {
    position: 'absolute',
    bottom: -1,
    right: -1,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#10b981',
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  assistantTitle: { fontSize: 14.5, fontWeight: '800', color: COLORS.brand950 },
  onlineBadge: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.emeraldText,
    backgroundColor: COLORS.emeraldBg,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
    overflow: 'hidden',
  },
  assistantSub: { fontSize: 11, color: COLORS.textMuted, marginTop: 1 },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: COLORS.brand50,
    borderWidth: 1,
    borderColor: COLORS.brand100,
  },
  resetBtnText: { fontSize: 11.5, fontWeight: '800', color: COLORS.brand900 },
  messagesScroll: { flex: 1 },
  messagesContent: { padding: 14, gap: 12 },
  msgRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  msgRowBot: { justifyContent: 'flex-start' },
  msgRowUser: { justifyContent: 'flex-end' },
  botAvatarImg: { width: 30, height: 30, marginTop: 2 },
  msgBubble: { maxWidth: '80%', borderRadius: 18, padding: 12 },
  msgBot: {
    borderTopLeftRadius: 4,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.brand100,
  },
  msgUser: {
    borderTopRightRadius: 4,
    backgroundColor: COLORS.brand900,
  },
  msgText: { fontSize: 13, color: COLORS.text, lineHeight: 19 },
  msgMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 5,
  },
  msgTime: { fontSize: 10, color: COLORS.textLight },
  copyBtn: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  copyText: { fontSize: 10.5, fontWeight: '700', color: COLORS.textLight },
  typingDotsRow: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 4, paddingHorizontal: 2 },
  typingDot: { width: 7, height: 7, borderRadius: 4 },
  voiceWaveBox: {
    flex: 1,
    height: 42,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.brand50,
    borderWidth: 1,
    borderColor: COLORS.brand100,
    borderRadius: 14,
    paddingHorizontal: 12,
  },
  redRecordDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#ef4444' },
  waveBarsRow: {
    flex: 1,
    height: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
  },
  waveBar: { width: 2.5, borderRadius: 2, backgroundColor: COLORS.brand800 },
  aiSendDisabled: { opacity: 0.5 },
  bottomDock: {
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 12,
  },
  promptRow: { gap: 8, paddingBottom: 8 },
  promptChip: {
    backgroundColor: COLORS.brand50,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: COLORS.brand100,
  },
  promptChipText: { fontSize: 11, fontWeight: '700', color: COLORS.brand900 },
  aiComposer: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  micBtn: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micBtnActive: {
    backgroundColor: COLORS.accent500,
    borderColor: COLORS.accent500,
  },
  aiInput: {
    flex: 1,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 13,
    color: COLORS.text,
  },
  aiSendBtn: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: COLORS.accent500,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
