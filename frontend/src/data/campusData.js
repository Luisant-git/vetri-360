export const MOCK_SETS = [
  {
    title: 'Computer Science',
    groups: ['cs'],
    questions: [
      {
        q: 'Which data structure follows LIFO (Last In, First Out)?',
        options: ['Queue', 'Stack', 'Linked List', 'Array'],
        answer: 1,
      },
      {
        q: 'In Python, what is the output of len("Vetri360")?',
        options: ['7', '8', '9', 'Error'],
        answer: 1,
      },
      {
        q: 'Which logic gate outputs 1 only when BOTH inputs are 1?',
        options: ['OR', 'XOR', 'AND', 'NAND'],
        answer: 2,
      },
      {
        q: 'What is the binary equivalent of decimal 10?',
        options: ['1001', '1010', '1100', '1011'],
        answer: 1,
      },
      {
        q: 'Which SQL command is used to retrieve data from a table?',
        options: ['INSERT', 'UPDATE', 'SELECT', 'DELETE'],
        answer: 2,
      },
    ],
  },
  {
    title: 'Biology (NEET)',
    groups: ['bm', 'ps'],
    questions: [
      {
        q: 'Which organelle is called the powerhouse of the cell?',
        options: ['Ribosome', 'Mitochondria', 'Golgi body', 'Nucleus'],
        answer: 1,
      },
      {
        q: 'The functional unit of the kidney is the…',
        options: ['Neuron', 'Alveolus', 'Nephron', 'Villus'],
        answer: 2,
      },
      {
        q: 'Which blood group is the universal donor?',
        options: ['AB positive', 'A negative', 'O negative', 'B positive'],
        answer: 2,
      },
      {
        q: 'Photosynthesis takes place in the…',
        options: ['Chloroplast', 'Mitochondria', 'Vacuole', 'Lysosome'],
        answer: 0,
      },
      {
        q: 'How many chromosomes are in a human body (somatic) cell?',
        options: ['23', '44', '46', '48'],
        answer: 2,
      },
    ],
  },
  {
    title: 'Physics',
    groups: ['bm', 'cs', 'ps'],
    questions: [
      {
        q: 'SI unit of force?',
        options: ['Joule', 'Newton', 'Watt', 'Pascal'],
        answer: 1,
      },
      {
        q: 'Speed of light in vacuum is about…',
        options: ['3 × 10⁶ m/s', '3 × 10⁸ m/s', '3 × 10¹⁰ m/s', '3 × 10⁵ m/s'],
        answer: 1,
      },
      {
        q: 'Ohm’s law is…',
        options: ['V = IR', 'P = VI', 'F = ma', 'E = mc²'],
        answer: 0,
      },
      {
        q: 'Acceleration due to gravity on Earth is about…',
        options: ['8.9 m/s²', '9.8 m/s²', '10.8 m/s²', '6.8 m/s²'],
        answer: 1,
      },
      {
        q: 'SI unit of power?',
        options: ['Watt', 'Volt', 'Ampere', 'Ohm'],
        answer: 0,
      },
    ],
  },
  {
    title: 'Maths (TNEA / JEE)',
    groups: ['bm', 'cs'],
    questions: [
      {
        q: 'd/dx (x²) = ?',
        options: ['x', '2x', 'x²/2', '2'],
        answer: 1,
      },
      {
        q: 'If log₁₀ x = 2, then x = ?',
        options: ['20', '100', '1000', '10'],
        answer: 1,
      },
      {
        q: 'sin²θ + cos²θ = ?',
        options: ['0', '2', '1', 'tan θ'],
        answer: 2,
      },
      {
        q: 'Sum of the first 10 natural numbers?',
        options: ['45', '50', '55', '100'],
        answer: 2,
      },
      {
        q: '∫ (1/x) dx = ?',
        options: ['x² + C', 'ln|x| + C', '1/x² + C', 'eˣ + C'],
        answer: 1,
      },
    ],
  },
  {
    title: 'Commerce & Accountancy',
    groups: ['com', 'comnm'],
    questions: [
      {
        q: 'In double-entry bookkeeping, every transaction affects at least…',
        options: ['One account', 'Two accounts', 'Three accounts', 'No account'],
        answer: 1,
      },
      {
        q: 'Assets = Liabilities + ?',
        options: ['Revenue', 'Capital', 'Expenses', 'Drawings'],
        answer: 1,
      },
      {
        q: 'Which financial statement shows profit or loss for a period?',
        options: ['Balance Sheet', 'Trial Balance', 'Income Statement', 'Cash Book'],
        answer: 2,
      },
      {
        q: 'GST stands for…',
        options: [
          'General Sales Tax',
          'Goods and Services Tax',
          'Government Service Tariff',
          'Gross Supply Tax',
        ],
        answer: 1,
      },
      {
        q: 'Which body regulates the stock market in India?',
        options: ['RBI', 'SEBI', 'IRDAI', 'NABARD'],
        answer: 1,
      },
    ],
  },
  {
    title: 'Business Maths',
    groups: ['com'],
    questions: [
      {
        q: 'Simple interest on ₹5,000 at 10% p.a. for 2 years is…',
        options: ['₹500', '₹1,000', '₹1,050', '₹1,500'],
        answer: 1,
      },
      {
        q: 'If cost price is ₹400 and selling price is ₹480, profit % is…',
        options: ['15%', '20%', '25%', '16%'],
        answer: 1,
      },
      {
        q: 'Mean of 10, 20, 30, 40 is…',
        options: ['20', '25', '30', '35'],
        answer: 1,
      },
      {
        q: 'A matrix with equal number of rows and columns is called a…',
        options: ['Row matrix', 'Zero matrix', 'Square matrix', 'Unit matrix'],
        answer: 2,
      },
      {
        q: 'If a : b = 2 : 3 and b = 15, then a = ?',
        options: ['8', '10', '12', '14'],
        answer: 1,
      },
    ],
  },
  {
    title: 'Humanities & GK',
    groups: ['arts'],
    questions: [
      {
        q: 'Which article of the Indian Constitution guarantees Right to Equality?',
        options: ['Article 14', 'Article 19', 'Article 21', 'Article 32'],
        answer: 0,
      },
      {
        q: 'Who wrote the Tamil classic Thirukkural?',
        options: ['Kambar', 'Ilango Adigal', 'Thiruvalluvar', 'Avvaiyar'],
        answer: 2,
      },
      {
        q: 'The Sangam age is associated with which region of India?',
        options: ['North India', 'East India', 'South India', 'West India'],
        answer: 2,
      },
      {
        q: 'Which body is the upper house of the Indian Parliament?',
        options: ['Lok Sabha', 'Rajya Sabha', 'Vidhan Sabha', 'Gram Sabha'],
        answer: 1,
      },
      {
        q: 'Psychology is primarily the scientific study of…',
        options: [
          'Rocks and minerals',
          'Human mind and behaviour',
          'Ancient coins',
          'Economic tariffs',
        ],
        answer: 1,
      },
    ],
  },
  {
    title: 'Vocational & Trade Skills',
    groups: ['voc'],
    questions: [
      {
        q: 'Which PPE item protects eyes during welding or grinding?',
        options: ['Safety goggles', 'Ear plugs', 'Apron', 'Safety shoes'],
        answer: 0,
      },
      {
        q: 'In electrical wiring, the green/yellow wire is normally used for…',
        options: ['Phase / Live', 'Neutral', 'Earthing', 'Fuse'],
        answer: 2,
      },
      {
        q: 'Which tool is used to measure small external/internal lengths accurately?',
        options: ['Hammer', 'Vernier caliper', 'Chisel', 'Spanner'],
        answer: 1,
      },
      {
        q: '5S workplace methodology starts with…',
        options: ['Sort', 'Sell', 'Save', 'Sign'],
        answer: 0,
      },
      {
        q: 'Which instrument measures electric current in a circuit?',
        options: ['Voltmeter', 'Ammeter', 'Barometer', 'Thermometer'],
        answer: 1,
      },
    ],
  },
  {
    title: '10th Foundation',
    groups: ['ten'],
    questions: [
      {
        q: 'Sum of angles in a triangle is…',
        options: ['90°', '180°', '270°', '360°'],
        answer: 1,
      },
      {
        q: 'Chemical symbol for Sodium is…',
        options: ['So', 'Sd', 'Na', 'K'],
        answer: 2,
      },
      {
        q: 'If 3x + 6 = 21, then x = ?',
        options: ['3', '4', '5', '6'],
        answer: 2,
      },
      {
        q: 'Which gas do plants absorb during photosynthesis?',
        options: ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Hydrogen'],
        answer: 2,
      },
      {
        q: 'HCF of 12 and 18 is…',
        options: ['2', '3', '6', '12'],
        answer: 2,
      },
    ],
  },
  {
    title: 'Aptitude',
    groups: ['bm', 'cs', 'ps', 'com', 'comnm', 'arts', 'voc', 'ten'],
    questions: [
      {
        q: '20% of 150 = ?',
        options: ['20', '25', '30', '35'],
        answer: 2,
      },
      {
        q: 'Next number: 2, 6, 12, 20, ?',
        options: ['28', '30', '32', '36'],
        answer: 1,
      },
      {
        q: 'A bus goes at 60 km/h for 3 hours. Distance?',
        options: ['120 km', '150 km', '180 km', '200 km'],
        answer: 2,
      },
      {
        q: '5 pens cost ₹40. What do 8 pens cost?',
        options: ['₹56', '₹64', '₹72', '₹80'],
        answer: 1,
      },
      {
        q: 'Odd one out:',
        options: ['Apple', 'Mango', 'Carrot', 'Banana'],
        answer: 2,
      },
    ],
  },
];

