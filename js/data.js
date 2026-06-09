/**
 * Demo data layer — localStorage persistence + seed data
 */
const STORAGE_KEY = 'maple_legal_intake_submissions';
const OFFICE_EMAIL = 'intake@maplelegal.ca';

const COUNTRIES = [
  'Afghanistan', 'Albania', 'Algeria', 'Argentina', 'Australia', 'Bangladesh',
  'Brazil', 'Canada', 'China', 'Colombia', 'Egypt', 'Ethiopia', 'France',
  'Germany', 'Ghana', 'India', 'Indonesia', 'Iran', 'Iraq', 'Ireland',
  'Italy', 'Jamaica', 'Japan', 'Kenya', 'Mexico', 'Morocco', 'Nepal',
  'Nigeria', 'Pakistan', 'Philippines', 'Poland', 'Portugal', 'Romania',
  'Russia', 'Saudi Arabia', 'South Africa', 'South Korea', 'Spain',
  'Sri Lanka', 'Syria', 'Taiwan', 'Thailand', 'Turkey', 'Ukraine',
  'United Arab Emirates', 'United Kingdom', 'United States', 'Venezuela',
  'Vietnam', 'Other'
];

const PROGRAM_LABELS = {
  'express-entry': 'Express Entry',
  'family': 'Family Sponsorship',
  'study': 'Study Permit',
  'work': 'Work Permit',
  'other': 'Other / Unsure'
};

const EDUCATION_LABELS = {
  'high-school': 'High school diploma',
  'certificate': 'Certificate / Diploma',
  'bachelor': "Bachelor's degree",
  'master': "Master's degree",
  'doctorate': 'Doctorate (PhD)',
  'other': 'Other'
};

function generateReferenceId() {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `ML-${ts}-${rand}`;
}

function getSubmissions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveSubmission(data) {
  const submissions = getSubmissions();
  const submission = {
    id: generateReferenceId(),
    submittedAt: new Date().toISOString(),
    ...data
  };
  submissions.unshift(submission);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(submissions));
  return submission;
}

function clearSubmissions() {
  localStorage.removeItem(STORAGE_KEY);
}

function seedDemoData() {
  const existing = getSubmissions();
  if (existing.length >= 3) return existing;

  const demo = [
    {
      id: 'ML-DEMO-001',
      submittedAt: '2026-06-01T14:30:00.000Z',
      fullName: 'Priya Sharma',
      email: 'priya.sharma@email.com',
      phone: '+1 (647) 555-0182',
      dateOfBirth: '1992-03-15',
      nationality: 'India',
      countryOfBirth: 'India',
      currentCountry: 'Canada',
      currentStatus: 'work',
      program: 'express-entry',
      education: 'master',
      fieldOfStudy: 'Software Engineering',
      languageTest: 'yes',
      testType: 'ielts',
      scoreListening: 8.5,
      scoreReading: 8.0,
      scoreWriting: 7.5,
      scoreSpeaking: 8.0,
      testDate: '2025-11-20',
      workExperience: '5+',
      nocCode: 'Software Developer — 21232',
      additionalNotes: 'Currently on PGWP, looking to apply for PR through CEC.',
      consent: true
    },
    {
      id: 'ML-DEMO-002',
      submittedAt: '2026-06-03T09:15:00.000Z',
      fullName: 'Jean-Pierre Dubois',
      email: 'jp.dubois@gmail.com',
      phone: '+33 6 12 34 56 78',
      dateOfBirth: '1998-07-22',
      nationality: 'France',
      countryOfBirth: 'France',
      currentCountry: 'France',
      currentStatus: '',
      program: 'study',
      education: 'bachelor',
      fieldOfStudy: 'Business Administration',
      intendedProgram: 'MBA at Schulich School of Business',
      intendedStart: '2026-09',
      languageTest: 'yes',
      testType: 'ielts',
      scoreListening: 7.5,
      scoreReading: 7.0,
      scoreWriting: 6.5,
      scoreSpeaking: 7.0,
      testDate: '2026-01-10',
      additionalNotes: 'Have admission letter. Need guidance on study permit application.',
      consent: true
    },
    {
      id: 'ML-DEMO-003',
      submittedAt: '2026-06-07T16:45:00.000Z',
      fullName: 'Maria Santos',
      email: 'maria.santos@outlook.com',
      phone: '+1 (905) 555-0291',
      dateOfBirth: '1985-11-08',
      nationality: 'Philippines',
      countryOfBirth: 'Philippines',
      currentCountry: 'Canada',
      currentStatus: 'pr',
      program: 'family',
      education: 'bachelor',
      fieldOfStudy: 'Nursing',
      sponsorRelation: 'spouse',
      sponsorStatus: 'citizen',
      languageTest: 'no',
      additionalNotes: 'Sponsoring my husband who is currently in the Philippines.',
      consent: true
    }
  ];

  const merged = [...demo, ...existing.filter(e => !e.id.startsWith('ML-DEMO'))];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
  return merged;
}

function populateCountrySelects() {
  const selects = ['nationality', 'countryOfBirth', 'currentCountry'];
  selects.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    COUNTRIES.forEach(country => {
      const opt = document.createElement('option');
      opt.value = country;
      opt.textContent = country;
      el.appendChild(opt);
    });
  });
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-CA', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function formatLabel(map, key) {
  return map[key] || key || '—';
}
