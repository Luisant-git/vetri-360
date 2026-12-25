import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { COLORS } from '../../theme/colors';
import { EDUCATION_LEVELS, INITIAL_MENTORS, INITIAL_STUDENTS, STAGE_COURSES } from '../../data/mobileData';
import {
  MOBILE_NUMBER_TYPES,
  validateStudentMobile,
} from '../../utils/studentRegistration';
import {
  loginApi,
  mapBackendUserToMobile,
  registerStudentApi,
} from '../../api/authApi';
import { useLanguage } from '../../i18n/LanguageContext';
import BrandLogo from '../../components/BrandLogo';
import SelectField from '../../components/SelectModal';

const COMMUNITIES = ['OC', 'BC', 'BCM', 'MBC', 'SC', 'SCA', 'ST'];
const GENDERS = ['Male', 'Female', 'Others'];

function formatDate(d) {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function formatTime(d) {
  let hours = d.getHours();
  const mins = String(d.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${String(hours).padStart(2, '0')}:${mins} ${ampm}`;
}

export default function AuthScreen({ onSignIn }) {
  const { lang, toggleLang, t } = useLanguage();
  const [role, setRole] = useState('student');
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [mobileNumberType, setMobileNumberType] = useState('STUDENT');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  const [educationLevel, setEducationLevel] = useState('12th');
  const [course, setCourse] = useState(STAGE_COURSES['12th'][0]);
  const [community, setCommunity] = useState('');
  const [gender, setGender] = useState('');

  const [dobDate, setDobDate] = useState(new Date(2008, 4, 14));
  const [dob, setDob] = useState('');
  const [showDobPicker, setShowDobPicker] = useState(false);

  const [timeDate, setTimeDate] = useState(new Date(2008, 4, 14, 8, 30));
  const [birthTime, setBirthTime] = useState('');
  const [showTimePicker, setShowTimePicker] = useState(false);

  const [birthPlace, setBirthPlace] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Jelly spring animation for centered Student / Team segmented pill
  const [trackWidth, setTrackWidth] = useState(0);
  const slideAnim = useRef(new Animated.Value(0)).current;
  const modeAnim = useRef(new Animated.Value(1)).current;
  const modeSlide = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(slideAnim, {
      toValue: role === 'team' ? 1 : 0,
      tension: 65,
      friction: 7,
      useNativeDriver: true,
    }).start();
  }, [role, slideAnim]);

  useEffect(() => {
    modeAnim.setValue(0.2);
    modeSlide.setValue(22);
    Animated.parallel([
      Animated.timing(modeAnim, {
        toValue: 1,
        duration: 240,
        useNativeDriver: true,
      }),
      Animated.spring(modeSlide, {
        toValue: 0,
        tension: 65,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, [mode, modeAnim, modeSlide]);

  const pillWidth = trackWidth > 8 ? (trackWidth - 8) / 2 : 0;
  const pillTranslateX = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, pillWidth],
  });

  const fillDemo = () => {
    setError('');
    if (role === 'team') {
      setMode('login');
      setEmail('counsellor@vetri360.in');
      setPassword('vetri123');
    } else if (mode === 'register') {
      setName('Kavya S');
      setMobileNumber('9876543210');
      setMobileNumberType('STUDENT');
      setEmail('kavya@vetri360.in');
      setPassword('vetri123');
      setEducationLevel('10th');
      setCourse(STAGE_COURSES['10th'][0]);
      setCommunity('BC');
      setGender('Female');
      setDob('14/05/2009');
      setBirthTime('08:30 AM');
      setBirthPlace('Perambalur');
    } else {
      setEmail('student@vetri360.in');
      setPassword('vetri123');
    }
  };

  const handleSubmit = async () => {
    setError('');
    const trimmedEmail = email.trim().toLowerCase();
    let mobileResult = { valid: true, normalized: '' };

    if (role === 'student' && mode === 'register') {
      if (name.trim().length < 2) {
        setError(t('errName'));
        return;
      }
      mobileResult = validateStudentMobile(mobileNumber, mobileNumberType);
      if (!mobileResult.valid) {
        setError(mobileResult.error);
        return;
      }
      if (!trimmedEmail || !trimmedEmail.includes('@')) {
        setError(t('errEmail'));
        return;
      }
      if (!password || password.length < 6) {
        setError(t('errPassword'));
        return;
      }

      setSubmitting(true);
      try {
        const res = await registerStudentApi({
          fullName: name.trim(),
          mobileNumber: mobileResult.normalized,
          mobileNumberType,
          email: trimmedEmail || undefined,
          password,
          educationLevel,
          interestedCourse: course || undefined,
          community: community || undefined,
          gender: gender || undefined,
          dob: dob || undefined,
          birthTime: birthTime || undefined,
          birthPlace: birthPlace.trim() || undefined,
        });
        onSignIn(mapBackendUserToMobile(res.user, res.accessToken, res.permissions));
      } catch (err) {
        setError(err.message || 'Registration failed.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!trimmedEmail) {
      setError('Please enter your email or ID.');
      return;
    }
    if (!password || password.length < 6) {
      setError(t('errPassword'));
      return;
    }

    setSubmitting(true);
    try {
      const res = await loginApi({ identifier: trimmedEmail, password });
      const mapped = mapBackendUserToMobile(res.user, res.accessToken, res.permissions);
      onSignIn(mapped);
    } catch (err) {
      setError(err.message || 'Invalid credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const openDobPicker = () => {
    if (Platform.OS === 'android' && DateTimePickerAndroid?.open) {
      try {
        DateTimePickerAndroid.open({
          value: dobDate,
          mode: 'date',
          maximumDate: new Date(),
          onChange: (event, selectedDate) => {
            if (event.type === 'set' && selectedDate) {
              setDobDate(selectedDate);
              setDob(formatDate(selectedDate));
            }
          },
        });
        return;
      } catch {
        // fallback to declarative picker
      }
    }
    setShowDobPicker(true);
  };

  const openTimePicker = () => {
    if (Platform.OS === 'android' && DateTimePickerAndroid?.open) {
      try {
        DateTimePickerAndroid.open({
          value: timeDate,
          mode: 'time',
          onChange: (event, selectedTime) => {
            if (event.type === 'set' && selectedTime) {
              setTimeDate(selectedTime);
              setBirthTime(formatTime(selectedTime));
            }
          },
        });
        return;
      } catch {
        // fallback to declarative picker
      }
    }
    setShowTimePicker(true);
  };

  const isRegister = mode === 'register';

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: COLORS.brand950 }]} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: COLORS.brand950 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Animated.View
          style={{
            flex: 1,
            opacity: modeAnim,
            transform: [{ translateY: modeSlide }],
          }}
        >
        {!isRegister ? (
          <View style={styles.loginShell}>
            {/* Top Navy Hero Section */}
            <View style={styles.loginTopHero}>
              <View style={styles.topLangRow}>
                <Pressable onPress={toggleLang} style={styles.navyLangPill}>
                  <Ionicons name="globe-outline" size={14} color={COLORS.white} />
                  <Text style={[styles.navyLangCode, lang === 'en' && styles.navyLangCodeActive]}>EN</Text>
                  <Text style={styles.navyLangSep}>/</Text>
                  <Text style={[styles.navyLangCode, lang === 'ta' && styles.navyLangCodeActive]}>தமிழ்</Text>
                </Pressable>
              </View>
              <View style={styles.heroLogoCenter}>
                <BrandLogo dark size="lg" />
                <Text style={styles.heroTagline}>
                  {lang === 'ta'
                    ? 'தமிழ்நாடு கல்வி & தொழில் வழிகாட்டி'
                    : 'Tamil Nadu Career & Admission Guidance'}
                </Text>
              </View>
            </View>

            {/* Full-Width White Bottom Sheet */}
            <ScrollView
              style={styles.loginSheet}
              contentContainerStyle={styles.loginSheetContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <View>
                <View style={styles.cardHeaderCenter}>
                  <Text style={styles.cardWelcomeTitle}>
                    {lang === 'ta' ? 'வெற்றி360-க்கு நல்வரவு' : 'Welcome back'}
                  </Text>
                  <View style={styles.heroAccentLine} />
                </View>

                {/* Centered Jelly-Spring Student / Team Switcher */}
              <View
                style={styles.jellyTrack}
                onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
              >
                {pillWidth > 0 ? (
                  <Animated.View
                    style={[
                      styles.jellyThumb,
                      {
                        width: pillWidth,
                        transform: [{ translateX: pillTranslateX }],
                      },
                    ]}
                  />
                ) : null}
                {[
                  { id: 'student', label: t('student'), icon: 'school-outline' },
                  { id: 'team', label: t('teamCounsellor'), icon: 'people-outline' },
                ].map((item) => {
                  const active = role === item.id;
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => {
                        setRole(item.id);
                        setError('');
                      }}
                      style={styles.jellyOption}
                    >
                      <Ionicons
                        name={item.icon}
                        size={16}
                        color={active ? COLORS.white : COLORS.textMuted}
                      />
                      <Text style={[styles.jellyText, active && styles.jellyTextActive]}>
                        {item.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {error ? (
                <View style={styles.errorBox}>
                  <Ionicons name="alert-circle" size={16} color={COLORS.redText} />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}

              <Text style={styles.fieldLabel}>{t('email')} *</Text>
              <View style={styles.inputBox}>
                <Ionicons name="mail-outline" size={17} color={COLORS.textLight} />
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder={
                    role === 'team' ? 'counsellor@vetri360.in' : 'student@vetri360.in'
                  }
                  placeholderTextColor={COLORS.textLight}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={styles.inputField}
                />
              </View>

              <Text style={styles.fieldLabel}>{t('password')} *</Text>
              <View style={styles.inputBox}>
                <Ionicons name="lock-closed-outline" size={17} color={COLORS.textLight} />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="••••••••"
                  placeholderTextColor={COLORS.textLight}
                  secureTextEntry={!showPass}
                  style={styles.inputField}
                />
                <Pressable onPress={() => setShowPass((p) => !p)} style={styles.eyeBtn}>
                  <Ionicons
                    name={showPass ? 'eye-off-outline' : 'eye-outline'}
                    size={19}
                    color={COLORS.textMuted}
                  />
                </Pressable>
              </View>

              <Pressable onPress={fillDemo} style={styles.demoLinkRow}>
                <Ionicons name="flash-outline" size={14} color={COLORS.accent500} />
                <Text style={styles.helperLeftLink}>{t('fillDemo')}</Text>
              </Pressable>

              <Pressable onPress={handleSubmit} style={styles.proCtaBtn}>
                <Text style={styles.ctaBtnText}>{t('signIn')}</Text>
                <Ionicons name="arrow-forward" size={17} color={COLORS.white} />
              </Pressable>

              <Pressable
                onPress={() => {
                  setRole('student');
                  setMode('register');
                  setError('');
                }}
                style={styles.createLinkWrap}
              >
                <Text style={styles.createLinkMuted}>
                  {lang === 'ta' ? 'புதிய மாணவரா? ' : 'New to Vetri360? '}
                  <Text style={styles.createLinkBold}>{t('createStudentAccount')}</Text>
                </Text>
              </Pressable>
              </View>
            </ScrollView>
          </View>
        ) : (
          <View style={styles.registerShell}>
            {/* Top Indigo Strip */}
            <View style={styles.registerTopStrip} />

            {/* Curved White Sign-Up Sheet */}
            <ScrollView
              style={styles.registerSheet}
              contentContainerStyle={styles.registerSheetContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.regHeaderRow}>
                <Pressable
                  onPress={() => {
                    setMode('login');
                    setError('');
                  }}
                  style={styles.backIconBtn}
                  accessibilityLabel="Back to Sign In"
                >
                  <Ionicons name="chevron-back" size={22} color={COLORS.brand950} />
                </Pressable>
                <Text style={styles.regHeaderTitle} numberOfLines={1}>
                  {t('createStudentAccount')}
                </Text>
                <Pressable onPress={toggleLang} style={styles.langLightPill}>
                  <Text style={styles.langLightText}>{lang === 'en' ? 'தமிழ்' : 'EN'}</Text>
                </Pressable>
              </View>

              {error ? (
                <View style={styles.errorBox}>
                  <Ionicons name="alert-circle" size={16} color={COLORS.redText} />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}

              <Text style={styles.fieldLabel}>{t('fullName')} *</Text>
              <View style={styles.inputBox}>
                <Ionicons name="person-outline" size={17} color={COLORS.textLight} />
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Student full name"
                  placeholderTextColor={COLORS.textLight}
                  style={styles.inputField}
                />
              </View>

              <Text style={styles.fieldLabel}>Mobile Number *</Text>
              <View style={styles.inputBox}>
                <Ionicons name="call-outline" size={17} color={COLORS.textLight} />
                <TextInput
                  value={mobileNumber}
                  onChangeText={setMobileNumber}
                  placeholder="10-digit Indian mobile number"
                  placeholderTextColor={COLORS.textLight}
                  keyboardType="phone-pad"
                  maxLength={14}
                  style={styles.inputField}
                />
              </View>

              <SelectField
                label="Mobile Number Type *"
                value={mobileNumberType}
                options={MOBILE_NUMBER_TYPES}
                placeholder="Select mobile owner…"
                icon="people-outline"
                onSelect={(val) => setMobileNumberType(val || 'STUDENT')}
              />
              <Text style={styles.astroSectionSub}>
                Students without a personal phone can enter their parent&apos;s or guardian&apos;s mobile number.
              </Text>

              <View style={styles.eduSection}>
                <Text style={styles.eduSectionTitle}>{t('educationalDetails')}</Text>

                <SelectField
                  label={`${t('completedEdu')} *`}
                  value={educationLevel}
                  options={EDUCATION_LEVELS}
                  placeholder="Select completed level…"
                  icon="school-outline"
                  onSelect={(val) => {
                    setEducationLevel(val);
                    setCourse(STAGE_COURSES[val]?.[0] || '');
                  }}
                />

                <SelectField
                  label={t('interestedCourse')}
                  value={course}
                  options={STAGE_COURSES[educationLevel] || []}
                  placeholder="Select interested course…"
                  icon="book-outline"
                  onSelect={setCourse}
                />

                <View style={styles.twoColRow}>
                  <View style={{ flex: 1 }}>
                    <SelectField
                      label={t('community')}
                      value={community}
                      options={COMMUNITIES}
                      placeholder="Select…"
                      onSelect={setCommunity}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <SelectField
                      label={t('gender')}
                      value={gender}
                      options={GENDERS}
                      placeholder="Select…"
                      onSelect={setGender}
                    />
                  </View>
                </View>
              </View>

              <View style={styles.astroSection}>
                <Text style={styles.astroSectionTitle}>{t('astrologicalDetails')}</Text>
                <Text style={styles.astroSectionSub}>{t('astroSub')}</Text>

                <View style={styles.twoColRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.fieldLabel}>{t('dob')}</Text>
                    {Platform.OS === 'web' ? (
                      <View style={styles.pickerBtn}>
                        <input
                          type="date"
                          max={new Date().toISOString().slice(0, 10)}
                          value={
                            dob && dob.includes('/')
                              ? dob.split('/').reverse().join('-')
                              : ''
                          }
                          onChange={(e) => {
                            const val = e.target.value;
                            if (!val) {
                              setDob('');
                              return;
                            }
                            const [y, m, d] = val.split('-');
                            setDob(`${d}/${m}/${y}`);
                            setDobDate(new Date(Number(y), Number(m) - 1, Number(d)));
                          }}
                          style={{
                            flex: 1,
                            width: '100%',
                            border: 'none',
                            outline: 'none',
                            background: 'transparent',
                            fontSize: 13,
                            color: COLORS.text,
                          }}
                        />
                      </View>
                    ) : (
                      <Pressable onPress={openDobPicker} style={styles.pickerBtn}>
                        <Ionicons name="calendar-outline" size={16} color={COLORS.textMuted} />
                        <Text style={[styles.pickerText, !dob && styles.pickerPlaceholder]}>
                          {dob || 'DD/MM/YYYY'}
                        </Text>
                      </Pressable>
                    )}
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={styles.fieldLabel}>{t('birthTime')}</Text>
                    {Platform.OS === 'web' ? (
                      <View style={styles.pickerBtn}>
                        <input
                          type="time"
                          onChange={(e) => {
                            const val = e.target.value;
                            if (!val) {
                              setBirthTime('');
                              return;
                            }
                            const [hh, mm] = val.split(':').map(Number);
                            const dt = new Date(2008, 4, 14, hh, mm);
                            setTimeDate(dt);
                            setBirthTime(formatTime(dt));
                          }}
                          style={{
                            flex: 1,
                            width: '100%',
                            border: 'none',
                            outline: 'none',
                            background: 'transparent',
                            fontSize: 13,
                            color: COLORS.text,
                          }}
                        />
                      </View>
                    ) : (
                      <Pressable onPress={openTimePicker} style={styles.pickerBtn}>
                        <Ionicons name="time-outline" size={16} color={COLORS.textMuted} />
                        <Text style={[styles.pickerText, !birthTime && styles.pickerPlaceholder]}>
                          {birthTime || 'HH:MM AM'}
                        </Text>
                      </Pressable>
                    )}
                  </View>
                </View>

                <Text style={styles.fieldLabel}>{t('birthPlace')}</Text>
                <View style={styles.inputBox}>
                  <Ionicons name="location-outline" size={17} color={COLORS.textLight} />
                  <TextInput
                    value={birthPlace}
                    onChangeText={setBirthPlace}
                    placeholder="e.g. Perambalur"
                    placeholderTextColor={COLORS.textLight}
                    style={styles.inputField}
                  />
                </View>
              </View>

              <Text style={styles.fieldLabel}>{t('email')} *</Text>
              <View style={styles.inputBox}>
                <Ionicons name="mail-outline" size={17} color={COLORS.textLight} />
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="student@vetri360.in"
                  placeholderTextColor={COLORS.textLight}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={styles.inputField}
                />
              </View>

              <Text style={styles.fieldLabel}>{t('password')} *</Text>
              <View style={styles.inputBox}>
                <Ionicons name="lock-closed-outline" size={17} color={COLORS.textLight} />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="••••••••"
                  placeholderTextColor={COLORS.textLight}
                  secureTextEntry={!showPass}
                  style={styles.inputField}
                />
                <Pressable onPress={() => setShowPass((p) => !p)} style={styles.eyeBtn}>
                  <Ionicons
                    name={showPass ? 'eye-off-outline' : 'eye-outline'}
                    size={19}
                    color={COLORS.textMuted}
                  />
                </Pressable>
              </View>

              <View style={styles.helperLinksRow}>
                <Pressable onPress={fillDemo}>
                  <Text style={styles.helperLeftLink}>{t('fillDemo')}</Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    setMode('login');
                    setError('');
                  }}
                >
                  <Text style={styles.helperRightLink}>{t('signIn')}</Text>
                </Pressable>
              </View>

              <Pressable onPress={handleSubmit} disabled={submitting} style={[styles.ctaBtn, submitting && { opacity: 0.6 }]}>
                <Text style={styles.ctaBtnText}>
                  {submitting ? 'Please wait...' : t('createStudentAccount')}
                </Text>
                <Ionicons name="arrow-forward" size={17} color={COLORS.white} />
              </Pressable>
            </ScrollView>
          </View>
        )}
        </Animated.View>
      </KeyboardAvoidingView>

      {Platform.OS !== 'web' && showDobPicker && (
        <DateTimePicker
          value={dobDate}
          mode="date"
          display="default"
          maximumDate={new Date()}
          onChange={(event, selectedDate) => {
            setShowDobPicker(false);
            if (event.type === 'set' && selectedDate) {
              setDobDate(selectedDate);
              setDob(formatDate(selectedDate));
            }
          }}
        />
      )}

      {Platform.OS !== 'web' && showTimePicker && (
        <DateTimePicker
          value={timeDate}
          mode="time"
          display="default"
          onChange={(event, selectedTime) => {
            setShowTimePicker(false);
            if (event.type === 'set' && selectedTime) {
              setTimeDate(selectedTime);
              setBirthTime(formatTime(selectedTime));
            }
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },

  /* Two-Tone Navy Top + Full-Width White Bottom Sheet */
  loginShell: { flex: 1, backgroundColor: COLORS.brand950 },
  loginTopHero: {
    backgroundColor: COLORS.brand950,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 38,
  },
  heroLogoCenter: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    gap: 8,
  },
  heroTagline: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#c7d2fe',
    letterSpacing: 0.2,
  },
  loginSheet: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
  },
  loginSheetContent: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingTop: 24,
    paddingBottom: 28,
  },
  topLangRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 8,
  },
  navyLangPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  navyLangCode: { fontSize: 11.5, fontWeight: '700', color: '#c7d2fe' },
  navyLangCodeActive: { color: COLORS.white, fontWeight: '800' },
  navyLangSep: { fontSize: 11, color: 'rgba(255,255,255,0.35)' },
  centerLoginWrap: {
    flex: 1,
    justifyContent: 'center',
  },
  cardHeaderCenter: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
    gap: 8,
  },
  cardWelcomeTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.brand950,
    letterSpacing: -0.3,
  },
  welcomeBlock: {
    alignItems: 'center',
    marginBottom: 22,
    paddingHorizontal: 8,
  },
  topPortalPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.brand50,
    borderWidth: 1,
    borderColor: COLORS.brand100,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 5,
    marginBottom: 12,
  },
  topPortalText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.brand800,
    letterSpacing: 0.8,
  },
  welcomeTitle: {
    fontSize: 27,
    fontWeight: '800',
    color: COLORS.brand950,
    letterSpacing: -0.4,
    textAlign: 'center',
  },
  heroAccentLine: {
    width: 36,
    height: 3.5,
    borderRadius: 2,
    backgroundColor: COLORS.accent500,
    marginTop: -2,
    marginBottom: 2,
  },
  welcomeSub: {
    fontSize: 13.5,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  proCard: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 6,
  },
  proCtaBtn: {
    marginTop: 20,
    width: '100%',
    backgroundColor: COLORS.accent500,
    paddingVertical: 14,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: COLORS.accent500,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  langSwitchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.white,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  langCode: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textLight,
  },
  langCodeActive: {
    color: COLORS.brand900,
    fontWeight: '800',
  },
  langSep: {
    fontSize: 11,
    color: COLORS.border,
    fontWeight: '700',
  },
  createLinkWrap: {
    marginTop: 18,
    alignItems: 'center',
    paddingVertical: 4,
  },
  createLinkMuted: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  createLinkBold: {
    fontWeight: '800',
    color: COLORS.accent600,
  },
  jellyTrack: {
    alignSelf: 'center',
    width: '86%',
    flexDirection: 'row',
    backgroundColor: '#f1f5f9',
    borderRadius: 999,
    padding: 4,
    marginBottom: 10,
    position: 'relative',
  },
  jellyThumb: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    left: 4,
    borderRadius: 999,
    backgroundColor: COLORS.brand900,
    shadowColor: COLORS.brand900,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  jellyOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    zIndex: 1,
  },
  jellyText: { fontSize: 13, fontWeight: '700', color: COLORS.textMuted },
  jellyTextActive: { color: COLORS.white, fontWeight: '800' },
  demoLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 12,
    alignSelf: 'flex-start',
  },
  signupFooter: { alignItems: 'center', marginTop: 18, paddingVertical: 4 },
  signupMuted: { fontSize: 12.5, color: COLORS.textMuted },
  signupOrange: { fontWeight: '800', color: COLORS.accent600 },

  /* Role Switcher */
  roleRow: { flexDirection: 'row', gap: 10, marginBottom: 18 },
  rolePillCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  rolePillCardActive: {
    backgroundColor: COLORS.brand900,
    borderColor: COLORS.brand900,
  },
  roleCardText: { fontSize: 13, fontWeight: '700', color: COLORS.textMuted },
  roleCardTextActive: { color: COLORS.white, fontWeight: '800' },

  /* Standard Clean Icon-Prefixed Inputs */
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
  inputField: { flex: 1, fontSize: 13.5, color: COLORS.text, padding: 0 },
  eyeBtn: { paddingLeft: 8 },

  helperLinksRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
  },
  helperLeftLink: { fontSize: 12, fontWeight: '700', color: COLORS.textMuted },
  helperRightLink: { fontSize: 12.5, fontWeight: '800', color: COLORS.accent600 },

  /* Normal Full-Width Orange CTA Button */
  ctaBtn: {
    marginTop: 22,
    width: '100%',
    backgroundColor: COLORS.accent500,
    paddingVertical: 14,
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: COLORS.accent500,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 10,
    elevation: 4,
  },
  ctaBtnText: { color: COLORS.white, fontSize: 14.5, fontWeight: '800' },

  /* Register Shell */
  registerShell: { flex: 1, backgroundColor: COLORS.brand950 },
  registerTopStrip: { height: 22, backgroundColor: COLORS.brand950 },
  registerSheet: {
    flex: 1,
    backgroundColor: COLORS.bg,
    borderTopLeftRadius: 36,
    borderTopRightRadius: 0,
  },
  registerSheetContent: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 38 },
  regHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  backIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  regHeaderTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.brand950,
    marginHorizontal: 8,
  },
  langLightPill: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  langLightText: { fontSize: 11.5, fontWeight: '800', color: COLORS.brand900 },

  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.redBg,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 8,
  },
  errorText: { fontSize: 12, fontWeight: '600', color: COLORS.redText, flex: 1 },

  eduSection: {
    marginTop: 16,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.brand100,
    borderRadius: 16,
    padding: 13,
  },
  eduSectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.brand800,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  astroSection: {
    marginTop: 14,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.accent100,
    borderRadius: 16,
    padding: 13,
  },
  astroSectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.accent600,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  astroSectionSub: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  twoColRow: { flexDirection: 'row', gap: 10 },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginTop: 12,
    marginBottom: 6,
  },
  pickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 11,
    paddingVertical: 11,
  },
  pickerText: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  pickerPlaceholder: { color: COLORS.textLight, fontWeight: '500' },
});
