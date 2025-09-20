# 🏛️ Punjab Digital Learning Platform

> **Official Government Education Management System**  
> *Transforming Rural Education Through Digital Innovation*

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Visit%20Now-blue)](https://punjab-digital-learning-platform-d745eou28.vercel.app)
[![Platform](https://img.shields.io/badge/Platform-Web%20%7C%20Mobile%20%7C%20PWA-blue)](https://punjab-digital-learning-platform-d745eou28.vercel.app)

## 🎯 Overview

The **Punjab Digital Learning Platform** is a comprehensive, government-grade education management system designed for rural areas in Punjab, India. Built with modern web technologies and mobile-first design.

## 🌐 Live Demo

**URL**: https://punjab-digital-learning-platform-d745eou28.vercel.app

### 🔑 Demo Credentials
- **Admin**: admin@nabha.edu / admin123
- **Teacher**: teacher@nabha.edu / teacher123  
- **Student**: student@nabha.edu / student123

## 🏛️ Key Features
- ✅ **Official Punjab Government Branding**
- ✅ **Multi-Role System** (Admin, Teacher, Student)
- ✅ **Mobile-First Design** optimized for smartphones
- ✅ **Progressive Web App (PWA)** with offline capabilities
- ✅ **Regional Language Games** (English, Punjabi, Hindi)
- ✅ **Complete Education Management** tools
- ✅ **Secure Authentication** with role-based access

## 📱 Mobile App (APK)
Generate Android APK using: https://webtoapk.com/
Paste our live URL to create professional government-branded mobile app.

## 🚀 Quick Start
```bash
npm install
npm start
```

## 🏗️ Technology Stack
- **Frontend**: HTML5, CSS3, JavaScript
- **Backend**: Node.js, Express.js
- **Authentication**: JWT
- **Deployment**: Vercel
- **PWA**: Service Worker, Web App Manifest

## 📞 Support
- **Live Demo**: https://punjab-digital-learning-platform-d745eou28.vercel.app
- **APK Generator**: https://webtoapk.com/
- **Documentation**: See project files for detailed guides

---
**🏛️ Built for Punjab Education - Transforming Rural Learning Through Digital Innovation**

## 🌟 Features

### Core Features
- **Offline-First Architecture**: Full functionality without internet connectivity
- **Multi-Language Support**: English, Hindi (हिंदी), and Punjabi (ਪੰਜਾਬੀ)
- **Role-Based Access**: Student, Teacher, and Admin dashboards
- **Interactive Learning**: Quizzes, videos, and gamified lessons
- **Progress Tracking**: Detailed analytics and progress monitoring
- **Digital Literacy Modules**: Essential computer and internet skills

### Student Features
- Access to courses (Mathematics, Science, Digital Literacy)
- Interactive lessons and quizzes
- Offline content downloads
- Personal progress tracking
- Mobile-optimized interface

### Teacher Features
- Student progress monitoring
- Lesson management
- Assignment creation
- Communication tools
- Analytics dashboard

### Admin Features
- User management
- Course management
- System analytics
- Performance reports
- Multi-school oversight

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd nabha-digital-learning-platform
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5000`

### Demo Credentials

#### Admin Access
- **Email**: admin@nabha.edu
- **Password**: admin123
- **Features**: Full system access, analytics, user management

#### Teacher Access
- **Email**: teacher@nabha.edu
- **Password**: teacher123
- **Features**: Student monitoring, lesson management

#### Student Access
- **Email**: student@nabha.edu
- **Password**: student123
- **Features**: Course access, interactive learning

## 📱 Technology Stack

### Frontend
- **Vanilla JavaScript**: Lightweight and fast
- **CSS3**: Modern styling with responsive design
- **Service Workers**: Offline functionality
- **Local Storage**: Client-side data persistence

### Backend
- **Node.js**: Server runtime
- **Express.js**: Web framework
- **In-Memory Storage**: Demo data (easily replaceable with MongoDB)
- **JWT**: Authentication

### Features
- **Progressive Web App (PWA)**: Installable on mobile devices
- **Responsive Design**: Works on all screen sizes
- **Offline Support**: Full functionality without internet
- **Multi-Language**: i18n implementation

## 🎯 Target Audience

### Primary Users
- **Students**: Rural students in grades 6-12
- **Teachers**: Educators in government schools
- **Administrators**: School principals and education officials

### Use Cases
- Offline learning in areas with poor connectivity
- Digital literacy training for rural communities
- Progress tracking for government education programs
- Multi-language education support

## 🏗️ Architecture

### Offline-First Design
```
Client Device
├── Service Worker (Caching)
├── Local Storage (Data)
├── IndexedDB (Large Data)
└── Background Sync
```

### Language Support
```
Translations
├── English (Primary)
├── Hindi (हिंदी)
└── Punjabi (ਪੰਜਾਬੀ)
```

### Role-Based Dashboards
```
Platform
├── Student Dashboard
│   ├── Course Access
│   ├── Progress Tracking
│   └── Offline Downloads
├── Teacher Dashboard
│   ├── Student Monitoring
│   ├── Lesson Management
│   └── Analytics
└── Admin Dashboard
    ├── User Management
    ├── System Analytics
    └── School Performance
```

## 📚 Educational Content

### Mathematics
- Algebra fundamentals
- Linear equations
- Geometry basics
- Problem-solving techniques

### Science
- Basic chemistry
- Physics concepts
- Biology fundamentals
- Practical experiments

### Digital Literacy
- Computer basics
- Internet safety
- Digital communication
- Online learning skills

## 🔧 Development

### Project Structure
```
nabha-digital-learning-platform/
├── public/
│   ├── index.html      # Main HTML file
│   ├── app.js          # Frontend JavaScript
│   └── sw.js           # Service Worker
├── server.js           # Backend server
├── package.json        # Dependencies
└── README.md          # Documentation
```

### Key Components

#### Authentication System
```javascript
// JWT-based authentication
// Role-based access control
// Secure session management
```

#### Offline Storage
```javascript
// Service Worker caching
// Local Storage for user data
// Background sync for data updates
```

#### Multi-Language Support
```javascript
// i18n implementation
// Dynamic language switching
// Cultural localization
```

### API Endpoints

#### Authentication
- `POST /api/auth/login` - User login
- `GET /api/users` - User management (admin/teacher)

#### Courses
- `GET /api/courses` - Get all courses
- `GET /api/courses/:id` - Get specific course
- `GET /api/lessons` - Get lessons
- `GET /api/lessons/:id` - Get specific lesson

#### Progress
- `GET /api/progress` - Get user progress
- `POST /api/progress` - Update progress

#### Analytics
- `GET /api/analytics/overview` - System statistics

## 🌐 Deployment

### Production Setup

1. **Environment Variables**
   ```bash
   NODE_ENV=production
   PORT=5000
   JWT_SECRET=your-secret-key
   MONGODB_URI=your-mongodb-connection
   ```

2. **Build for Production**
   ```bash
   npm run build
   ```

3. **Start Production Server**
   ```bash
   npm start
   ```

### Deployment Options
- **Government Servers**: For official education department hosting
- **AWS/Google Cloud**: Scalable cloud deployment
- **Local Servers**: School-based hosting for better offline support

## 📊 Impact & Benefits

### Educational Impact
- **Improved Access**: Rural students get quality education
- **Digital Skills**: Essential 21st-century skills
- **Language Preservation**: Content in local languages
- **Teacher Efficiency**: Digital tools for educators

### Technical Benefits
- **Offline Capability**: Works without internet
- **Low Bandwidth**: Optimized for slow connections
- **Mobile-First**: Accessible on smartphones
- **Scalable**: Can serve thousands of students

### Social Impact
- **Digital Divide**: Reduces educational inequality
- **Rural Development**: Empowers rural communities
- **Language Diversity**: Preserves local languages
- **Government Goals**: Supports Digital India initiative

## 🤝 Contributing

We welcome contributions from educators, developers, and community members!

### How to Contribute
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

### Areas for Contribution
- Educational content development
- Language translations
- User interface improvements
- Performance optimizations
- Testing and bug fixes

## 📞 Support

### Contact Information
- **Project Team**: Nabha Digital Learning Initiative
- **Email**: support@nabha-learning.edu
- **Documentation**: Available in multiple languages

### Community
- Join our educator community
- Share feedback and suggestions
- Report issues and bugs
- Contribute educational content

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Government of Punjab**: Supporting rural education
- **Local Educators**: Providing valuable insights
- **Student Community**: Testing and feedback
- **Open Source Community**: Technical contributions

---

**Empowering Rural Education Through Technology** 🎓

Built with ❤️ for the students and teachers of Nabha and rural Punjab.
