const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// MongoDB Models (In-memory for demo)
const users = [];
const courses = [];
const lessons = [];
const progress = [];

// Sample data initialization
const initializeData = () => {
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
    language: 'punjabi'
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

  // Sample courses
  courses.push(
    {
      id: '1',
      title: {
        english: 'Mathematics Grade 8',
        hindi: 'गणित कक्षा 8',
        punjabi: 'ਗਣਿਤ ਕਲਾਸ 8'
      },
      description: {
        english: 'Basic mathematics concepts for 8th grade students',
        hindi: 'कक्षा 8 के छात्रों के लिए बुनियादी गणित की अवधारणाएं',
        punjabi: 'ਕਲਾਸ 8 ਦੇ ਵਿਦਿਆਰਥੀਆਂ ਲਈ ਬੁਨਿਆਦੀ ਗਣਿਤ ਸੰਕਲਪ'
      },
      subject: 'mathematics',
      grade: '8th',
      lessons: ['1', '2', '3']
    },
    {
      id: '2',
      title: {
        english: 'Science Grade 8',
        hindi: 'विज्ञान कक्षा 8',
        punjabi: 'ਵਿਗਿਆਨ ਕਲਾਸ 8'
      },
      description: {
        english: 'Fundamental science concepts and experiments',
        hindi: 'मौलिक विज्ञान अवधारणाएं और प्रयोग',
        punjabi: 'ਬੁਨਿਆਦੀ ਵਿਗਿਆਨ ਸੰਕਲਪ ਅਤੇ ਪ੍ਰਯੋਗ'
      },
      subject: 'science',
      grade: '8th',
      lessons: ['4', '5', '6']
    },
    {
      id: '3',
      title: {
        english: 'Digital Literacy',
        hindi: 'डिजिटल साक्षरता',
        punjabi: 'ਡਿਜੀਟਲ ਸਾਖਰਤਾ'
      },
      description: {
        english: 'Learn basic computer and internet skills',
        hindi: 'बुनियादी कंप्यूटर और इंटरनेट कौशल सीखें',
        punjabi: 'ਬੁਨਿਆਦੀ ਕੰਪਿਊਟਰ ਅਤੇ ਇੰਟਰਨੈੱਟ ਹੁਨਰ ਸਿੱਖੋ'
      },
      subject: 'digital-literacy',
      grade: 'all',
      lessons: ['7', '8', '9']
    }
  );

  // Sample lessons
  lessons.push(
    {
      id: '1',
      courseId: '1',
      title: {
        english: 'Introduction to Algebra',
        hindi: 'बीजगणित का परिचय',
        punjabi: 'ਬੀਜਗਣਿਤ ਦਾ ਪਰਿਚਯ'
      },
      content: {
        english: 'Learn the basics of algebraic expressions and equations',
        hindi: 'बीजगणितीय व्यंजकों और समीकरणों की मूल बातें सीखें',
        punjabi: 'ਬੀਜਗਣਿਤੀ ਸਮੀਕਰਣਾਂ ਅਤੇ ਸਮੀਕਰਣਾਂ ਦੀਆਂ ਮੂਲ ਗੱਲਾਂ ਸਿੱਖੋ'
      },
      type: 'video',
      duration: 15,
      offline: true
    },
    {
      id: '2',
      courseId: '1',
      title: {
        english: 'Linear Equations',
        hindi: 'रैखिक समीकरण',
        punjabi: 'ਰੇਖਿਕ ਸਮੀਕਰਣ'
      },
      content: {
        english: 'Solve linear equations step by step',
        hindi: 'रैखिक समीकरणों को चरणबद्ध तरीके से हल करें',
        punjabi: 'ਰੇਖਿਕ ਸਮੀਕਰਣਾਂ ਨੂੰ ਕਦਮ-ਦਰ-ਕਦਮ ਹੱਲ ਕਰੋ'
      },
      type: 'interactive',
      duration: 20,
      offline: true
    }
  );
};

// Initialize sample data
initializeData();

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.sendStatus(401);
  }

  jwt.verify(token, 'your-secret-key', (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// Auth routes
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = users.find(u => u.email === email);

    if (!user || !bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      'your-secret-key',
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        language: user.language,
        grade: user.grade,
        school: user.school
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Enhanced User Management Routes
app.get('/api/users', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin' && req.user.role !== 'teacher') {
    return res.status(403).json({ message: 'Access denied' });
  }
  
  let filteredUsers = users;
  
  // Teachers can only see their students
  if (req.user.role === 'teacher') {
    const teacher = users.find(u => u.id === req.user.id);
    filteredUsers = users.filter(u => 
      u.role === 'student' && u.school === teacher.school
    );
  }
  
  const publicUsers = filteredUsers.map(user => ({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    language: user.language,
    grade: user.grade,
    school: user.school,
    created: user.created || user.enrolled
  }));
  
  res.json(publicUsers);
});

// Add new user (Admin only)
app.post('/api/users', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  
  const { email, name, role, language, grade, school, subjects } = req.body;
  
  // Check if user already exists
  if (users.find(u => u.email === email)) {
    return res.status(400).json({ message: 'User already exists' });
  }
  
  const newUser = {
    id: (users.length + 1).toString(),
    email,
    name,
    role,
    language: language || 'english',
    password: bcrypt.hashSync('default123', 10), // Default password
    created: new Date().toISOString(),
    ...(grade && { grade }),
    ...(school && { school }),
    ...(subjects && { subjects })
  };
  
  users.push(newUser);
  
  res.json({
    message: 'User created successfully',
    user: {
      id: newUser.id,
      email: newUser.email,
      name: newUser.name,
      role: newUser.role,
      language: newUser.language,
      grade: newUser.grade,
      school: newUser.school
    }
  });
});

