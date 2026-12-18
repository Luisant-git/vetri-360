import { useEffect, useRef, useState } from 'react';
import {
  Image,
  Keyboard,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../theme/colors';

const HERO_ROBOT = require('../../assets/hero-chibi-robot.png');

const QUICK_PROMPTS = [
  'Which CSE colleges match 180+ cutoff?',
  'What scholarships can I apply for?',
  'How do I book a 1-on-1 counselling session?',
];

function getQuickReply(text) {
  const q = text.toLowerCase();
  if (q.includes('cutoff') || q.includes('college') || q.includes('tnea')) {
    return 'You can check your personalized TNEA / NEET college matches and fee structures inside Admission Journey & For You. Tap Full view above for the complete AI assistant.';
  }
  if (q.includes('scholar') || q.includes('loan') || q.includes('fee')) {
    return 'Vetri360 lists TN Government, First Graduate, and minority scholarships plus Vidyalakshmi education loans in Scholarships & Exams.';
  }
  if (q.includes('session') || q.includes('book') || q.includes('counsell')) {
    return 'Open Book a Session from the dashboard or sidebar to pick Career Discovery, TNEA Choice Filling, or Resume Prep.';
  }
  return 'I can help with Tamil Nadu college cutoffs, courses, scholarships, mock tests, and career guidance. Tap Full view for detailed personalized answers!';
}

export default function FloatingAiButton({ user, onOpenFullView, hidden = false }) {
  const insets = useSafeAreaInsets();
  const userName = (user?.name || '').trim();
  const greetingText = userName
    ? `Hello ${userName}! How can I help you today?`
    : 'Hello! How can I help you today?';

  const [chatOpen, setChatOpen] = useState(false);
  const [greetingVisible, setGreetingVisible] = useState(true);
  const [typedLength, setTypedLength] = useState(0);
  const [input, setInput] = useState('');
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [messages, setMessages] = useState([
    { role: 'bot', text: greetingText },
  ]);
  const scrollRef = useRef(null);

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', (e) => {
      setKeyboardHeight(e.endCoordinates?.height || 280);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardHeight(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useEffect(() => {
    if (!greetingVisible || chatOpen || hidden) return undefined;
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
      setGreetingVisible(false);
    }, greetingText.length * 35 + 8000);

    return () => {
      clearInterval(interval);
      clearTimeout(hideTimer);
    };
  }, [greetingText, greetingVisible, chatOpen, hidden]);

  useEffect(() => {
    if (chatOpen) {
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
    }
  }, [messages, chatOpen]);

  if (hidden) return null;

  const handleSend = (preset) => {
    const text = (preset != null ? preset : input).trim();
    if (!text) return;
    setMessages((prev) => [
      ...prev,
      { role: 'user', text },
      { role: 'bot', text: getQuickReply(text) },
    ]);
    if (preset == null) setInput('');
  };

  return (
    <>
      <View
        pointerEvents="box-none"
        style={[styles.stickyWrap, { bottom: Math.max(insets.bottom, 10) + 64 }]}
      >
        {!chatOpen && greetingVisible ? (
          <View style={styles.bubbleWrap}>
            <View style={styles.bubbleRow}>
              <Pressable
                onPress={() => {
                  setGreetingVisible(false);
                  setChatOpen(true);
                }}
                style={styles.bubbleTextBtn}
              >
                <Text style={styles.bubbleText}>
                  {greetingText.slice(0, typedLength) || greetingText}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setGreetingVisible(false)}
                hitSlop={8}
                style={styles.bubbleClose}
              >
                <Ionicons name="close" size={14} color={COLORS.textLight} />
              </Pressable>
            </View>
            <View style={styles.bubblePointer} />
          </View>
        ) : null}

        <Pressable
          onPress={() => {
            setGreetingVisible(false);
            setChatOpen((prev) => !prev);
          }}
          accessibilityLabel="Ask Vetri360 AI Chatbot"
          style={styles.fab}
        >
          {chatOpen ? (
            <Ionicons name="close" size={24} color={COLORS.white} />
          ) : (
            <>
              <Image source={HERO_ROBOT} style={styles.fabRobot} resizeMode="contain" />
              <View style={styles.onlineDot} />
            </>
          )}
        </Pressable>
      </View>

      <Modal
        visible={chatOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setChatOpen(false)}
      >
        <View
          style={[
            styles.modalBackdrop,
            { paddingBottom: keyboardHeight > 0 ? keyboardHeight + 10 : 88 },
          ]}
        >
          <View style={styles.chatCard}>
            <View style={styles.chatHeader}>
              <View style={styles.chatHeaderLeft}>
                <View style={styles.headerAvatarWrap}>
                  <Image source={HERO_ROBOT} style={styles.headerAvatar} resizeMode="contain" />
                </View>
                <View>
                  <Text style={styles.chatHeaderTitle}>Vetri360 AI</Text>
                  <Text style={styles.chatHeaderSub}>Instant admission & career help</Text>
                </View>
              </View>

              <View style={styles.chatHeaderActions}>
                {onOpenFullView ? (
                  <Pressable
                    onPress={() => {
                      setChatOpen(false);
                      onOpenFullView();
                    }}
                    style={styles.fullViewBtn}
                  >
                    <Ionicons name="expand-outline" size={12} color={COLORS.white} />
                    <Text style={styles.fullViewText}>Full view</Text>
                  </Pressable>
                ) : null}
                <Pressable onPress={() => setChatOpen(false)} style={styles.closeModalBtn}>
                  <Ionicons name="close" size={18} color="#c7d2fe" />
                </Pressable>
              </View>
            </View>

            <ScrollView
              ref={scrollRef}
              style={styles.messagesList}
              contentContainerStyle={styles.messagesContent}
              showsVerticalScrollIndicator={false}
            >
              {messages.map((m, idx) => (
                <View
                  key={`${m.role}-${idx}`}
                  style={[
                    styles.msgRow,
                    m.role === 'user' ? styles.msgRowUser : styles.msgRowBot,
                  ]}
                >
                  {m.role === 'bot' ? (
                    <Image source={HERO_ROBOT} style={styles.msgAvatar} resizeMode="contain" />
                  ) : null}
                  <View
                    style={[
                      styles.msgBubble,
                      m.role === 'user' ? styles.userBubble : styles.botBubble,
                    ]}
                  >
                    <Text style={m.role === 'user' ? styles.userMsgText : styles.botMsgText}>
                      {m.text}
                    </Text>
                  </View>
                </View>
              ))}
            </ScrollView>

            <View style={styles.promptsWrap}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.promptsRow}>
                {QUICK_PROMPTS.map((qp) => (
                  <Pressable key={qp} onPress={() => handleSend(qp)} style={styles.promptChip}>
                    <Text style={styles.promptChipText}>{qp}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>

            <View style={styles.inputRow}>
              <TextInput
                value={input}
                onChangeText={setInput}
                placeholder="Ask Vetri360 AI..."
                placeholderTextColor={COLORS.textLight}
                style={styles.input}
                returnKeyType="send"
                onSubmitEditing={() => handleSend()}
              />
              <Pressable
                onPress={() => handleSend()}
                disabled={!input.trim()}
                style={[styles.sendBtn, !input.trim() && styles.sendBtnDisabled]}
              >
                <Ionicons name="send" size={15} color={COLORS.white} />
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  stickyWrap: {
    position: 'absolute',
    right: 16,
    bottom: 72,
    alignItems: 'flex-end',
    zIndex: 50,
  },
  bubbleWrap: {
    minWidth: 195,
    maxWidth: 255,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 14,
    elevation: 6,
  },
  bubbleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  bubbleTextBtn: {
    flexShrink: 1,
  },
  bubbleText: {
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.text,
    fontWeight: '500',
  },
  bubbleClose: {
    padding: 2,
  },
  bubblePointer: {
    position: 'absolute',
    bottom: -6,
    right: 20,
    width: 12,
    height: 12,
    backgroundColor: COLORS.white,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
    transform: [{ rotate: '45deg' }],
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.brand900,
    borderWidth: 2.5,
    borderColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.brand950,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 8,
  },
  fabRobot: {
    width: 40,
    height: 40,
  },
  onlineDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#34d399',
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-end',
    padding: 14,
    paddingBottom: 80,
  },
  chatCard: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.brand100,
    maxHeight: '78%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 12,
  },
  chatHeader: {
    backgroundColor: COLORS.brand900,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  chatHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  headerAvatarWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerAvatar: {
    width: 30,
    height: 30,
  },
  chatHeaderTitle: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '800',
  },
  chatHeaderSub: {
    color: '#c7d2fe',
    fontSize: 10.5,
  },
  chatHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  fullViewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  fullViewText: {
    color: COLORS.white,
    fontSize: 10.5,
    fontWeight: '700',
  },
  closeModalBtn: {
    padding: 4,
  },
  messagesList: {
    backgroundColor: COLORS.bg,
    maxHeight: 250,
  },
  messagesContent: {
    padding: 12,
    gap: 10,
  },
  msgRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  msgRowUser: {
    justifyContent: 'flex-end',
  },
  msgRowBot: {
    justifyContent: 'flex-start',
  },
  msgAvatar: {
    width: 24,
    height: 24,
    marginTop: 2,
  },
  msgBubble: {
    maxWidth: '82%',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  userBubble: {
    backgroundColor: COLORS.brand900,
    borderTopRightRadius: 4,
  },
  botBubble: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.brand100,
    borderTopLeftRadius: 4,
  },
  userMsgText: {
    color: COLORS.white,
    fontSize: 12,
    lineHeight: 17,
  },
  botMsgText: {
    color: COLORS.text,
    fontSize: 12,
    lineHeight: 17,
  },
  promptsWrap: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.white,
    paddingTop: 8,
    paddingHorizontal: 10,
  },
  promptsRow: {
    gap: 6,
    paddingBottom: 4,
  },
  promptChip: {
    backgroundColor: COLORS.brand50,
    borderWidth: 1,
    borderColor: COLORS.brand100,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  promptChipText: {
    fontSize: 10.5,
    fontWeight: '600',
    color: COLORS.brand800,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  input: {
    flex: 1,
    height: 38,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    fontSize: 12.5,
    color: COLORS.text,
  },
  sendBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.accent500,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    opacity: 0.45,
  },
});
