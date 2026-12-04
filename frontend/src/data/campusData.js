export const MOCK_SETS = [
  {
    title: 'Biology (NEET)',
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
    title: 'Aptitude',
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
