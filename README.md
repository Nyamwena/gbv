# GBV Hotline System - Presentation Demo

A comprehensive, production-ready Gender-Based Violence (GBV) reporting and support system for Great Zimbabwe University.

## 🎯 System Overview

This system provides:
- **Anonymous Chat Interface** - Students can report incidents without revealing identity
- **AI-Powered Risk Assessment** - Automatic severity classification and escalation
- **Counsellor Dashboard** - Complete case management system for administrators
- **Real-time Alerts** - High-risk cases immediately flagged for intervention
- **Data Analytics** - Anonymized statistics for institutional reporting

## 🏗️ Architecture

```
gbv-hotline-system/
├── backend/                 # Flask API Server
│   ├── app.py              # Main API with all endpoints
│   └── requirements.txt     # Python dependencies
│
└── frontend/                # React Web Application
    ├── src/
    │   ├── pages/          # Main application pages
    │   │   ├── HomePage.js          # Landing page
    │   │   ├── ChatPage.js          # Anonymous chat
    │   │   ├── AdminLogin.js        # Counsellor login
    │   │   └── AdminDashboard.js    # Full admin panel
    │   ├── services/
    │   │   └── apiService.js        # API communication
    │   ├── App.js          # Main app component
    │   └── index.js        # React entry point
    └── package.json        # Frontend dependencies
```

## ✨ Features

### For Students (Anonymous Users)
- ✅ No login required - completely anonymous
- ✅ Trauma-informed conversation flow
- ✅ Secure case voucher number for tracking
- ✅ Quick exit button for safety
- ✅ 24/7 availability
- ✅ Emergency contact information
- ✅ Real-time chat interface

### For Counsellors/Administrators
- ✅ Secure login system
- ✅ Real-time alert dashboard
- ✅ Complete case management
- ✅ Case search by voucher number
- ✅ Risk level visualization
- ✅ Statistical reporting
- ✅ Case status tracking
- ✅ Conversation transcript access
- ✅ Data export capabilities

### Technical Features
- ✅ RESTful API architecture
- ✅ SQLite database (easily upgradeable to PostgreSQL)
- ✅ Automatic risk assessment algorithm
- ✅ Real-time conversation processing
- ✅ Data anonymization
- ✅ Responsive design (mobile-friendly)
- ✅ Modern UI with gradient designs

## 🚀 Quick Start Guide

### Prerequisites
- Python 3.8 or higher
- Node.js 14 or higher
- npm or yarn

### Step 1: Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Start the Flask server
python app.py
```

The backend API will run on `http://localhost:5000`

### Step 2: Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install Node dependencies
npm install

# Start the React development server
npm start
```

The frontend will automatically open at `http://localhost:3000`

## 🔐 Demo Credentials

For presentation purposes, use these credentials:

**Admin Login:**
- Username: `admin`
- Password: `admin123`

## 📊 API Endpoints

### Chat Endpoints
- `POST /api/chat/start` - Start anonymous chat session
- `POST /api/chat/message` - Send message and get response
- `POST /api/case/submit` - Submit completed case

### Admin Endpoints
- `POST /api/admin/login` - Counsellor authentication
- `GET /api/admin/alerts` - Get pending alerts
- `GET /api/admin/cases` - Get all cases
- `GET /api/admin/case/:id` - Get case details
- `PUT /api/admin/case/:id/update` - Update case status
- `GET /api/admin/statistics` - Get dashboard statistics

## 🎨 User Interface Highlights

### Student Interface
- Modern gradient design (purple theme)
- Clear, empathetic messaging
- Easy-to-use chat interface
- Prominent emergency contacts
- Mobile-responsive

### Admin Dashboard
- Dark sidebar with intuitive navigation
- Real-time statistics cards
- Visual risk distribution charts
- Sortable case tables
- Detailed case view with transcripts
- One-click case status updates

## 📱 Presentation Flow

### For General User Demo:
1. Open `http://localhost:3000`
2. Click "Start Anonymous Chat"
3. Walk through conversation flow
4. Show case voucher generation
5. Demonstrate quick exit feature

### For Admin Demo:
1. Click "Counsellor Login"
2. Login with demo credentials
3. Show dashboard overview with statistics
4. Navigate through alerts
5. Search for a case using voucher
6. View case details and transcript
7. Update case status
8. Show statistics and reporting

