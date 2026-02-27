# GBV Hotline System - Architecture Diagram

## System Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         USER INTERFACES                              │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌──────────────────────┐         ┌──────────────────────┐         │
│  │   Student Portal     │         │   Admin Dashboard    │         │
│  │                      │         │                      │         │
│  │  • Anonymous Chat    │         │  • Real-time Alerts  │         │
│  │  • Case Voucher      │         │  • Case Management   │         │
│  │  • Resources         │         │  • Statistics        │         │
│  │  • Quick Exit        │         │  • Data Export       │         │
│  └──────────────────────┘         └──────────────────────┘         │
│           │                                    │                     │
│           └────────────────┬───────────────────┘                     │
│                           │                                          │
└───────────────────────────┼──────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      REACT FRONTEND                                  │
│                    (Port 3000)                                       │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  Components:                                                         │
│  ├─ HomePage.js          → Landing page with info                   │
│  ├─ ChatPage.js          → Anonymous chat interface                 │
│  ├─ AdminLogin.js        → Secure authentication                    │
│  └─ AdminDashboard.js    → Complete admin panel                     │
│                                                                       │
│  Services:                                                           │
│  └─ apiService.js        → REST API communication                   │
│                                                                       │
└───────────────────────────┬─────────────────────────────────────────┘
                            │
                            │ HTTPS/REST API
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    FLASK BACKEND API                                 │
│                      (Port 5000)                                     │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  Endpoints:                                                          │
│  ├─ /api/chat/start           → Initialize session                  │
│  ├─ /api/chat/message         → Process messages                    │
│  ├─ /api/case/submit          → Submit case                         │
│  ├─ /api/admin/login          → Authentication                      │
│  ├─ /api/admin/alerts         → Get alerts                          │
│  ├─ /api/admin/cases          → Case management                     │
│  └─ /api/admin/statistics     → Get statistics                      │
│                                                                       │
│  Core Modules:                                                       │
│  ├─ Conversation Engine       → Manages chat flow                   │
│  ├─ Risk Assessor            → Calculates severity                  │
│  ├─ Case Manager             → Handles case lifecycle               │
│  └─ Security Module          → Anonymization & encryption           │
│                                                                       │
└───────────────────────────┬─────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    DATABASE LAYER                                    │
│                   SQLite (Upgradeable)                              │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  Tables:                                                             │
│  ├─ cases              → Case metadata (anonymized)                 │
│  ├─ transcripts        → Conversation history (encrypted)           │
│  ├─ alerts             → Counsellor notifications                   │
│  ├─ statistics         → Aggregated analytics                       │
│  └─ users              → Admin authentication                       │
│                                                                       │
└─────────────────────────────────────────────────────────────────────┘
```

## Data Flow Diagram

```
Student Reports Incident
        │
        ▼
┌──────────────────┐
│ Anonymous Chat   │
│ • No login       │
│ • Voucher ID     │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ Conversation     │
│ Processing       │
│ • Trauma-informed│
│ • Data collection│
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ Risk Assessment  │
│ • Severity calc  │
│ • Auto-escalation│
└────────┬─────────┘
         │
         ├──────────────────┐
         │                  │
         ▼                  ▼
┌──────────────┐   ┌────────────────┐
│ Low/Medium   │   │ High/Emergency │
│ Risk         │   │ Risk           │
└────────┬─────┘   └────────┬───────┘
         │                  │
         │                  ▼
         │         ┌────────────────┐
         │         │ Alert Created  │
         │         │ • Notify staff │
         │         └────────┬───────┘
         │                  │
         └────────┬─────────┘
                  │
                  ▼
         ┌────────────────┐
         │ Case Stored    │
         │ • Anonymized   │
         │ • Encrypted    │
         └────────┬───────┘
                  │
                  ▼
         ┌────────────────┐
         │ Counsellor     │
         │ Reviews Case   │
         └────────┬───────┘
                  │
                  ▼
         ┌────────────────┐
         │ Follow-up &    │
         │ Support        │
         └────────────────┘