// Add student (Teacher can add students to their school)
app.post('/api/students', authenticateToken, (req, res) => {
  if (req.user.role !== 'teacher' && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Teacher or Admin access required' });
  }
  
  const { email, name, grade, language } = req.body;
  const teacher = users.find(u => u.id === req.user.id);
  
  // Check if student already exists
  if (users.find(u => u.email === email)) {
    return res.status(400).json({ message: 'Student already exists' });
  }
  
  const newStudent = {
    id: (users.length + 1).toString(),
    email,
    name,
    role: 'student',
    language: language || 'punjabi',
    grade,
    school: teacher.school,
    password: bcrypt.hashSync('student123', 10),
    enrolled: new Date().toISOString()
  };
  
  users.push(newStudent);
  
  res.json({
    message: 'Student added successfully',
    student: {
      id: newStudent.id,
      email: newStudent.email,
      name: newStudent.name,
      grade: newStudent.grade,
      school: newStudent.school
    }
  });
});

// Remove user
app.delete('/api/users/:id', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin' && req.user.role !== 'teacher') {
    return res.status(403).json({ message: 'Access denied' });
  }
  
  const userId = req.params.id;
  const userIndex = users.findIndex(u => u.id === userId);
  
  if (userIndex === -1) {
    return res.status(404).json({ message: 'User not found' });
  }
  
  const userToDelete = users[userIndex];
  
  // Teachers can only remove students from their school
  if (req.user.role === 'teacher') {
    const teacher = users.find(u => u.id === req.user.id);
    if (userToDelete.role !== 'student' || userToDelete.school !== teacher.school) {
      return res.status(403).json({ message: 'Can only remove students from your school' });
    }
  }
  
  users.splice(userIndex, 1);
  
  res.json({ message: 'User removed successfully' });
});

// Schools management
app.get('/api/schools', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  
  const schools = [
    { id: '1', name: 'Government High School Nabha', location: 'Nabha, Punjab', students: users.filter(u => u.school === 'Government High School Nabha' && u.role === 'student').length },
    { id: '2', name: 'Primary School Bhadson', location: 'Bhadson, Punjab', students: users.filter(u => u.school === 'Primary School Bhadson' && u.role === 'student').length },
    { id: '3', name: 'Rural School Dhanaula', location: 'Dhanaula, Punjab', students: users.filter(u => u.school === 'Rural School Dhanaula' && u.role === 'student').length }
  ];
  
  res.json(schools);
});

// Add new school
app.post('/api/schools', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  
  const { name, location } = req.body;
  
  res.json({
    message: 'School added successfully',
    school: { id: Date.now().toString(), name, location, students: 0 }
  });
});

// Course routes
app.get('/api/courses', authenticateToken, (req, res) => {
  res.json(courses);
});

app.get('/api/courses/:id', authenticateToken, (req, res) => {
  const course = courses.find(c => c.id === req.params.id);
  if (!course) {
    return res.status(404).json({ message: 'Course not found' });
  }
  res.json(course);
});

// Lesson routes
app.get('/api/lessons', authenticateToken, (req, res) => {
  const { courseId } = req.query;
  let filteredLessons = lessons;
  
  if (courseId) {
    filteredLessons = lessons.filter(l => l.courseId === courseId);
  }
  
  res.json(filteredLessons);
});

app.get('/api/lessons/:id', authenticateToken, (req, res) => {
  const lesson = lessons.find(l => l.id === req.params.id);
  if (!lesson) {
    return res.status(404).json({ message: 'Lesson not found' });
  }
  res.json(lesson);
});

// Progress routes
app.get('/api/progress', authenticateToken, (req, res) => {
  const userProgress = progress.filter(p => p.userId === req.user.id);
  res.json(userProgress);
});

app.post('/api/progress', authenticateToken, (req, res) => {
  const { lessonId, completed, score } = req.body;
  
  const existingProgress = progress.find(p => 
    p.userId === req.user.id && p.lessonId === lessonId
  );
  
  if (existingProgress) {
    existingProgress.completed = completed;
    existingProgress.score = score;
    existingProgress.updatedAt = new Date();
  } else {
    progress.push({
      id: Date.now().toString(),
      userId: req.user.id,
      lessonId,
      completed,
      score,
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }
  
  res.json({ message: 'Progress updated successfully' });
});

// Analytics routes
app.get('/api/analytics/overview', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin' && req.user.role !== 'teacher') {
    return res.status(403).json({ message: 'Access denied' });
  }

  const totalStudents = users.filter(u => u.role === 'student').length;
  const totalCourses = courses.length;
  const totalLessons = lessons.length;
  const completedLessons = progress.filter(p => p.completed).length;

  res.json({
    totalStudents,
    totalCourses,
    totalLessons,
    completedLessons,
    averageScore: progress.length > 0 
      ? progress.reduce((sum, p) => sum + (p.score || 0), 0) / progress.length 
      : 0
  });
});

// Serve React app
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log('Demo credentials:');
  console.log('Admin: admin@nabha.edu / admin123');
  console.log('Teacher: teacher@nabha.edu / teacher123');
  console.log('Student: student@nabha.edu / student123');
});