## 🔧 Customization for Production

### Database Migration
```python
# In app.py, replace SQLite with PostgreSQL:
# Change: sqlite3.connect('gbv_hotline.db')
# To: psycopg2.connect('postgresql://user:pass@host/db')
```

### Add AI Integration
```python
# In app.py, add OpenAI or Anthropic API:
import openai
# Use GPT-4 for more sophisticated conversations
```

### Enable HTTPS
```python
# Use proper SSL certificates
# Configure Flask with SSL context
```

### Add Authentication
```python
# Implement JWT tokens
# Add password hashing (bcrypt)
# Enable 2FA for counsellors
```

## 📈 Data Flow

1. **Student Reports Incident**
   - Anonymous session created
   - Conversation processed
   - Data collected incrementally

2. **Risk Assessment**
   - Automatic scoring based on:
     - Incident type
     - Timeframe
     - Safety status
     - Location
   - Classification: Emergency/High/Medium/Low

3. **Escalation** (if needed)
   - Alert created in database
   - Counsellor notified
   - Emergency contacts provided

4. **Case Management**
   - Counsellor views alert
   - Accesses full case details
   - Updates status
   - Documents intervention

5. **Reporting**
   - Anonymized statistics generated
   - Exportable for institutional reporting
   - Compliance with data protection

## 🛡️ Security Features

- ✅ No personally identifiable information collected
- ✅ Secure voucher system (12-character random)
- ✅ Case data separated from conversations
- ✅ Admin authentication required
- ✅ CORS protection
- ✅ Input validation
- ✅ SQL injection prevention

## 📋 Presentation Checklist

Before your presentation:
- [ ] Backend server running (`python backend/app.py`)
- [ ] Frontend server running (`npm start` in frontend/)
- [ ] Test anonymous chat flow
- [ ] Test admin login
- [ ] Create 2-3 demo cases
- [ ] Clear browser cache if needed
- [ ] Prepare talking points
- [ ] Have emergency contact numbers ready to customize

## 🎤 Suggested Talking Points

1. **Problem Statement**
   - GBV underreporting in universities
   - Fear of stigma and retaliation
   - Overwhelmed counselling services
   - Lack of reliable data

2. **Solution Overview**
   - Anonymous, 24/7 access
   - Intelligent triage
   - Reduced counsellor workload
   - Data-driven prevention

3. **Technical Innovation**
   - Modern tech stack
   - Scalable architecture
   - AI-ready design
   - Mobile-first approach

4. **Impact**
   - Increased reporting
   - Faster response times
   - Better resource allocation
   - Evidence-based policy

## 🔮 Future Enhancements

- Multi-language support (Shona, Ndebele)
- SMS/USSD integration
- WhatsApp chatbot
- Advanced AI (GPT-4 integration)
- Mobile native apps
- Integration with existing university systems
- Video counselling integration
- Automated follow-up reminders
- Peer support matching
- Resource library

## 📞 Support & Contact

For technical support or questions:
- Email: support@gzu.ac.zw
- Phone: +263-XXX-XXXX

## 📄 License

Copyright © 2026 Great Zimbabwe University. All rights reserved.

---

## 🎯 Demo Script for Presentation

### Opening (2 minutes)
"Today I'm presenting an intelligent GBV Hotline System designed specifically for university environments. This system addresses three critical challenges: underreporting due to fear and stigma, overwhelmed counselling services, and lack of reliable data for prevention strategies."

### User Journey Demo (5 minutes)
1. Show landing page
2. Click "Start Anonymous Chat"
3. Demonstrate natural conversation
4. Show risk assessment in action
5. Display voucher generation
6. Explain safety features

### Admin Panel Demo (5 minutes)
1. Login to dashboard
2. Show real-time statistics
3. Navigate through alerts
4. View case details
5. Update case status
6. Show data visualization

### Technical Architecture (3 minutes)
1. Explain backend API
2. Show database structure
3. Discuss scalability
4. Address security measures

### Impact & Future (2 minutes)
1. Expected outcomes
2. Scaling to other universities
3. Integration possibilities
4. Roadmap

### Q&A (3 minutes)
Prepare for questions on:
- Data protection compliance
- Costs and maintenance
- Training requirements
- Timeline for deployment

---

**Good luck with your presentation! 🎉**
