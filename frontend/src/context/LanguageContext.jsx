import { createContext, useContext, useEffect, useState } from 'react';

const TA_DICT = {
  // StatsBar
  'Careers mapped': 'தொழில் வழிகள்',
  'TNEA & medical cut-off rows': 'TNEA & மருத்துவ கட்-ஆஃப் தரவுகள்',
  'College fee structures': 'கல்லூரி கட்டண விவரங்கள்',
  'Scholarships 2026–27': 'கல்வி உதவித்தொகைகள் 2026–27',
  'Entrance exams 2027': 'நுழைவுத் தேர்வுகள் 2027',

  // Section Headers
  'Student Services': 'மாணவர் சேவைகள்',
  'Everything a student needs to decide, in one place': 'ஒரு மாணவர் முடிவெடுக்க தேவையான அனைத்தும் ஒரே இடத்தில்',
  'From your first career question to your college admission letter, every step is guided and tracked.': 'உங்கள் முதல் தொழில் கேள்வியிலிருந்து கல்லூரி சேர்க்கை கடிதம் வரை ஒவ்வொரு படியும் வழிகாட்டப்படுகிறது.',
  'Vetri360 AI': 'Vetri360 AI',
  'Meet your AI career counsellor': 'உங்கள் AI தொழில் ஆலோசகரை சந்திக்கவும்',
  'Available day and night, trained on our verified cut-off, fee, scholarship and career data.': 'இரவும் பகலும் கிடைக்கும்; எங்கள் சரிபார்க்கப்பட்ட கட்-ஆஃப், கட்டணம் மற்றும் உதவித்தொகை தரவுகளில் பயிற்சி பெற்றது.',
  'Student Journey': 'மாணவர் பயணம்',
  "A roadmap for every stage of a student's life": 'மாணவர் வாழ்க்கையின் ஒவ்வொரு நிலைக்குமான வழிகாட்டி',
  'Pick your current stage and get a tailored checklist of exams, courses, scholarships, and skills.': 'உங்கள் தற்போதைய நிலையைத் தேர்ந்தெடுத்து தேர்வுகள், படிப்புகள் மற்றும் உதவித்தொகை பட்டியலைப் பெறுங்கள்.',
  'How It Works': 'செயல்முறை',
  'From first enquiry to admission': 'முதல் விசாரணையிலிருந்து கல்லூரி சேர்க்கை வரை',
  'Five clear steps to turn confusion into a confident admission plan.': 'குழப்பத்தை தெளிவான சேர்க்கை திட்டமாக மாற்றும் 5 எளிய படிகள்.',
  'Free First Session': 'இலவச முதல் ஆலோசனை',
  'Tell us about the student': 'மாணவரைப் பற்றி கூறுங்கள்',
  'We will call you to confirm a convenient time. Your first 1-on-1 counselling session is completely free.': 'வசதியான நேரத்தை உறுதி செய்ய நாங்கள் அழைப்போம். உங்கள் முதல் நேரடி ஆலோசனை முற்றிலும் இலவசம்.',
  'FAQ': 'அடிக்கடி கேட்கப்படும் கேள்விகள்',
  'Questions students & families ask': 'மாணவர்கள் மற்றும் குடும்பத்தினர் கேட்கும் கேள்விகள்',

  // Services
  'Career assessment': 'தொழில் மதிப்பீடு',
  'RIASEC interests, aptitude, personality and skills mapped to 8 career clusters with a readiness score.': 'ஆர்வம், திறன் மற்றும் ஆளுமை அடிப்படையில் 8 தொழில் பிரிவுகளுக்கான தயார்நிலை மதிப்பீடு.',
  'Stream & subject guidance': 'பிரிவு மற்றும் பாட வழிகாட்டுதல்',
  'Class 10 stream recommendation with marks thresholds and optimal subject combinations.': '10-ஆம் வகுப்பு மதிப்பெண்களுக்கு ஏற்ப சிறந்த பாடப்பிரிவு பரிந்துரை.',
  'College & exam guidance': 'கல்லூரி & தேர்வு வழிகாட்டுதல்',
  'Compare colleges, track entrance exam dates, mock scores and application deadlines.': 'கல்லூரிகளை ஒப்பிட்டு, நுழைவுத் தேர்வு தேதிகள் மற்றும் விண்ணப்ப காலக்கெடுவைப் பின்பற்றவும்.',
  'Scholarships & education loans': 'உதவித்தொகை & கல்விக் கடன்',
  'Eligibility finder, EMI planner and loan checks with margin and collateral clarity.': 'தகுதி சரிபார்ப்பு, EMI திட்டமிடல் மற்றும் தெளிவான கடன் வழிகாட்டுதல்.',
  'Study abroad': 'வெளிநாட்டுக் கல்வி',
  'Country comparison, test requirements, SOP guidance and complete visa checklists.': 'நாடுகள் ஒப்பீடு, தேர்வு தேவைகள், SOP மற்றும் விசா வழிகாட்டுதல்.',
  'Skills & placement': 'திறன் & வேலைவாய்ப்பு',
  'Resume and cover letter builder, interview prep and group-discussion practice.': 'ரெஸ்யூம் உருவாக்கம், நேர்முகத் தேர்வு மற்றும் குழு விவாத பயிற்சி.',
  'Career mentorship': 'தொழில் வழிகாட்டுதல்',
  'A free mentor session after every annual exam for 10th, 11th, 12th, Diploma, UG and PG students.': '10, 11, 12, டிப்ளமோ, UG & PG மாணவர்களுக்கு ஆண்டுத் தேர்வுக்குப் பின் இலவச வழிகாட்டுதல்.',
  'Pro skill courses': 'தொழில்முறை திறன் படிப்புகள்',
  'Java, Python, AI agents, cyber security, full stack, medical coding and more with certificates.': 'Java, Python, AI, சைபர் பாதுகாப்பு, ஃபுல் ஸ்டாக் மற்றும் சான்றிதழ் படிப்புகள்.',
  'Refer & earn': 'பரிந்துரைத்து சம்பாதிக்கவும்',
  'Wallet credits and rewards for every friend you bring. Admitted students can become mentor-guides.': 'நீங்கள் அழைக்கும் ஒவ்வொரு நண்பருக்கும் வாலட் வெகுமதிகள் மற்றும் வழிகாட்டி வாய்ப்பு.',
  'Student Entrepreneur Hub': 'மாணவர் தொழில்முனைவோர் மையம்',
  'Students showcase and sell products and services: gadgets, books, projects, trips and more.': 'மாணவர்கள் தங்கள் பொருட்கள், புத்தகங்கள் மற்றும் திட்டங்களை காட்சிப்படுத்தி விற்கும் தளம்.',
  'Fees, loans & insurance': 'கட்டணம், கடன் & காப்பீடு',
  'Pay tuition through Vetri360 for 1%–15% savings, plus free loan and insurance guidance.': 'Vetri360 மூலம் கட்டணம் செலுத்தி 1%–15% சேமிப்பு மற்றும் இலவச கடன் வழிகாட்டுதல்.',
  'Cut-off predictor': 'கட்-ஆஃப் கணிப்பான்',
  'TNEA and TN medical cut-offs from 2023 to 2026, searchable by college, branch and community.': '2023–2026 TNEA மற்றும் மருத்துவ கட்-ஆஃப் விவரங்களை கல்லூரி மற்றும் பிரிவு வாரியாகத் தேடுங்கள்.',

  // AI Counsellor
  'Yazhini AI Counsellor': 'யாழினி AI ஆலோசகர்',
  '24/7 Tamil & English Guidance': '24/7 தமிழ் & ஆங்கில வழிகாட்டுதல்',
  'Voice & text ready': 'குரல் & உரை தயார்',
  'Speak in தமிழ்': 'தமிழில் பேசுங்கள்',
  'Try Vetri360 AI Free': 'Vetri360 AI-ஐ இலவசமாக முயற்சிக்கவும்',
  'Ask Vetri360 AI': 'Vetri360 AI-யிடம் கேளுங்கள்',
  'Type any question about cut-offs, fees, scholarships or careers and get an instant, data-backed answer.': 'கட்-ஆஃப், கட்டணம், உதவித்தொகை அல்லது தொழில் குறித்து எந்தக் கேள்வியும் கேட்டு உடனடி பதில் பெறுங்கள்.',
  'Talk in Tamil or English': 'தமிழ் அல்லது ஆங்கிலத்தில் பேசுங்கள்',
  'Speak your question naturally. Yazhini, our AI voice counsellor, answers in a warm Tamil or English voice.': 'உங்கள் கேள்வியை இயல்பாகப் பேசுங்கள். யாழினி தமிழ் அல்லது ஆங்கிலத்தில் பதிலளிப்பார்.',
  'Rank & chance predictor': 'தரவரிசை & வாய்ப்பு கணிப்பான்',
  'Enter your cut-off and community to see Safe, Target and Dream colleges personalized for you.': 'உங்கள் கட்-ஆஃப் மற்றும் சமூகப் பிரிவை உள்ளிட்டு Safe, Target & Dream கல்லூரிகளைப் பாருங்கள்.',
  'Course audio stories': 'படிப்பு ஒலி கதைகள்',
  'Listen to the growth, salary outlook and future of every major course as a short, engaging podcast.': 'ஒவ்வொரு முக்கிய படிப்பின் வளர்ச்சி மற்றும் சம்பள வாய்ப்பை குறுகிய ஆடியோவாகக் கேளுங்கள்.',

  // Journey
  'Class 10': '10-ஆம் வகுப்பு',
  'Choose the right stream with marks-based guidance and aptitude clarity.': 'மதிப்பெண் மற்றும் திறன் அடிப்படையில் சரியான பாடப்பிரிவைத் தேர்ந்தெடுக்கவும்.',
  'Class 11': '11-ஆம் வகுப்பு',
  'Build subject strength and explore high-growth career paths early.': 'பாட அறிவை வலுப்படுத்தி வளரும் தொழில் வாய்ப்புகளை முன்கூட்டியே அறியுங்கள்.',
  'Class 12': '12-ஆம் வகுப்பு',
  'Shortlist colleges, track entrance exams and match scholarships.': 'கல்லூரிகளைத் தேர்ந்தெடுத்து நுழைவுத் தேர்வு மற்றும் உதவித்தொகைகளைப் பொருத்துங்கள்.',
  'Undergraduate': 'இளங்கலை (UG)',
  'Build in-demand skills, land internships and prepare for placements.': 'தேவையான திறன்களை வளர்த்து பயிற்சி மற்றும் வேலைவாய்ப்புக்கு தயாராகுங்கள்.',
  'Postgraduate': 'முதுகலை (PG)',
  'Plan higher studies, research fellowships and study abroad applications.': 'உயர்கல்வி, ஆராய்ச்சி மற்றும் வெளிநாட்டுக் கல்விக்கு திட்டமிடுங்கள்.',
  'Early Career': 'தொடக்கத் தொழில்',
  'Craft your resume, ace mock interviews and land your first job.': 'சிறந்த ரெஸ்யூம் உருவாக்கி நேர்முகத் தேர்வில் வெற்றி பெற்று முதல் வேலையைப் பெறுங்கள்.',
  'Open roadmap': 'வழிகாட்டியைத் திற',

  // How It Works
  'Create Student Profile': 'மாணவர் சுயவிவரம் உருவாக்கவும்',
  'Sign up in a minute with your class level, 12th group and interests.': 'உங்கள் வகுப்பு, 12-ஆம் வகுப்பு பிரிவு மற்றும் ஆர்வங்களுடன் ஒரு நிமிடத்தில் இணையுங்கள்.',
  'AI & Career Assessment': 'AI & தொழில் மதிப்பீடு',
  'Discover your top career clusters, strengths and readiness score.': 'உங்கள் சிறந்த தொழில் பிரிவுகள் மற்றும் திறன் மதிப்பெண்ணை அறியுங்கள்.',
  'Shortlist & Cut-off Check': 'கல்லூரி & கட்-ஆஃப் சரிபார்ப்பு',
  'Compare Safe, Target and Dream colleges using real 2023–2026 cut-off data.': '2023–2026 உண்மையான கட்-ஆஃப் தரவுகளுடன் கல்லூரிகளை ஒப்பிடுங்கள்.',
  'Scholarships & Loans': 'உதவித்தொகை & கடன்கள்',
  'Match eligible scholarships and plan fees with zero hidden surprises.': 'தகுதியான உதவித்தொகைகளைப் பொருத்தி கட்டணத்தைத் திட்டமிடுங்கள்.',
  'Guided Admission': 'வழிகாட்டப்பட்ட சேர்க்கை',
  'Book 1-on-1 counsellor support and track every step to your admission letter.': 'நேரடி ஆலோசகர் உதவியுடன் சேர்க்கை கடிதம் வரை ஒவ்வொரு படியையும் தொடருங்கள்.',

  // FAQ
  'Is Vetri360 free for students?': 'மாணவர்களுக்கு Vetri360 இலவசமா?',
  'Yes! Creating your student account, exploring cut-offs, using the scholarship finder and booking your first counselling session are completely free.': 'ஆம்! மாணவர் கணக்கு தொடங்குவது, கட்-ஆஃப் பார்ப்பது, உதவித்தொகை தேடுவது மற்றும் முதல் ஆலோசனை முற்றிலும் இலவசம்.',
  'Does Vetri360 support both Tamil and English?': 'Vetri360 தமிழ் மற்றும் ஆங்கிலம் இரண்டையும் ஆதரிக்கிறதா?',
  'Yes. Both the portal interface and Yazhini, our AI voice & text counsellor, support Tamil and English so students and parents can use it comfortably.': 'ஆம். இணையதளமும் யாழினி AI ஆலோசகரும் தமிழ் மற்றும் ஆங்கிலம் இரண்டிலும் செயல்படுகின்றன.',
  'How accurate is the TNEA & Medical cut-off predictor?': 'TNEA & மருத்துவ கட்-ஆஃப் கணிப்பான் எவ்வளவு துல்லியமானது?',
  'Our predictor is built on 7,000+ historical TNEA and Tamil Nadu medical cut-off rows from 2023 to 2026, broken down by college, branch and community.': '2023 முதல் 2026 வரையிலான 7,000+ TNEA மற்றும் தமிழ்நாடு மருத்துவ கட்-ஆஃப் தரவுகளின் அடிப்படையில் உருவாக்கப்பட்டது.',
  'Can I book a live session with a human counsellor?': 'நேரடி ஆலோசகருடன் அமர்வு பதிவு செய்யலாமா?',
  'Absolutely. After every annual exam or anytime you need guidance, you can request a free 1-on-1 session using the enquiry form above or inside your student dashboard.': 'நிச்சயமாக. மேலே உள்ள படிவம் அல்லது உங்கள் மாணவர் டாஷ்போர்டு மூலம் இலவச 1-on-1 ஆலோசனை பதிவு செய்யலாம்.',

  // Auth / Register / Login
  'Your success, 360°': 'உங்கள் வெற்றி, 360°',
  'One login for students, counsellors and partner mentors.': 'மாணவர்கள், ஆலோசகர்கள் மற்றும் வழிகாட்டிகளுக்கான ஒரே உள்நுழைவு.',
  'Real cut-off data': 'உண்மையான கட்-ஆஃப் தரவு',
  'TNEA & TN medical 2023–2026, by college, branch and community.': 'கல்லூரி, பிரிவு மற்றும் சமூகம் வாரியாக 2023–2026 TNEA & மருத்துவ கட்-ஆஃப்.',
  'AI counsellor in Tamil': 'தமிழில் AI ஆலோசகர்',
  'Ask by text or voice. Yazhini answers in Tamil and English.': 'உரை அல்லது குரல் மூலம் கேளுங்கள். யாழினி தமிழ் & ஆங்கிலத்தில் பதிலளிப்பார்.',
  'Fees & scholarships': 'கட்டணம் & உதவித்தொகைகள்',
  '234 college fee structures and 67 scholarships, filtered for you.': 'உங்களுக்காக வடிகட்டப்பட்ட 234 கல்லூரி கட்டணங்கள் மற்றும் 67 உதவித்தொகைகள்.',
  'Back to Home Page': 'முகப்பு பக்கத்திற்குத் திரும்பு',
  'Create student account': 'மாணவர் கணக்கு உருவாக்கவும்',
  'Welcome back': 'மீண்டும் வரவேற்கிறோம்',
  'Register in a minute. Your 12th group helps us show the right courses.': 'ஒரு நிமிடத்தில் பதிவு செய்யுங்கள். உங்கள் 12-ஆம் வகுப்பு பிரிவு சரியான படிப்புகளைக் காட்ட உதவும்.',
  'Log in to continue to your dashboard.': 'உங்கள் டாஷ்போர்டுக்குச் செல்ல உள்நுழையவும்.',
  'Create account': 'கணக்கு உருவாக்கு',
  'Log in': 'உள்நுழை',
  'Already have an account? ': 'ஏற்கனவே கணக்கு உள்ளதா? ',
  'New student? ': 'புதிய மாணவரா? ',
  'Create an account': 'கணக்கு தொடங்கு',
  'Need help?': 'உதவி தேவையா?',
  'Account Created!': 'கணக்கு உருவாக்கப்பட்டது!',
  'Open Student Dashboard': 'மாணவர் டாஷ்போர்டைத் திற',

  // Dashboard
  'Dashboard': 'டாஷ்போர்டு',
  'For you (my group)': 'உங்களுக்கானவை (என் பிரிவு)',
  'Astrological guidance': 'ஜோதிட வழிகாட்டுதல்',
  'My admission journey': 'என் சேர்க்கை பயணம்',
  'Career guides': 'தொழில் வழிகாட்டிகள்',
  'Book a session': 'ஆலோசனை பதிவு',
  'Change group': 'பிரிவை மாற்று',
  'Cancel': 'ரத்து செய்',
  'Career readiness': 'தொழில் தயார்நிலை',
  'Careers to explore': 'பார்க்கக்கூடிய தொழில்கள்',
  'Scholarships listed': 'பட்டியலிடப்பட்ட உதவித்தொகைகள்',
  'Applications': 'விண்ணப்பங்கள்',
  'Documents ready': 'தயாரான ஆவணங்கள்',
  'Points': 'புள்ளிகள்',
  'Admission finder': 'சேர்க்கை தேடுபொறி',
  'Astrological career guidance': 'ஜோதிட தொழில் வழிகாட்டுதல்',
  'Internships & jobs': 'பயிற்சி & வேலைவாய்ப்புகள்',
  'Parent corner': 'பெற்றோர் பகுதி',
  'Practice & campus life': 'பயிற்சி & வளாக வாழ்க்கை',
  'Scholarships & exams': 'உதவித்தொகை & தேர்வுகள்',
  'Pro courses & events': 'திறன் படிப்புகள் & நிகழ்வுகள்',
  'Shortlisted': 'தேர்வு செய்யப்பட்டவை',
  'One chat for everything: cut-offs, fees, scholarships, exams, careers (Tamil / English).': 'கட்-ஆஃப், கட்டணம், உதவித்தொகை, தேர்வுகள் & தொழில்கள் அனைத்திற்கும் ஒரே AI உரையாடல் (தமிழ் / ஆங்கிலம்).',
  'Real TNEA & medical cut-offs 2023–26, predictor, tracker, documents, alerts.': '2023–26 TNEA & மருத்துவ கட்-ஆஃப், கல்லூரி கணிப்பான், விண்ணப்ப நிலை, ஆவணங்கள் & எச்சரிக்கைகள்.',
  'Connect with mentors and explore guided career pathways.': 'வழிகாட்டிகளுடன் இணைந்து சரியான தொழில் பாதைகளை அறியுங்கள்.',
  'Course match, cut-off, scholarships, exams, colleges.': 'படிப்பு பொருத்தம், கட்-ஆஃப், உதவித்தொகை, தேர்வுகள் & கல்லூரிகள்.',
  'Scholarship eligibility, entrance exam dates and portals.': 'உதவித்தொகை தகுதி, நுழைவுத் தேர்வு தேதிகள் மற்றும் இணையதளங்கள்.',
  'Birth-chart based educational and career stream alignment.': 'ஜாதக அடிப்படையில் கல்வி மற்றும் தொழில் பிரிவு வழிகாட்டுதல்.',
  'Group-based mock tests, student reviews & seniors, and hostel finder.': 'பிரிவு வாரியான மாதிரித் தேர்வுகள், மாணவர் மதிப்புரைகள் & விடுதி தேடல்.',
  'Job updates and job support.': 'வேலைவாய்ப்பு தகவல்கள் மற்றும் வேலை உதவி.',
  'Schedule a 1-on-1 counselling slot with a Vetri360 counsellor.': 'Vetri360 ஆலோசகருடன் நேரடி 1-on-1 ஆலோசனை நேரத்தை முன்பதிவு செய்யுங்கள்.',

  // Admin & Team Portal
  'Overview': 'மேலோட்டம்',
  'Team & mentors': 'குழு & வழிகாட்டிகள்',
  'Mentors': 'வழிகாட்டிகள்',
  'Students by group': 'பிரிவு வாரியான மாணவர்கள்',
  'Bookings & activity': 'முன்பதிவு & செயல்பாடு',
  'Admin Portal': 'நிர்வாக தளம்',
  'Team Portal': 'குழு தளம்',
  'Admin Controls': 'நிர்வாக கட்டுப்பாடுகள்',
  'Team Workspace': 'குழு பணியிடம்',
  'Sign out': 'வெளியேறு',
  'Registered students': 'பதிவு செய்த மாணவர்கள்',
  'Mentor leads': 'வழிகாட்டி பரிந்துரைகள்',
  'Admissions': 'சேர்க்கைகள்',
  'Session bookings': 'ஆலோசனை முன்பதிவுகள்',
  'Students by 12th group': '12-ஆம் வகுப்பு பிரிவு வாரியான மாணவர்கள்',
  'College reviews moderation': 'கல்லூரி மதிப்புரை சரிபார்ப்பு',
  'Courses, events & jobs': 'படிப்புகள், நிகழ்வுகள் & வேலைகள்',
  'Mentor leads & admissions': 'வழிகாட்டி பரிந்துரைகள் & சேர்க்கைகள்',
  'Recent session bookings': 'சமீபத்திய ஆலோசனை முன்பதிவுகள்',

  // Footer & Enquiry
  'Student Portal': 'மாணவர் தளம்',
  'Vetri360 AI Counsellor': 'Vetri360 AI ஆலோசகர்',
  'Create Student Account': 'மாணவர் கணக்கு தொடங்கு',
  'Student Login': 'மாணவர் உள்நுழைவு',
  'Contact': 'தொடர்பு',
  'Office': 'அலுவலகம்',
  'Send enquiry': 'விசாரணை அனுப்பு',
};

const LanguageContext = createContext({
  lang: 'en',
  toggleLang: () => {},
  tr: (en) => en,
  t: (text) => text,
});

function getInitialLang() {
  try {
    const saved = localStorage.getItem('vetri360_lang');
    return saved === 'ta' ? 'ta' : 'en';
  } catch {
    return 'en';
  }
}

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => getInitialLang());

  useEffect(() => {
    document.documentElement.lang = lang === 'ta' ? 'ta' : 'en';
    try {
      localStorage.setItem('vetri360_lang', lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  const toggleLang = () => setLang((prev) => (prev === 'en' ? 'ta' : 'en'));
  const tr = (en, ta) => (lang === 'ta' && ta ? ta : en);
  const t = (text) => (lang === 'ta' ? TA_DICT[text] || text : text);

  return (
    <LanguageContext.Provider value={{ lang, toggleLang, tr, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  return useContext(LanguageContext);
}
