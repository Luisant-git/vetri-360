import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../theme/colors';
import { EVENTS_LIST, JOBS_LIST, PRO_COURSES } from '../../data/mobileData';
import { useLanguage } from '../../i18n/LanguageContext';

import StatusBadge from '../../components/StatusBadge';

const JOB_TYPES = ['All', 'Private', 'Internship', 'Apprenticeship', 'Govt (TNPSC)', 'Paid student job'];

export default function LearnJobsScreen({ initialMode = 'courses' }) {
  const { lang, t } = useLanguage();
  const [mode, setMode] = useState(initialMode);
  const [query, setQuery] = useState('');
  const [jobType, setJobType] = useState('All');
  const [selectedItem, setSelectedItem] = useState(null);
  const [appliedItems, setAppliedItems] = useState({});
  const [jobDocs, setJobDocs] = useState({});
  const [applyJob, setApplyJob] = useState(null);
  const [appForm, setAppForm] = useState({
    resumeName: '',
    resumeNote: '',
    coverLetter: '',
    certificateName: '',
    certificateNote: '',
  });
  const [appError, setAppError] = useState('');

  const openApplyModal = (job) => {
    setAppError('');
    setAppForm({
      resumeName: '',
      resumeNote: '',
      coverLetter: '',
      certificateName: '',
      certificateNote: '',
    });
    setApplyJob(job);
  };

  const pickDocument = async (field, types) => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: types,
        copyToCacheDirectory: false,
      });
      if (!res.canceled && res.assets?.length) {
        setAppForm((prev) => ({ ...prev, [field]: res.assets[0].name }));
        setAppError('');
      }
    } catch {
      // ignore picker cancel/error
    }
  };

  const handleSubmitApplication = () => {
    if (!applyJob) return;
    const resumeVal = appForm.resumeName.trim() || appForm.resumeNote.trim();
    if (!resumeVal) {
      setAppError('Please attach a Resume (PDF / DOC) or paste a Drive link / summary.');
      return;
    }
    const certVal = [appForm.certificateName.trim(), appForm.certificateNote.trim()]
      .filter(Boolean)
      .join(' · ');
    setJobDocs((p) => ({
      ...p,
      [applyJob.title]: {
        resume: [appForm.resumeName.trim(), appForm.resumeNote.trim()].filter(Boolean).join(' · '),
        cover: appForm.coverLetter.trim(),
        certs: certVal,
      },
    }));
    setAppliedItems((p) => ({ ...p, [applyJob.title]: true }));
    setApplyJob(null);
  };

  const renderApplyModal = () => (
    <Modal
      visible={Boolean(applyJob)}
      transparent
      animationType="fade"
      onRequestClose={() => setApplyJob(null)}
    >
      <View style={styles.modalBackdrop}>
        <View style={styles.modalCard}>
          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <View style={styles.modalHeaderRow}>
              <Text style={styles.detailEyebrow}>JOB APPLICATION</Text>
              <Pressable onPress={() => setApplyJob(null)} style={styles.modalCloseBtn}>
                <Ionicons name="close" size={18} color={COLORS.textMuted} />
              </Pressable>
            </View>
            <Text style={styles.modalTitle}>{applyJob?.title}</Text>
            {applyJob?.meta ? <Text style={styles.modalMeta}>{applyJob.meta}</Text> : null}

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Resume (PDF / DOC) *</Text>
              <View style={styles.filePickerRow}>
                <Pressable
                  onPress={() =>
                    pickDocument('resumeName', [
                      'application/pdf',
                      'application/msword',
                      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                    ])
                  }
                  style={styles.fileBtnPrimary}
                >
                  <Text style={styles.fileBtnText}>Choose File</Text>
                </Pressable>
                <Text style={styles.fileNameText} numberOfLines={1}>
                  {appForm.resumeName || 'No file chosen'}
                </Text>
              </View>
              {appForm.resumeName ? (
                <Text style={styles.attachedText}>Attached: {appForm.resumeName}</Text>
              ) : null}
              <TextInput
                value={appForm.resumeNote}
                onChangeText={(v) => {
                  setAppForm((prev) => ({ ...prev, resumeNote: v }));
                  if (appError) setAppError('');
                }}
                placeholder="Or paste resume Drive link / key skills summary"
                placeholderTextColor={COLORS.textLight}
                style={styles.docInput}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Cover letter</Text>
              <TextInput
                value={appForm.coverLetter}
                onChangeText={(v) => setAppForm((prev) => ({ ...prev, coverLetter: v }))}
                placeholder="Write a short note on why you're a good fit for this role..."
                placeholderTextColor={COLORS.textLight}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
                style={[styles.docInput, styles.textArea]}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Certificates (optional)</Text>
              <View style={styles.filePickerRow}>
                <Pressable
                  onPress={() => pickDocument('certificateName', ['application/pdf', 'image/*'])}
                  style={styles.fileBtnSecondary}
                >
                  <Text style={styles.fileBtnText}>Choose File</Text>
                </Pressable>
                <Text style={styles.fileNameText} numberOfLines={1}>
                  {appForm.certificateName || 'No file chosen'}
                </Text>
              </View>
              {appForm.certificateName ? (
                <Text style={styles.attachedText}>Attached: {appForm.certificateName}</Text>
              ) : null}
              <TextInput
                value={appForm.certificateNote}
                onChangeText={(v) => setAppForm((prev) => ({ ...prev, certificateNote: v }))}
                placeholder="e.g. Vetri360 Java Certificate, 4-Week Virtual Internship"
                placeholderTextColor={COLORS.textLight}
                style={styles.docInput}
              />
            </View>

            {appError ? <Text style={styles.errorText}>{appError}</Text> : null}

            <View style={styles.modalActions}>
              <Pressable onPress={() => setApplyJob(null)} style={styles.cancelBtn}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </Pressable>
              <Pressable onPress={handleSubmitApplication} style={styles.submitBtn}>
                <Text style={styles.submitBtnText}>Submit Application</Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  const q = query.trim().toLowerCase();
  const filteredCourses = PRO_COURSES.filter(
    (c) => !q || c.title.toLowerCase().includes(q) || c.details.toLowerCase().includes(q)
  );
  const filteredEvents = EVENTS_LIST.filter(
    (ev) => !q || ev.title.toLowerCase().includes(q) || ev.details.toLowerCase().includes(q)
  );
  const filteredJobs = JOBS_LIST.filter((j) => {
    const matchType = jobType === 'All' || j.type === jobType;
    const matchQ = !q || j.title.toLowerCase().includes(q) || j.meta.toLowerCase().includes(q);
    return matchType && matchQ;
  });

  if (selectedItem) {
    const isJob = selectedItem.kind === 'job';
    const isCourse = selectedItem.kind === 'course';
    const item = selectedItem.data;
    const isDone = Boolean(appliedItems[item.title]);
    const submittedDocs = jobDocs[item.title];

    if (isJob) {
      return (
        <View style={styles.wrap}>
          <Pressable onPress={() => setSelectedItem(null)} style={styles.backDetailBtn}>
            <Ionicons name="arrow-back" size={15} color={COLORS.brand800} />
            <Text style={styles.backDetailText}>
              {lang === 'ta' ? 'வேலைகளுக்குத் திரும்பு' : 'Back to Internships & jobs'}
            </Text>
          </Pressable>

          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.typeBadge}>{item.type}</Text>
              {isDone ? <StatusBadge status="Pending" /> : null}
            </View>
            <Text style={[styles.detailTitle, { marginTop: 8 }]}>{item.title}</Text>
            <Text style={styles.cardMeta}>{item.meta}</Text>
            <Text style={[styles.salary, { marginTop: 6 }]}>{item.salary}</Text>

            {item.eligibility ? (
              <View style={styles.detailSection}>
                <Text style={styles.detailLabel}>ELIGIBILITY</Text>
                <Text style={styles.detailBody}>{item.eligibility}</Text>
              </View>
            ) : null}

            {item.requirements?.length ? (
              <View style={styles.detailSection}>
                <Text style={styles.detailLabel}>REQUIREMENTS</Text>
                {item.requirements.map((req) => (
                  <View key={req} style={styles.reqRow}>
                    <Ionicons name="checkmark-circle" size={14} color={COLORS.emeraldText} />
                    <Text style={styles.detailBody}>{req}</Text>
                  </View>
                ))}
              </View>
            ) : null}

            {item.skills?.length ? (
              <View style={styles.detailSection}>
                <Text style={styles.detailLabel}>SKILLS REQUIRED</Text>
                <View style={styles.skillsWrap}>
                  {item.skills.map((sk) => (
                    <Text key={sk} style={styles.skillChip}>{sk}</Text>
                  ))}
                </View>
              </View>
            ) : null}

            {isDone && submittedDocs ? (
              <View style={styles.submittedDocsBox}>
                <Text style={styles.certTitle}>Your Submitted Application Documents</Text>
                <Text style={styles.docLine}>Resume: {submittedDocs.resume || 'Not provided'}</Text>
                <Text style={styles.docLine}>Cover letter: {submittedDocs.cover || 'Not provided'}</Text>
                <Text style={styles.docLine}>Certificates: {submittedDocs.certs || 'Not provided'}</Text>
              </View>
            ) : (
              <Pressable onPress={() => openApplyModal(item)} style={styles.primaryCta}>
                <Text style={styles.primaryCtaText}>Save & Apply</Text>
              </Pressable>
            )}
          </View>
          {renderApplyModal()}
        </View>
      );
    }

    return (
      <View style={styles.wrap}>
        <Pressable onPress={() => setSelectedItem(null)} style={styles.backDetailBtn}>
          <Ionicons name="arrow-back" size={15} color={COLORS.brand800} />
          <Text style={styles.backDetailText}>
            {isCourse
              ? (lang === 'ta' ? 'படிப்புகளுக்குத் திரும்பு' : 'Back to Pro skill courses')
              : (lang === 'ta' ? 'நிகழ்வுகளுக்குத் திரும்பு' : 'Back to Events & internships')}
          </Text>
        </Pressable>

        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <View style={styles.iconTitleRow}>
              <View style={styles.iconCircle}>
                <Text style={styles.emojiIcon}>{item.icon}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.detailEyebrow}>
                  {isCourse ? 'PRO SKILL COURSE' : 'EVENT / WORKSHOP'}
                </Text>
                <Text style={styles.detailTitle}>{item.title}</Text>
              </View>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.priceBadge}>{isCourse ? item.price : item.fee}</Text>
              {isCourse && item.mrp ? <Text style={styles.mrp}>MRP {item.mrp}</Text> : null}
            </View>
          </View>

          <Text style={styles.detailDesc}>{item.details}</Text>

          {item.eligibility ? (
            <View style={styles.detailSection}>
              <Text style={styles.detailLabel}>ELIGIBILITY</Text>
              <Text style={styles.detailBody}>{item.eligibility}</Text>
            </View>
          ) : null}

          {item.skills?.length ? (
            <View style={styles.detailSection}>
              <Text style={styles.detailLabel}>SKILLS COVERED</Text>
              <View style={styles.skillsWrap}>
                {item.skills.map((sk) => (
                  <Text key={sk} style={styles.skillChip}>{sk}</Text>
                ))}
              </View>
            </View>
          ) : null}

          {item.certificate ? (
            <View style={styles.certBox}>
              <View style={styles.certTitleRow}>
                <Ionicons name="ribbon-outline" size={16} color={COLORS.accent600} />
                <Text style={styles.certTitle}>Outcome & Certificate</Text>
              </View>
              <Text style={styles.certText}>{item.certificate}</Text>
            </View>
          ) : null}

          <Pressable
            onPress={() => setAppliedItems((p) => ({ ...p, [item.title]: true }))}
            style={[styles.primaryCta, isDone && styles.doneBadgeBtn]}
          >
            <Text style={styles.primaryCtaText}>
              {isDone
                ? `${isCourse ? 'Enrolled' : 'Registered'} · Pending ✓`
                : isCourse
                  ? 'Enroll now'
                  : 'Register now'}
            </Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      {/* Header Card (matches LearnView.jsx) */}
      <View style={styles.headerCard}>
        <View style={styles.eyebrowRow}>
          <Ionicons
            name={mode === 'jobs' ? 'briefcase-outline' : 'code-slash-outline'}
            size={14}
            color={COLORS.accent600}
          />
          <Text style={styles.eyebrowText}>
            {mode === 'jobs'
              ? (lang === 'ta' ? 'பயிற்சி & வேலைவாய்ப்பு' : 'INTERNSHIPS & JOBS')
              : (lang === 'ta' ? 'தொழில்முறை படிப்புகள் & நிகழ்வுகள்' : 'PRO COURSES & EVENTS')}
          </Text>
        </View>
        <Text style={styles.headerTitle}>
          {mode === 'jobs'
            ? (lang === 'ta' ? 'பயிற்சி & வேலைவாய்ப்பு' : 'Internships & jobs')
            : (lang === 'ta' ? 'தொழில்முறை படிப்புகள் & நிகழ்வுகள்' : 'Pro courses & events')}
        </Text>
        <Text style={styles.headerSub}>
          {mode === 'jobs'
            ? 'Freshers IT roles, internships, NATS apprenticeships, and TNPSC Govt updates.'
            : (lang === 'ta'
                ? 'சான்றிதழுடன் கூடிய திறன் படிப்புகள், ஹேக்கத்தான், பயிற்சிப் பட்டறைகள் மற்றும் இன்டர்ன்ஷிப்.'
                : 'Skill courses with verifiable certificates, plus hackathons, workshops, and internships.')}
        </Text>

        <View style={styles.tabRow}>
          {[
            { key: 'courses', label: `${t('proCourses')} (${PRO_COURSES.length})` },
            { key: 'events', label: `${t('events')} (${EVENTS_LIST.length})` },
            { key: 'jobs', label: `${t('jobs')} (${JOBS_LIST.length})` },
          ].map((tabItem) => (
            <Pressable
              key={tabItem.key}
              onPress={() => setMode(tabItem.key)}
              style={[styles.tabBtn, mode === tabItem.key && styles.tabActive]}
            >
              <Text style={[styles.tabText, mode === tabItem.key && styles.tabTextActive]}>
                {tabItem.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={18} color={COLORS.textLight} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={`${t('search')}...`}
          placeholderTextColor={COLORS.textLight}
          style={styles.searchInput}
        />
        {query ? (
          <Pressable onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={18} color={COLORS.textLight} />
          </Pressable>
        ) : null}
      </View>

      {mode === 'jobs' ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          {JOB_TYPES.map((jt) => (
            <Pressable
              key={jt}
              onPress={() => setJobType(jt)}
              style={[styles.chip, jobType === jt && styles.chipActive]}
            >
              <Text style={[styles.chipText, jobType === jt && styles.chipTextActive]}>
                {jt === 'All' ? t('all') : jt}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      ) : null}

      {mode === 'courses' &&
        filteredCourses.map((c) => {
          const enrolled = Boolean(appliedItems[c.title]);
          return (
            <View key={c.title} style={styles.card}>
              <View style={styles.rowBetween}>
                <View style={styles.iconTitleRow}>
                  <View style={styles.iconCircle}>
                    <Text style={styles.emojiIcon}>{c.icon}</Text>
                  </View>
                  <Text style={styles.cardTitle}>{c.title}</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.priceBadge}>{c.price}</Text>
                  <Text style={styles.mrp}>MRP {c.mrp}</Text>
                </View>
              </View>
              <Text style={styles.cardMeta}>{c.details}</Text>
              <View style={styles.actionsFooter}>
                <Pressable
                  onPress={() => setSelectedItem({ kind: 'course', data: c })}
                  style={styles.viewBtn}
                >
                  <Ionicons name="eye-outline" size={14} color={COLORS.brand800} />
                  <Text style={styles.viewBtnText}>View details</Text>
                </Pressable>
                <Pressable
                  onPress={() => setAppliedItems((p) => ({ ...p, [c.title]: true }))}
                  style={[styles.enrollSmallBtn, enrolled && styles.doneBadgeBtn]}
                >
                  <Text style={styles.enrollBtnText}>
                    {enrolled ? 'Enrolled · Pending' : 'Enroll now'}
                  </Text>
                </Pressable>
              </View>
            </View>
          );
        })}

      {mode === 'events' &&
        filteredEvents.map((ev) => {
          const reg = Boolean(appliedItems[ev.title]);
          return (
            <View key={ev.title} style={styles.card}>
              <View style={styles.rowBetween}>
                <View style={styles.iconTitleRow}>
                  <View style={styles.iconCircle}>
                    <Text style={styles.emojiIcon}>{ev.icon}</Text>
                  </View>
                  <Text style={styles.cardTitle}>{ev.title}</Text>
                </View>
                <Text style={styles.priceBadge}>{ev.fee}</Text>
              </View>
              <Text style={styles.cardMeta}>{ev.details}</Text>
              <View style={styles.actionsFooter}>
                <Pressable
                  onPress={() => setSelectedItem({ kind: 'event', data: ev })}
                  style={styles.viewBtn}
                >
                  <Ionicons name="eye-outline" size={14} color={COLORS.brand800} />
                  <Text style={styles.viewBtnText}>View details</Text>
                </Pressable>
                <Pressable
                  onPress={() => setAppliedItems((p) => ({ ...p, [ev.title]: true }))}
                  style={[styles.enrollSmallBtn, reg && styles.doneBadgeBtn]}
                >
                  <Text style={styles.enrollBtnText}>
                    {reg ? 'Registered · Pending' : 'Register now'}
                  </Text>
                </Pressable>
              </View>
            </View>
          );
        })}

      {mode === 'jobs' &&
        filteredJobs.map((j) => {
          const applied = Boolean(appliedItems[j.title]);
          return (
            <View key={j.title} style={styles.card}>
              <View style={styles.rowBetween}>
                <Text style={styles.cardTitle}>{j.title}</Text>
                <Text style={styles.typeBadge}>{j.type}</Text>
              </View>
              <Text style={styles.cardMeta}>{j.meta}</Text>
              <Text style={[styles.salary, { marginTop: 6 }]}>{j.salary}</Text>
              <View style={styles.actionsFooter}>
                <Pressable
                  onPress={() => setSelectedItem({ kind: 'job', data: j })}
                  style={styles.viewBtn}
                >
                  <Ionicons name="eye-outline" size={14} color={COLORS.brand800} />
                  <Text style={styles.viewBtnText}>View details</Text>
                </Pressable>
                <Pressable
                  onPress={() =>
                    applied
                      ? setSelectedItem({ kind: 'job', data: j })
                      : openApplyModal(j)
                  }
                  style={[styles.applyJobBtn, applied && styles.doneBadgeBtn]}
                >
                  <Text style={styles.enrollBtnText}>{applied ? 'Saved & Applied ✓' : 'Apply'}</Text>
                </Pressable>
              </View>
            </View>
          );
        })}
      {renderApplyModal()}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10 },
  headerCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...COLORS.cardShadow,
  },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  eyebrowText: { fontSize: 10.5, fontWeight: '800', color: COLORS.accent600, letterSpacing: 0.7 },
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.brand900, marginTop: 4 },
  headerSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 4, marginBottom: 12, lineHeight: 17 },
  tabRow: { flexDirection: 'row', backgroundColor: COLORS.bg, borderRadius: 12, padding: 3 },
  tabBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 10 },
  tabActive: { backgroundColor: COLORS.accent500 },
  tabText: { fontSize: 10.5, fontWeight: '700', color: COLORS.textMuted },
  tabTextActive: { color: COLORS.white },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    ...COLORS.cardShadow,
  },
  searchInput: { flex: 1, fontSize: 13, color: COLORS.text, padding: 0 },
  filterRow: { gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border },
  chipActive: { backgroundColor: COLORS.brand900, borderColor: COLORS.brand900 },
  chipText: { fontSize: 11.5, fontWeight: '700', color: COLORS.textMuted },
  chipTextActive: { color: COLORS.white },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...COLORS.cardShadow,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  iconTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  iconCircle: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiIcon: { fontSize: 20 },
  cardTitle: { fontSize: 14, fontWeight: '800', color: COLORS.brand950, flex: 1 },
  priceBadge: { fontSize: 12, fontWeight: '800', color: COLORS.emeraldText, backgroundColor: COLORS.emeraldBg, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  typeBadge: { fontSize: 11, fontWeight: '700', color: COLORS.brand800, backgroundColor: COLORS.brand50, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  cardMeta: { fontSize: 12, color: COLORS.textMuted, marginTop: 6 },
  mrp: { fontSize: 10.5, color: COLORS.textLight, textDecorationLine: 'line-through', marginTop: 2 },
  actionsFooter: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  viewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 6,
    paddingHorizontal: 2,
  },
  viewBtnText: { fontSize: 12, fontWeight: '700', color: COLORS.brand800 },
  enrollSmallBtn: {
    backgroundColor: COLORS.accent500,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  doneBadgeBtn: { backgroundColor: COLORS.emeraldText },
  enrollBtnText: { fontSize: 12, fontWeight: '800', color: COLORS.white },
  jobFooterRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  applyJobBtn: { backgroundColor: COLORS.accent500, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 7 },
  salary: { fontSize: 12, fontWeight: '700', color: COLORS.emeraldText },
  backDetailBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.brand100,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  backDetailText: { fontSize: 12, fontWeight: '700', color: COLORS.brand800 },
  detailEyebrow: { fontSize: 10, fontWeight: '800', color: COLORS.accent600, letterSpacing: 0.7 },
  detailTitle: { fontSize: 17, fontWeight: '800', color: COLORS.brand950, marginTop: 2 },
  detailDesc: { fontSize: 13, color: COLORS.textMuted, marginTop: 10, lineHeight: 19 },
  detailSection: { marginTop: 12, gap: 6 },
  detailLabel: { fontSize: 11, fontWeight: '800', color: COLORS.brand800, letterSpacing: 0.6 },
  detailBody: { fontSize: 12.5, color: COLORS.text, lineHeight: 18 },
  skillsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  skillChip: { fontSize: 11, fontWeight: '700', color: COLORS.brand900, backgroundColor: COLORS.brand50, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999, overflow: 'hidden' },
  certBox: {
    marginTop: 12,
    backgroundColor: COLORS.brand50,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.brand100,
    gap: 4,
  },
  certTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  certTitle: { fontSize: 12.5, fontWeight: '800', color: COLORS.brand950 },
  certText: { fontSize: 12, color: COLORS.textMuted, lineHeight: 17 },
  primaryCta: { marginTop: 16, backgroundColor: COLORS.accent500, borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  primaryCtaText: { color: COLORS.white, fontSize: 13, fontWeight: '800' },
  reqRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  docInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 12.5,
    color: COLORS.text,
    backgroundColor: COLORS.bg,
  },
  submittedDocsBox: {
    marginTop: 14,
    backgroundColor: COLORS.emeraldBg,
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  docLine: { fontSize: 12, fontWeight: '600', color: COLORS.emeraldText },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 18,
    maxHeight: '88%',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalCloseBtn: {
    padding: 4,
    borderRadius: 8,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.brand900,
    marginTop: 2,
  },
  modalMeta: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  fieldGroup: {
    marginTop: 12,
    gap: 6,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
  },
  filePickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 8,
  },
  fileBtnPrimary: {
    backgroundColor: COLORS.brand900,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  fileBtnSecondary: {
    backgroundColor: '#334155',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  fileBtnText: {
    color: COLORS.white,
    fontSize: 11.5,
    fontWeight: '700',
  },
  fileNameText: {
    flex: 1,
    fontSize: 12,
    color: COLORS.textMuted,
  },
  attachedText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.emeraldText,
  },
  textArea: {
    minHeight: 74,
    paddingTop: 9,
  },
  errorText: {
    marginTop: 10,
    fontSize: 11.5,
    fontWeight: '600',
    color: '#dc2626',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 16,
  },
  cancelBtn: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  cancelBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
  },
  submitBtn: {
    backgroundColor: COLORS.accent500,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  submitBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.white,
  },
});