```

## Security Architecture

```
┌─────────────────────────────────────────────┐
│          Security Layers                     │
├─────────────────────────────────────────────┤
│                                              │
│  Layer 1: Network Security                  │
│  ├─ HTTPS/TLS encryption                    │
│  ├─ CORS protection                         │
│  └─ Rate limiting                           │
│                                              │
│  Layer 2: Application Security              │
│  ├─ Input validation                        │
│  ├─ SQL injection prevention                │
│  ├─ XSS protection                          │
│  └─ CSRF tokens                             │
│                                              │
│  Layer 3: Data Security                     │
│  ├─ Anonymization at source                 │
│  ├─ No PII collection                       │
│  ├─ Database encryption                     │
│  └─ Secure voucher generation               │
│                                              │
│  Layer 4: Access Control                    │
│  ├─ Role-based permissions                  │
│  ├─ Session management                      │
│  ├─ Authentication tokens                   │
│  └─ Audit logging                           │
│                                              │
└─────────────────────────────────────────────┘
```

## Deployment Architecture

```
┌────────────────────────────────────────────────────────┐
│                    PRODUCTION                           │
├────────────────────────────────────────────────────────┤
│                                                         │
│  ┌──────────────┐      ┌──────────────┐              │
│  │   Load       │      │   CDN        │              │
│  │   Balancer   │      │   (Static)   │              │
│  └──────┬───────┘      └──────────────┘              │
│         │                                              │
│         ├─────────────┬─────────────┐                │
│         ▼             ▼             ▼                 │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐           │
│  │ Frontend │  │ Frontend │  │ Frontend │           │
│  │ Instance │  │ Instance │  │ Instance │           │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘           │
│       │             │             │                   │
│       └─────────────┼─────────────┘                  │
│                     │                                 │
│                     ▼                                 │
│              ┌──────────┐                            │
│              │ API      │                            │
│              │ Gateway  │                            │
│              └────┬─────┘                            │
│                   │                                   │
│         ┌─────────┼─────────┐                        │
│         ▼         ▼         ▼                         │
│  ┌──────────┬──────────┬──────────┐                 │
│  │ Backend  │ Backend  │ Backend  │                 │
│  │ Instance │ Instance │ Instance │                 │
│  └────┬─────┴────┬─────┴────┬─────┘                 │
│       │          │          │                        │
│       └──────────┼──────────┘                        │
│                  │                                    │
│                  ▼                                    │
│           ┌──────────────┐                           │
│           │  PostgreSQL  │                           │
│           │  (Primary)   │                           │
│           └──────┬───────┘                           │
│                  │                                    │
│                  ▼                                    │
│           ┌──────────────┐                           │
│           │  PostgreSQL  │                           │
│           │  (Replica)   │                           │
│           └──────────────┘                           │
│                                                       │
│  ┌────────────────────────────────────────┐         │
│  │        Monitoring & Logging             │         │
│  │  • Application logs                     │         │
│  │  • Error tracking                       │         │
│  │  • Performance metrics                  │         │
│  │  • Security alerts                      │         │
│  └────────────────────────────────────────┘         │
│                                                       │
└───────────────────────────────────────────────────────┘
```

## Technology Stack Summary

```
Frontend:
├─ React 18
├─ Modern CSS3
├─ Responsive Design
└─ Progressive Web App Ready

Backend:
├─ Python 3.8+
├─ Flask Web Framework
├─ SQLite/PostgreSQL
└─ RESTful API

Security:
├─ HTTPS/TLS
├─ Data Encryption
├─ Anonymization
└─ CORS Protection

Infrastructure:
├─ Cloud Hosting (AWS/Azure/GCP)
├─ Load Balancing
├─ Auto-scaling
└─ Backup & Recovery
```

## Future Enhancements

```
Phase 2:
├─ AI Integration (GPT-4)
├─ Multi-language Support
├─ SMS/USSD Integration
└─ WhatsApp Bot

Phase 3:
├─ Mobile Native Apps
├─ Video Counselling
├─ Peer Support Network
└─ Resource Library

Phase 4:
├─ Multi-university Platform
├─ National GBV Data Hub
├─ Policy Recommendation Engine
└─ Research Analytics
```
