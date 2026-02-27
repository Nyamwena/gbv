# 🚀 QUICK START GUIDE - GBV Hotline System

## For Your Presentation Demo

### ⚡ Super Fast Setup (5 minutes)

#### Option 1: Automated Setup (Recommended)

**On Mac/Linux:**
```bash
cd gbv-hotline-system
chmod +x start.sh
./start.sh
```

**On Windows:**
```cmd
cd gbv-hotline-system
start.bat
```

This will:
- Install all dependencies
- Start backend server (port 5000)
- Start frontend server (port 3000)
- Open browser automatically

---

#### Option 2: Manual Setup

**Step 1: Start Backend**
```bash
cd gbv-hotline-system/backend
pip install -r requirements.txt
python app.py
```
✅ Backend will run on http://localhost:5000

**Step 2: Start Frontend (New Terminal)**
```bash
cd gbv-hotline-system/frontend
npm install
npm start
```
✅ Frontend will open at http://localhost:3000

---

## 📱 Demo URLs

Once running, access:

- **Landing Page:** http://localhost:3000
- **Admin Login:** http://localhost:3000 (click "Counsellor Login")
- **API Docs:** http://localhost:5000/api/health

---

## 🔐 Login Credentials

**Admin Dashboard:**
- Username: `admin`
- Password: `admin123`

---

## 🎬 5-Minute Demo Script

### 1. Student Experience (2 min)
1. Open http://localhost:3000
2. Click "Start Anonymous Chat"
3. Type: "I was sexually assaulted yesterday"
4. Continue conversation naturally
5. Show case voucher at end

### 2. Admin Dashboard (3 min)
1. Click "Counsellor Login"
2. Login with admin/admin123
3. Show dashboard statistics
4. Click "Alerts" - see the new case
5. View case details with transcript
6. Update status to "In Progress"

---

## ✨ Key Features to Highlight

### Student Side:
✅ Completely anonymous (no login)
✅ Trauma-informed conversation
✅ Secure case voucher
✅ 24/7 availability
✅ Quick exit button

### Admin Side:
✅ Real-time alerts
✅ Risk-based prioritization
✅ Complete case management
✅ Searchable case database
✅ Statistical dashboards
✅ Data export capabilities

---

## 🛠️ Troubleshooting

### Backend won't start?
```bash
# Check if port 5000 is in use
lsof -i :5000
# If yes, kill the process or change port in app.py
```

### Frontend won't start?
```bash
# Clear npm cache
npm cache clean --force
# Reinstall
rm -rf node_modules package-lock.json
npm install
```

### Can't access localhost?
- Check firewall settings
- Try 127.0.0.1:3000 instead
- Restart both servers

### Database issues?
```bash
# Delete and recreate database
cd backend
rm gbv_hotline.db
python app.py  # Will auto-create new database
```

---

## 📊 Sample Data

The system starts empty. Create demo cases by:

1. Use anonymous chat to create 3-4 varied cases:
   - Sexual assault (high risk)
   - Harassment (medium risk)
   - Stalking (medium risk)
   - General inquiry (low risk)

2. This populates the admin dashboard with realistic data

---

## 🎯 Presentation Tips

**Before Starting:**
- Test everything once
- Have backup slides ready
- Know your login credentials
- Clear browser history
- Prepare for Q&A

**During Demo:**
- Narrate your actions
- Highlight anonymity features
- Show risk assessment in action
- Demonstrate counsellor workflow
- Point out data privacy

**After Demo:**
- Share credentials for testing
- Provide documentation
- Answer questions
- Schedule follow-up

---

## 📁 Project Structure

```
gbv-hotline-system/
├── backend/
│   ├── app.py                 # Flask API server
│   └── requirements.txt       # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── pages/            # React pages
│   │   ├── services/         # API calls
│   │   └── App.js            # Main app
│   └── package.json          # Node dependencies
├── README.md                  # Full documentation
├── PRESENTATION_GUIDE.md      # Detailed demo walkthrough
├── start.sh                   # Mac/Linux startup
└── start.bat                  # Windows startup
```

---

## 🔄 After Presentation

### To restart:
1. Stop servers (Ctrl+C)
2. Run start script again

### To reset demo:
```bash
cd backend
rm gbv_hotline.db  # Deletes all cases
python app.py      # Creates fresh database
```

### To deploy:
See README.md for production deployment guide

---

## 💡 Pro Tips

1. **Create realistic demo data** before presenting
2. **Practice the flow** 2-3 times
3. **Have WiFi backup** (mobile hotspot)
4. **Test on presentation laptop** beforehand
5. **Bring printed screenshots** as backup
6. **Know the statistics** in your presentation guide
7. **Be ready to explain** any technical question
8. **Show confidence** in the solution

---

## 📞 Need Help?

If something goes wrong during setup:

1. Check the README.md for detailed instructions
2. Review PRESENTATION_GUIDE.md for demo script
3. Check console for error messages
4. Verify Python 3.8+ and Node 14+ installed
5. Ensure no other apps using ports 3000/5000

---

## ✅ Pre-Presentation Checklist

- [ ] Backend starts without errors
- [ ] Frontend loads at localhost:3000
- [ ] Can create anonymous chat
- [ ] Admin login works
- [ ] Created 2-3 demo cases
- [ ] Dashboard shows statistics
- [ ] Can view case details
- [ ] All navigation works
- [ ] Laptop fully charged
- [ ] Have backup plan

---

## 🎉 You're Ready!

Your GBV Hotline System is:
- ✅ Professional and polished
- ✅ Fully functional
- ✅ Demo-ready
- ✅ Scalable for production
- ✅ Privacy-compliant

**Go make an impact! Good luck with your presentation! 🚀**

---

**Questions?** Review the full PRESENTATION_GUIDE.md for detailed walkthrough.
