const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// In-memory data storage (for demo purposes)
let users = [];
let courses = [];
let lessons = [];
let progress = [];
let schools = [];

// Sample data initialization
const initializeData = () => {
  // Clear existing data
  users.length = 0;
  courses.length = 0;
  lessons.length = 0;
  progress.length = 0;
  schools.length = 0;

  // Admin user
  users.push({
    id: '1',
    email: 'admin@nabha.edu',
    password: bcrypt.hashSync('admin123', 10),
    role: 'admin',
    name: 'Admin User',
    language: 'english'
  });

  // Teacher user
  users.push({
    id: '2',
    email: 'teacher@nabha.edu',
    password: bcrypt.hashSync('teacher123', 10),
    role: 'teacher',
    name: 'Gurpreet Singh',
    language: 'punjabi',
    school: 'Government High School Nabha'
  });

  // Student user
  users.push({
    id: '3',
    email: 'student@nabha.edu',
    password: bcrypt.hashSync('student123', 10),
    role: 'student',
    name: 'Simran Kaur',
    language: 'punjabi',
    grade: '8th',
    school: 'Government High School Nabha'
  });

  // Sample schools
  schools.push(
    {
      id: '1',
      name: 'Government High School Nabha',
      district: 'Patiala',
      state: 'Punjab',
      principal: 'Dr. Rajesh Kumar',
      totalStudents: 450,
      totalTeachers: 25,
      established: '1965'
    },
    {
      id: '2',
      name: 'Government Primary School Rajpura',
      district: 'Patiala',
      state: 'Punjab',
      principal: 'Mrs. Priya Sharma',
      totalStudents: 280,
      totalTeachers: 15,
      established: '1970'
    }
  );

  // Sample courses
  courses.push(
    {
      id: '1',
      title: {
        english: 'Mathematics Grade 8',
        punjabi: 'ਗਣਿਤ ਕਲਾਸ 8',
        hindi: 'गणित कक्षा 8'
      },
      description: {
        english: 'Basic mathematics concepts for 8th grade students',
        punjabi: 'ਅੱਠਵੀਂ ਜਮਾਤ ਦੇ ਵਿਦਿਆਰਥੀਆਂ ਲਈ ਬੁਨਿਆਦੀ ਗਣਿਤ ਸੰਕਲਪ',
        hindi: '8वीं कक्षा के छात्रों के लिए बुनियादी गणित अवधारणाएं'
      },
      category: 'math',
      grade: '8th',
      lessons: 12,
      duration: '3 months',
      language: 'multilingual',
      thumbnail: '/images/math-grade8.jpg'
    },
    {
      id: '2',
      title: {
        english: 'Science Fundamentals',
        punjabi: 'ਵਿਗਿਆਨ ਦੇ ਬੁਨਿਆਦੀ ਸਿਧਾਂਤ',
        hindi: 'विज्ञान के मूलभूत सिद्धांत'
      },
      description: {
        english: 'Introduction to basic science concepts',
        punjabi: 'ਬੁਨਿਆਦੀ ਵਿਗਿਆਨ ਸੰਕਲਪਾਂ ਦੀ ਜਾਣ-ਪਛਾਣ',
        hindi: 'बुनियादी विज्ञान अवधारणाओं का परिचय'
      },
      category: 'science',
      grade: '7th',
      lessons: 15,
      duration: '4 months',
      language: 'multilingual',
      thumbnail: '/images/science-fundamentals.jpg'
    }
  );
};

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'punjab-digital-learning-secret-2024';

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Initialize data on startup
initializeData();

// Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Punjab Digital Learning Platform API is running',
    timestamp: new Date().toISOString()
  });
});

// Authentication routes
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = users.find(u => u.email === email);
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { 
        id: user.id, 
        email: user.email, 
        role: user.role,
        name: user.name,
        language: user.language
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    const { password: _, ...userWithoutPassword } = user;
    
    res.json({
      token,
      user: userWithoutPassword
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// User management routes
app.get('/api/users', authenticateToken, (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'teacher') {
      return res.status(403).json({ error: 'Access denied' });
    }

    let filteredUsers = users.map(({ password, ...user }) => user);
    
    if (req.user.role === 'teacher') {
      const teacher = users.find(u => u.id === req.user.id);
      filteredUsers = filteredUsers.filter(u => 
        u.role === 'student' && u.school === teacher.school
      );
    }

    res.json(filteredUsers);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/users', authenticateToken, (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { email, password, role, name, language, grade, school } = req.body;
    
    if (!email || !password || !role || !name) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (users.find(u => u.email === email)) {
      return res.status(409).json({ error: 'User with this email already exists' });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    const newUser = {
      id: (users.length + 1).toString(),
      email,
      password: hashedPassword,
      role,
      name,
      language: language || 'english',
      ...(grade && { grade }),
      ...(school && { school })
    };

    users.push(newUser);
    
    const { password: _, ...userWithoutPassword } = newUser;
    res.status(201).json(userWithoutPassword);
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/students', authenticateToken, (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'teacher') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { email, password, name, grade, language } = req.body;
    
    if (!email || !password || !name || !grade) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (users.find(u => u.email === email)) {
      return res.status(409).json({ error: 'Student with this email already exists' });
    }

    const teacher = users.find(u => u.id === req.user.id);
    const hashedPassword = bcrypt.hashSync(password, 10);
    
    const newStudent = {
      id: (users.length + 1).toString(),
      email,
      password: hashedPassword,
      role: 'student',
      name,
      grade,
      language: language || 'punjabi',
      school: teacher.school || 'Government High School Nabha'
    };

    users.push(newStudent);
    
    const { password: _, ...studentWithoutPassword } = newStudent;
    res.status(201).json(studentWithoutPassword);
  } catch (error) {
    console.error('Add student error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.delete('/api/users/:id', authenticateToken, (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'teacher') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const userId = req.params.id;
    const userIndex = users.findIndex(u => u.id === userId);
    
    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userToDelete = users[userIndex];
    
    if (req.user.role === 'teacher' && userToDelete.role !== 'student') {
      return res.status(403).json({ error: 'Teachers can only remove students' });
    }

    users.splice(userIndex, 1);
    res.json({ message: 'User removed successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// School management routes
app.get('/api/schools', authenticateToken, (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(schools);
  } catch (error) {
    console.error('Get schools error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/schools', authenticateToken, (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { name, district, state, principal, totalStudents, totalTeachers, established } = req.body;
    
    if (!name || !district || !state || !principal) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const newSchool = {
      id: (schools.length + 1).toString(),
      name,
      district,
      state,
      principal,
      totalStudents: totalStudents || 0,
      totalTeachers: totalTeachers || 0,
      established: established || new Date().getFullYear().toString()
    };

    schools.push(newSchool);
    res.status(201).json(newSchool);
  } catch (error) {
    console.error('Create school error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Courses routes
app.get('/api/courses', authenticateToken, (req, res) => {
  try {
    res.json(courses);
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Progress routes
app.get('/api/progress/:userId', authenticateToken, (req, res) => {
  try {
    const userId = req.params.userId;
    const userProgress = progress.filter(p => p.userId === userId);
    res.json(userProgress);
  } catch (error) {
    console.error('Get progress error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Catch-all handler for API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

// Export the Express app for Vercel
module.exports = app;
