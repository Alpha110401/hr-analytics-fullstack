const express = require('express');
const cookieParser = require('cookie-parser');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'db.json');

// In-memory session store (token -> user details)
const sessions = {};

// Express Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ----------------- JSON FILE DATABASE SETUP -----------------
const INITIAL_DATA = {
  users: [
    {
      id: 1,
      email: 'admin@company.com',
      password: '', // Bcrypt hashed password (seeded on startup)
      firstName: 'Sarah',
      lastName: 'Miller',
      role: 'HR Manager',
      department: 'Human Resources',
      phone: '+1 (555) 234-5678'
    }
  ],
  employees: [
    { id: "EMP001", name: "Alex Johnson", role: "Senior Software Engineer", department: "Engineering", tenure: "2.3 yrs", salary: 145000, satisfaction: "62%", status: "At Risk", joined: "Mar 2024", risk_score: 94, probability: "87%", trend: "Rising", suggested_action: "Immediate 1:1" },
    { id: "EMP002", name: "Maria Garcia", role: "Product Manager", department: "Product", tenure: "1.8 yrs", salary: 138000, satisfaction: "71%", status: "At Risk", joined: "Sep 2024", risk_score: 88, probability: "79%", trend: "Rising", suggested_action: "Career discussion" },
    { id: "EMP003", name: "David Chen", role: "DevOps Lead", department: "Engineering", tenure: "3.1 yrs", salary: 152000, satisfaction: "74%", status: "Active", joined: "Jan 2023", risk_score: 82, probability: "73%", trend: "Declining", suggested_action: "Retention offer" },
    { id: "EMP004", name: "Sarah Williams", role: "UX Designer", department: "Product", tenure: "1.2 yrs", salary: 112000, satisfaction: "68%", status: "At Risk", joined: "Feb 2025", risk_score: 79, probability: "68%", trend: "Rising", suggested_action: "Project assignment" },
    { id: "EMP005", name: "James Park", role: "Sales Director", department: "Sales", tenure: "4.5 yrs", salary: 175000, satisfaction: "66%", status: "Active", joined: "Aug 2021", risk_score: 75, probability: "64%", trend: "Rising", suggested_action: "Compensation review" },
    { id: "EMP006", name: "Emily Brown", role: "Customer Success Manager", department: "Support", tenure: "2.7 yrs", salary: 98000, satisfaction: "79%", status: "Active", joined: "Nov 2023", risk_score: 71, probability: "61%", trend: "Rising", suggested_action: "Team restructure" },
    { id: "EMP007", name: "Raj Patel", role: "Backend Engineer", department: "Engineering", tenure: "1.5 yrs", salary: 128000, satisfaction: "73%", status: "Active", joined: "Jan 2025", risk_score: 68, probability: "57%", trend: "Rising", suggested_action: "Skill development" },
    { id: "EMP008", name: "Lisa Nguyen", role: "Marketing Lead", department: "Marketing", tenure: "3.8 yrs", salary: 118000, satisfaction: "83%", status: "Active", joined: "Aug 2022", risk_score: 62, probability: "53%", trend: "Rising", suggested_action: "Flexible work options" },
    { id: "EMP009", name: "Tom Harris", role: "Financial Analyst", department: "Finance", tenure: "5.2 yrs", salary: 102000, satisfaction: "88%", status: "Active", joined: "Jan 2021", risk_score: 45, probability: "38%", trend: "Stable", suggested_action: "Standard check-in" },
    { id: "EMP010", name: "Amy Zhou", role: "HR Specialist", department: "HR", tenure: "2.1 yrs", salary: 87000, satisfaction: "91%", status: "Active", joined: "May 2024", risk_score: 30, probability: "25%", trend: "Stable", suggested_action: "Mentorship role" },
    { id: "EMP011", name: "Carlos Rivera", role: "Operations Manager", department: "Operations", tenure: "1.0 yrs", salary: 125000, satisfaction: "85%", status: "Active", joined: "Jun 2025", risk_score: 28, probability: "20%", trend: "Declining", suggested_action: "Standard check-in" },
    { id: "EMP012", name: "Priya Singh", role: "Data Scientist", department: "Engineering", tenure: "1.0 yrs", salary: 140000, satisfaction: "76%", status: "On Leave", joined: "Jun 2025", risk_score: 35, probability: "28%", trend: "Stable", suggested_action: "Return planning" }
  ],
  alerts: [
    { id: "alt001", title: "Sudden Spike in Risk", description: "Risk score increased by 23% in the last 7 days", department: "Engineering", time: "15 min ago", type: "critical" },
    { id: "alt002", title: "High-Risk Employee Activity", description: "Alex Johnson updated LinkedIn profile", department: "Engineering", time: "1 hr ago", type: "high" },
    { id: "alt003", title: "Department Attrition Alert", description: "Product team reached 12% attrition this quarter", department: "Product", time: "3 hrs ago", type: "high" },
    { id: "alt004", title: "Engagement Score Decline", description: "Sales team engagement down 18% from last month", department: "Sales", time: "5 hrs ago", type: "medium" },
    { id: "alt005", title: "Department Attrition Alert", description: "Product team reached 12% attrition this quarter", department: "Product", time: "12 hrs ago", type: "medium" },
    { id: "alt006", title: "Engagement Score Decline", description: "Sales team engagement down 18% from last month", department: "Sales", time: "1 day ago", type: "low" }
  ]
};

