// All the text on the site lives here. Change it here and the page updates.

export const me = {
  name: "Julian Munoz",
  email: "julianmunozcarrera@yahoo.ca",
  github: "https://github.com/JulianMunozCarrera",
  linkedin: "https://www.linkedin.com/in/julianmunozcarrera",
  // Used for the share preview. Set NEXT_PUBLIC_SITE_URL on Vercel.
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  intro:
    "I study computer science at Carleton, I play in two bands, and I want to be a surgeon.",
};

// One stop for each fret marker on the guitar neck.
export const story = [
  {
    title: "I started in neuroscience",
    text: "My first year at Carleton was neuroscience and biology. I wanted to know how the brain works, and I still do.",
  },
  {
    title: "Then I switched to computer science",
    text: "I moved into the AI and machine learning stream and kept neuroscience as my minor. I finished the pre-med courses too.",
  },
  {
    title: "Now I build things",
    text: "A bandmate that listens, an operating room board, a brain scan model I am still training. If I care about something, I end up coding it.",
  },
  {
    title: "Next is medicine",
    text: "I want to be a surgeon who can also build the tools. That is the whole plan, and I am going all in on it.",
  },
];

export const method = {
  title: "Syntax is becoming obsolete. Semantics never will.",
  text: "I build with AI, and I am open about it. It types faster than I ever will. My job is to know what to build, why it works and what is wrong with it. I love creating, and this lets me create more.",
  ask: "So ask me why. Here are four to start.",
  questions: [
    {
      q: "Why does Rubato guess the next chord instead of listening for it?",
      a: "By the time it has heard a chord, it is already late. Hearing and the sound card take about a quarter of a second. So it compares the last few beats with earlier moments in the jam and plays what usually came next.",
    },
    {
      q: "Why can the energy model only use demand from 48 hours ago?",
      a: "The forecast is made the morning before. Anything newer does not exist yet for most of the day being predicted. Using it would give a great score and a useless model.",
    },
    {
      q: "What if two people book the same operating room at the same moment?",
      a: "Only one gets it. The server takes a lock so changes happen one at a time, and PostgreSQL refuses any two cases that overlap in one room, even if my code has a bug.",
    },
    {
      q: "Why not just trust the AI when it quotes a report?",
      a: "It can make up a quote that sounds right. So plain code looks for the exact words on the page it named. If they are not there, the claim is thrown out.",
    },
  ],
};

export const work = [
  {
    place: "Brookfield Renewable",
    role: "IT Analyst, End User Services",
    when: "May to August 2026",
    text: "Wrote PowerShell scripts that rolled out policies and reported on more than 4,000 devices, and helped get them ready for Windows 11 with Intune, Entra ID and SCCM.",
  },
  {
    place: "Linguistic Neurodiversity Lab, Carleton",
    role: "Research Assistant",
    when: "2026",
    text: "Cleaned 64 channel EEG recordings in MATLAB for a master's thesis on how the brain handles language, supervised by Dr. Olessia Jouravlev.",
  },
  {
    place: "Teknonics / MathProject Canada",
    role: "AI Automation Architect",
    when: "May 2024 to now",
    text: "Built Copilot Studio agents that track assignments and message parents when a grade drops, plus the Power Platform tools around them.",
  },
  {
    place: "Queensway Carleton Hospital",
    role: "Clinical Data and Admin Assistant",
    when: "January to June 2024",
    text: "Organized patient surveys for a gestational diabetes study and automated the data cleaning in Excel under PHIPA privacy rules.",
  },
];

export const skills = [
  { name: "Languages", list: "Python, TypeScript, JavaScript, Java, SQL, C, C++" },
  { name: "Machine learning", list: "PyTorch, TensorFlow, scikit-learn, NumPy, pandas, MLflow" },
  { name: "Web and backend", list: "React, Next.js, Node.js, Fastify, FastAPI, PostgreSQL, Redis, WebSockets" },
  { name: "Cloud and tools", list: "Azure, Databricks, Docker, Git, Linux, PowerShell, Power Platform, MATLAB" },
];

// Add the Instagram links here. A band with no link just shows its name.
export const bands = [
  { name: "Same Time Tomorrow", part: "Lead guitar", text: "A bit of everything.", instagram: "" },
  { name: "Broken Arrow", part: "Bass", text: "The grunge band I started with friends from Carleton. We write our own songs.", instagram: "" },
];

export const volunteering = [
  { place: "Queensway Carleton Hospital", text: "Volunteer" },
  { place: "West Ottawa Soccer Club", text: "Past volunteer" },
  { place: "Kanata dragon boat", text: "Volunteer" },
  { place: "Kanata Food Cupboard", text: "Fundraising volunteer" },
  { place: "Infectious Diseases Club, Carleton", text: "Co-founder" },
];