export const SENIORS_DATA = [
  {
    name: 'Divya S',
    college: 'Dhanalakshmi Srinivasan Nursing College',
    course: 'B.Sc Nursing · 2nd year',
    from: 'Perambalur',
  },
  {
    name: 'Karthik R',
    college: 'Saranathan College of Engineering',
    course: 'B.E CSE · 3rd year',
    from: 'Ariyalur',
  },
  {
    name: 'Fathima N',
    college: 'Bishop Heber College',
    course: 'B.Com CA · Final year',
    from: 'Kunnam',
  },
];

export const REVIEW_LABELS = ['Teaching', 'Placement', 'Hostel', 'Food'];

export const INITIAL_REVIEWS = [
  {
    id: 'rev-1',
    name: 'Divya S',
    college: 'Dhanalakshmi Srinivasan Nursing College',
    year: '2nd year',
    ratings: [4, 5, 3, 3],
    text: 'Good clinical exposure from the first year. Hostel rooms are small but safe.',
    status: 'Live',
  },
  {
    id: 'rev-2',
    name: 'Karthik R',
    college: 'Saranathan College of Engineering',
    year: '3rd year',
    ratings: [4, 4, 4, 3],
    text: 'Placement training starts in 2nd year. Labs are well equipped. Canteen food is average.',
    status: 'Live',
  },
];

