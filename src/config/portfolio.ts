// All the text on the site. Change it here.

export const me = {
  name: "Julian Munoz",
  email: "julianmunozcarrera@yahoo.ca",
  github: "https://github.com/JulianMunozCarrera",
  linkedin: "https://www.linkedin.com/in/julianmunozcarrera",
  // The site address, filled in by Vercel
  url: process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000",
  intro:
    "I study computer science at Carleton, I play in two bands, and I want to be a surgeon.",
  looking: "Looking for a software or machine learning internship for summer 2027.",
};

// The four parts of the story on the guitar neck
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
    text: "A program that plays drums and bass with me, an operating room board, and a model that outlines brain tumours.",
  },
  {
    title: "Next is medicine",
    text: "I want to be a surgeon who can also build the tools.",
  },
];

export const method = {
  title: "Syntax is becoming obsolete. Semantics never will.",
  text: "I build with AI, and I am open about it. It types faster than I ever will. My job is to know what to build, why it works and what is wrong with it. I love creating, and this lets me create more.",
};

export const goal = {
  title: "What I really want is to build software.",
  text: "I have worked in IT, research, logistics, tutoring and hospitals, and I learned something from each one. Software is what I keep coming back to on my own time. I am looking for a team I can learn from, or a chance to start in machine learning.",
};

export const work = [
  {
    place: "Teknonics / MathProject Canada",
    role: "AI Automation Architect",
    when: "May 2024 to now",
    text: "Built Copilot Studio agents that track assignments and message parents when a grade drops, plus the Power Platform tools around them.",
  },
  {
    place: "Tutor Doctor",
    role: "Academic Tutor",
    when: "April 2025 to now",
    text: "Tutor students one on one in every subject, mostly math and science.",
  },
  {
    place: "Brookfield Renewable",
    role: "IT Analyst, End User Services",
    when: "May to August 2026",
    text: "Wrote PowerShell scripts that rolled out policies and reported on more than 4,000 devices, and helped get them ready for Windows 11 with Intune, Entra ID and SCCM.",
  },
  {
    place: "Linguistic Neurodiversity Lab, Carleton",
    role: "Research Assistant",
    when: "2026 to now",
    text: "Clean 64 channel EEG recordings in MATLAB for a master's thesis on how the brain handles language, supervised by Dr. Olessia Jouravlev.",
  },
  {
    place: "Commissionaires Ottawa",
    role: "Logistics Specialist",
    when: "May 2025 to April 2026",
    text: "Handled shipping, receiving, invoices, and the uniforms and gear for security staff. Also helped automate parts of the process with Power Platform.",
  },
  {
    place: "Queensway Carleton Hospital",
    role: "Clinical Data and Admin Assistant",
    when: "January to June 2024",
    text: "Organized patient surveys for a gestational diabetes study and automated the data cleaning in Excel under PHIPA privacy rules.",
  },
];

export const school = [
  { name: "Carleton University", list: "Bachelor of Computer Science, AI and machine learning stream, minor in neuroscience" },
  { name: "Dean's List", list: "First and second year" },
  { name: "Courses done", list: "Data structures and algorithms, systems programming in C, web applications, neuropharmacology" },
  { name: "Winter 2027", list: "Algorithms, operating systems, databases, software engineering, neurodevelopment and mental health" },
  { name: "Languages I speak", list: "English, French, Spanish and a bit of German" },
];

// Each language and where it was used
export const languages = [
  { name: "Python", used: "Rubato, Ghost XI, brain tumours, Ontario energy risk, Deal Risk Reader" },
  { name: "TypeScript", used: "Wheels In, Deal Risk Reader, this website" },
  { name: "JavaScript", used: "Ghost XI, Rubato's website" },
  { name: "SQL", used: "Wheels In, Ontario energy risk, Rubato's website" },
  { name: "C", used: "Systems programming at Carleton" },
  { name: "MATLAB", used: "EEG recordings at the lab" },
  { name: "PowerShell", used: "4,000 devices at Brookfield Renewable" },
  { name: "And also", used: "Java, C++, HTML, CSS, GLSL" },
];

export const skills = [
  { name: "Machine learning", list: "PyTorch, TensorFlow, scikit-learn, ONNX Runtime, MLflow, NumPy, pandas, SciPy, Matplotlib" },
  { name: "Models", list: "U-Nets, CNNs, transformers, transfer learning, Grad-CAM, time series forecasting, model evaluation" },
  { name: "AI apps", list: "RAG, Azure OpenAI, embeddings, hybrid search, Azure AI Search, Document Intelligence, Copilot Studio" },
  { name: "Web", list: "React, Next.js, Node.js, Express, Fastify, FastAPI, WebSockets, Three.js, GSAP, Vite, Streamlit" },
  { name: "Data", list: "PostgreSQL, Redis, SQL Server, Databricks" },
  { name: "Cloud and shipping", list: "Azure, Docker, GitHub Actions, Git, Linux, Vercel" },
  { name: "Testing", list: "pytest, Vitest, Ruff, ESLint" },
  { name: "Signals and imaging", list: "Real time audio, EEG and ERP cleaning in EEGLAB, MRI scans with NiBabel" },
  { name: "IT", list: "Power Platform, Intune, Entra ID, SCCM" },
];

export const bands = [
  { name: "Same Time Tomorrow", part: "Lead guitar", text: "We play a bit of everything. I play with three uOttawa med students, and our singer went to Carleton.", instagram: "https://www.instagram.com/sametimetomorrow_band/" },
  { name: "Broken Arrow", part: "Bass", text: "The grunge band I started with friends from Carleton. We write our own songs.", instagram: "https://www.instagram.com/_broken.arrow/" },
];

export const volunteering = [
  { place: "Queensway Carleton Hospital", text: "Volunteer" },
  { place: "West Ottawa Soccer Club", text: "Past volunteer" },
  { place: "Kanata dragon boat", text: "Past volunteer" },
  { place: "Kanata Food Cupboard", text: "Fundraising volunteer at the weekly farmers market" },
];

export const clubs = [
  { place: "Carleton Infectious Diseases Club", text: "Co-founder" },
  { place: "Carleton Music Club", text: "Member" },
];

export const coming = [
  { name: "Rubato, the app", text: "Turning it into something any guitar player can download." },
  { name: "Brain tumours, round two", text: "Training on the full BraTS 2024 set, and finding out why the worst scans go wrong." },
];