// Database utility methods
function readDb() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      // Seed default password hash on first boot
      const seededData = JSON.parse(JSON.stringify(INITIAL_DATA));
      seededData.users[0].password = bcrypt.hashSync('admin123', 8);
      fs.writeFileSync(DB_FILE, JSON.stringify(seededData, null, 2), 'utf8');
      console.log('Created and seeded new JSON database file at:', DB_FILE);
      return seededData;
    }
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed reading database file:', err);
    return INITIAL_DATA;
  }
}

function writeDb(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed writing to database file:', err);
  }
}

// Initialise DB file on load
readDb();

// ----------------- SECURITY MIDDLEWARE -----------------
function requireAuth(req, res, next) {
  const token = req.cookies.session_token;
  if (token && sessions[token]) {
    req.user = sessions[token];
    next();
  } else {
    res.status(401).json({ error: 'Unauthorized. Please log in.' });
  }
}

function isLoggedIn(req) {
  const token = req.cookies.session_token;
  return !!(token && sessions[token]);
}

// ----------------- API ENDPOINTS -----------------

// Authentication API
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Please enter all fields.' });
  }

  const dbData = readDb();
  const user = dbData.users.find(u => u.email === email);

  if (!user) return res.status(401).json({ error: 'Invalid email or password.' });

  // Validate bcrypt password
  const isMatch = bcrypt.compareSync(password, user.password);
  if (!isMatch) return res.status(401).json({ error: 'Invalid email or password.' });

  // Create session token
  const token = Math.random().toString(36).substring(2) + Date.now().toString(36);
  
  sessions[token] = {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    role: user.role,
    department: user.department,
    phone: user.phone
  };

  // Set Cookie
  res.cookie('session_token', token, {
    httpOnly: true,
    maxAge: 2 * 60 * 60 * 1000 // 2 hours
  });

  res.json({ success: true, user: sessions[token] });
});

app.post('/api/auth/logout', (req, res) => {
  const token = req.cookies.session_token;
  if (token) {
    delete sessions[token];
  }
  res.clearCookie('session_token');
  res.json({ success: true });
});

app.get('/api/auth/session', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

// Employees Endpoints
app.get('/api/employees', requireAuth, (req, res) => {
  const { department, search } = req.query;
  const dbData = readDb();
  let list = dbData.employees;

  if (department && department !== 'All') {
    list = list.filter(e => e.department === department);
  }

  if (search) {
    const term = search.toLowerCase();
    list = list.filter(e => 
      e.name.toLowerCase().includes(term) ||
      e.role.toLowerCase().includes(term) ||
      e.department.toLowerCase().includes(term)
    );
  }

  res.json({ employees: list });
});

app.post('/api/employees', requireAuth, (req, res) => {
  const { name, role, department, salary, status } = req.body;
  if (!name || !role || !department || !status) {
    return res.status(400).json({ error: 'Missing required parameters.' });
  }

  const dbData = readDb();
  const id = `EMP${Date.now().toString().slice(-3)}${Math.floor(Math.random()*10)}`;
  const tenure = "0.1 yrs";
  const satisfaction = "100%";
  const joined = new Date().toLocaleString('en-US', { month: 'short', year: 'numeric' });
  
  const risk_score = status === 'At Risk' ? 70 : 15;
  const probability = status === 'At Risk' ? '60%' : '5%';
  const trend = "Stable";
  const suggested_action = status === 'At Risk' ? 'Standard check-in' : 'Initial onboarding';

  const newEmp = {
    id, name, role, department, tenure, salary: salary || 0, satisfaction, status, joined, risk_score, probability, trend, suggested_action
  };

  dbData.employees.push(newEmp);
  writeDb(dbData);

  res.json({ success: true, employeeId: id });
});

app.delete('/api/employees/:id', requireAuth, (req, res) => {
  const dbData = readDb();
  const index = dbData.employees.findIndex(e => e.id === req.params.id);
  
  if (index === -1) {
    return res.status(404).json({ error: 'Employee not found.' });
  }

  dbData.employees.splice(index, 1);
  writeDb(dbData);

  res.json({ success: true });
});

// Alerts API
app.get('/api/alerts', requireAuth, (req, res) => {
  const dbData = readDb();
  res.json({ alerts: dbData.alerts });
});

// Update Profile Settings API
app.put('/api/settings', requireAuth, (req, res) => {
  const { firstName, lastName, email, role, department, phone } = req.body;
  const userId = req.user.id;
  const dbData = readDb();

  const user = dbData.users.find(u => u.id === userId);
  if (!user) return res.status(404).json({ error: 'User not found.' });

  // Update record fields
  user.firstName = firstName;
  user.lastName = lastName;
  user.email = email;
  user.role = role;
  user.department = department;
  user.phone = phone;

  writeDb(dbData);

  // Update active in-memory session details
  const token = req.cookies.session_token;
  sessions[token] = {
    id: userId,
    email,
    firstName,
    lastName,
    role,
    department,
    phone
  };

  res.json({ success: true, user: sessions[token] });
});

// ----------------- STATIC VIEWS ROUTING -----------------

app.get('/', (req, res) => {
  if (isLoggedIn(req)) {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
  } else {
    res.redirect('/login.html');
  }
});

app.get('/index.html', (req, res) => {
  if (isLoggedIn(req)) {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
  } else {
    res.redirect('/login.html');
  }
});

app.get('/login.html', (req, res) => {
  if (isLoggedIn(req)) {
    res.redirect('/index.html');
  } else {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
  }
});

app.use(express.static(path.join(__dirname, 'public')));

// Start backend server listener
app.listen(PORT, () => {
  console.log(`===============================================`);
  console.log(`AttritionAI Server successfully booted!`);
  console.log(`Running locally at: http://localhost:${PORT}`);
  console.log(`Access Admin Portal at: http://localhost:${PORT}`);
  console.log(`===============================================`);
});