export const HOSTELS_DATA = [
  {
    name: 'Green Park Boys PG',
    loc: 'Perambalur',
    near: 'Rover Arch · 1 km to Govt Arts College',
    type: 'Boys',
    rent: 4000,
    food: 'Food + Wi-Fi',
  },
  {
    name: 'Annai Girls Hostel',
    loc: 'Perambalur',
    near: 'New Bus Stand · 0.5 km',
    type: 'Girls',
    rent: 3500,
    food: 'Veg food, 3 meals',
  },
  {
    name: 'Cauvery Boys Hostel',
    loc: 'Trichy',
    near: 'Near engineering colleges, Samayapuram road',
    type: 'Boys',
    rent: 5500,
    food: 'Food + laundry',
  },
  {
    name: 'Thillai Ladies PG',
    loc: 'Trichy',
    near: 'Thillai Nagar · bus to all colleges',
    type: 'Girls',
    rent: 6500,
    food: 'Food + Wi-Fi + CCTV',
  },
  {
    name: 'Ariyalur Student Rooms',
    loc: 'Ariyalur',
    near: 'Govt Polytechnic · 0.8 km',
    type: 'Boys',
    rent: 2800,
    food: 'Rooms only',
  },
  {
    name: 'Guindy Women’s Hostel',
    loc: 'Chennai',
    near: 'Guindy · metro 0.6 km',
    type: 'Girls',
    rent: 8000,
    food: 'Food + AC option',
  },
];

export const LEADERBOARD_SAMPLE = [
  { name: 'Priya R', pts: 420, isSample: true },
  { name: 'Arun K', pts: 360, isSample: true },
  { name: 'Harini B', pts: 300, isSample: true },
  { name: 'Kavin M', pts: 240, isSample: true },
];
