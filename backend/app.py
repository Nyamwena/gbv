"""
GBV Hotline System - Backend API
Flask server with REST API endpoints
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime
import sqlite3
import json
import secrets
import string

app = Flask(__name__)
CORS(app)  # Enable CORS for React frontend

# Database connection helper
def get_db_connection():
    """Get database connection with timeout"""
    conn = sqlite3.connect('gbv_hotline.db', timeout=10.0, check_same_thread=False)
    conn.execute('PRAGMA journal_mode=WAL')  # Write-Ahead Logging for better concurrency
    return conn

# Database setup
def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Cases table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS cases (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id TEXT UNIQUE NOT NULL,
            timestamp TEXT NOT NULL,
            incident_type TEXT,
            timeframe TEXT,
            location_type TEXT,
            safety_status TEXT,
            risk_level TEXT,
            status TEXT DEFAULT 'OPEN',
            created_at TEXT NOT NULL,
            updated_at TEXT
        )
    ''')
    
    # Transcripts table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS transcripts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id TEXT NOT NULL,
            messages TEXT NOT NULL,
            saved_at TEXT NOT NULL,
            FOREIGN KEY (session_id) REFERENCES cases(session_id)
        )
    ''')
    
    # Alerts table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS alerts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id TEXT NOT NULL,
            risk_level TEXT NOT NULL,
            incident_type TEXT,
            urgency TEXT NOT NULL,
            status TEXT DEFAULT 'PENDING',
            assigned_counsellor TEXT,
            created_at TEXT NOT NULL,
            resolved_at TEXT,
            FOREIGN KEY (session_id) REFERENCES cases(session_id)
        )
    ''')
    
    # Statistics table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS statistics (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            date TEXT NOT NULL,
            incident_type TEXT,
            risk_level TEXT,
            location_type TEXT,
            timeframe TEXT,
            count INTEGER DEFAULT 1,
            created_at TEXT NOT NULL
        )
    ''')
    
    # Users table (for counsellor login)
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT NOT NULL,
            name TEXT,
            created_at TEXT NOT NULL
        )
    ''')
    
    # Insert demo admin user
    try:
        cursor.execute('''
            INSERT INTO users (username, password, role, name, created_at)
            VALUES (?, ?, ?, ?, ?)
        ''', ('admin', 'admin123', 'ADMIN', 'System Administrator', datetime.now().isoformat()))
    except:
        pass  # User already exists
    
    conn.commit()
    conn.close()

init_db()

# Helper functions
def generate_voucher():
    """Generate secure voucher number"""
    chars = string.ascii_uppercase + string.digits
    parts = [''.join(secrets.choice(chars) for _ in range(4)) for _ in range(3)]
    return '-'.join(parts)

def classify_incident_type(text):
    """Classify incident type from text"""
    text_lower = text.lower()
    
    # Check for non-substantive input first
    if len(text.strip()) < 3:
        return 'UNCLEAR'
    
    # Check if it's just repeated characters or numbers
    if len(set(text.strip())) <= 2:  # Only 1-2 unique characters
        return 'UNCLEAR'
    
    # Check for actual incident keywords
    if any(word in text_lower for word in ['rape', 'raped', 'assault', 'assaulted', 'attacked', 'forced', 'sexual']):
        return 'SEXUAL_ASSAULT'
    elif any(word in text_lower for word in ['harass', 'harassment', 'unwanted', 'inappropriate', 'touch', 'grope']):
        return 'HARASSMENT'
    elif any(word in text_lower for word in ['stalk', 'stalking', 'follow', 'following', 'watching']):
        return 'STALKING'
    elif any(word in text_lower for word in ['threat', 'threaten', 'intimidat', 'violent', 'violence', 'hurt', 'kill']):
        return 'THREATS_VIOLENCE'
    elif any(word in text_lower for word in ['relationship', 'partner', 'boyfriend', 'girlfriend', 'husband', 'wife', 'abuse']):
        return 'INTIMATE_PARTNER_VIOLENCE'
    elif any(word in text_lower for word in ['help', 'scared', 'afraid', 'unsafe', 'worried', 'concern']):
        return 'GENERAL_CONCERN'
    else:
        return 'UNCLEAR'

def is_substantive_response(text):
    """Check if the response is substantive enough to continue"""
    text = text.strip().lower()
    
    # Too short
    if len(text) < 2:
        return False
    
    # Just numbers or repeated characters
    if len(set(text)) <= 2:
        return False
    
    # Just spaces or punctuation
    if all(c in ' .,!?-_' for c in text):
        return False
    
    return True

def assess_risk(incident_data):
    """Calculate risk score and level"""
    score = 0
    
    # Incident type severity
    incident_scores = {
        'SEXUAL_ASSAULT': 40,
        'INTIMATE_PARTNER_VIOLENCE': 35,
        'STALKING': 30,
        'THREATS_VIOLENCE': 35,
        'HARASSMENT': 25,
        'OTHER': 20
    }
    score += incident_scores.get(incident_data.get('type', 'OTHER'), 20)
    
    # Timeframe urgency
    timeframe_scores = {
        'ONGOING': 25,
        'RECENT': 20,
        'PAST': 10
    }
    score += timeframe_scores.get(incident_data.get('timeframe', 'PAST'), 10)
    
    # Safety status
    safety_scores = {
        'IMMEDIATE_DANGER': 35,
        'AT_RISK': 25,
        'UNCERTAIN': 15,
        'CURRENTLY_SAFE': 5
    }
    score += safety_scores.get(incident_data.get('safety_status', 'UNCERTAIN'), 15)
    
    # Determine level
    if score >= 80:
        return {'level': 'EMERGENCY', 'score': score, 'urgency': 'IMMEDIATE'}
    elif score >= 60:
        return {'level': 'HIGH', 'score': score, 'urgency': 'URGENT'}
    elif score >= 40:
        return {'level': 'MEDIUM', 'score': score, 'urgency': 'STANDARD'}
    else:
        return {'level': 'LOW', 'score': score, 'urgency': 'ROUTINE'}

# API Routes

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'healthy', 'timestamp': datetime.now().isoformat()})

@app.route('/api/chat/start', methods=['POST'])
def start_session():
    """Start a new anonymous chat session"""
    voucher = generate_voucher()
    
    return jsonify({
        'session_id': voucher,
        'timestamp': datetime.now().isoformat(),
        'message': 'Session started successfully'
    })

@app.route('/api/chat/message', methods=['POST'])
def process_message():
    """Process chat message and return response"""
    data = request.json
    user_message = data.get('message', '')
    session_id = data.get('session_id')
    conversation_state = data.get('state', {})
    
    # Simple conversation logic (can be enhanced with AI)
    response = {
        'message': '',
        'data_collected': {},
        'next_state': conversation_state.get('current', 'WELCOME'),
        'assess_risk': False,
        'complete': False
    }
    
    current_state = conversation_state.get('current', 'WELCOME')
    
    # Check if response is substantive
    if current_state != 'WELCOME' and not is_substantive_response(user_message):
        response['message'] = "I'm here to listen. It's okay if you need time to gather your thoughts. When you're ready, please share what happened or how I can help you."
        response['next_state'] = current_state  # Stay in same state
        return jsonify(response)
    
    if current_state == 'WELCOME':
        if any(word in user_message.lower() for word in ['yes', 'yeah', 'sure', 'ok', 'okay', 'continue', 'y']):
            response['message'] = "Thank you for trusting us. Could you tell me what happened? You can describe it in your own words.\n\nSome people experience:\n• Unwanted sexual contact or assault\n• Sexual harassment or inappropriate behavior\n• Stalking or repeated unwanted contact\n• Threats or intimidation\n• Violence from a partner\n\nWhat brings you here today?"
            response['next_state'] = 'INCIDENT_TYPE'
        else:
            response['message'] = "That's completely okay. Would you like to continue? (yes/no)"
            
    elif current_state == 'INCIDENT_TYPE':
        incident_type = classify_incident_type(user_message)
        
        if incident_type == 'UNCLEAR':
            response['message'] = "I want to make sure I understand correctly. Could you tell me a bit more about what happened? For example:\n\n• What kind of incident was it?\n• When did it occur?\n• How are you feeling right now?\n\nTake your time, and share only what you're comfortable with."
            response['next_state'] = 'INCIDENT_TYPE'  # Stay in same state
        else:
            response['data_collected']['type'] = incident_type
            response['message'] = f"Thank you for sharing that with me. I understand this is difficult.\n\nTo better support you, could you tell me:\n• When did this happen? (recent/ongoing/past)\n• Are you currently safe?\n\nTake your time."
            response['next_state'] = 'INCIDENT_DETAILS'
        
    elif current_state == 'INCIDENT_DETAILS':
        # Extract timeframe
        text_lower = user_message.lower()
        
        # Check if response is meaningful
        if not any(word in text_lower for word in ['today', 'yesterday', 'recent', 'ongoing', 'past', 'ago', 'safe', 'unsafe', 'scared', 'okay', 'fine', 'home', 'now']):
            response['message'] = "I want to make sure you get the right support. Could you help me understand:\n\n• When did this happen? (Was it today, recently, or some time ago?)\n• Are you in a safe place right now?\n\nYour answers help me connect you with the right resources."
            response['next_state'] = 'INCIDENT_DETAILS'
        else:
            if any(word in text_lower for word in ['today', 'yesterday', 'recent', 'just', 'last night', 'this morning']):
                response['data_collected']['timeframe'] = 'RECENT'
            elif any(word in text_lower for word in ['ongoing', 'still', 'continues', 'keeps', 'always']):
                response['data_collected']['timeframe'] = 'ONGOING'
            else:
                response['data_collected']['timeframe'] = 'PAST'
                
            response['message'] = "Thank you. I want to make sure you're safe right now.\n\n• Are you currently in a safe place?\n• Is the person who harmed you nearby?\n• Do you need immediate help?"
            response['next_state'] = 'SAFETY_CHECK'
        
    elif current_state == 'SAFETY_CHECK':
        text_lower = user_message.lower()
        
        # Better safety assessment
        if any(word in text_lower for word in ['danger', 'unsafe', 'scared', 'afraid', 'threatened', 'help', 'emergency']):
            if any(word in text_lower for word in ['now', 'currently', 'right now', 'yes']):
                response['data_collected']['safety_status'] = 'IMMEDIATE_DANGER'
            else:
                response['data_collected']['safety_status'] = 'AT_RISK'
        elif any(word in text_lower for word in ['safe', 'okay', 'fine', 'home', 'away']):
            response['data_collected']['safety_status'] = 'CURRENTLY_SAFE'
        else:
            response['data_collected']['safety_status'] = 'UNCERTAIN'
            
        response['assess_risk'] = True
        response['message'] = "Your report has been recorded securely. Based on what you've shared, here are your options:\n\n1. Immediate Counselling\n2. Medical Support\n3. Legal Guidance\n4. Safety Planning\n\nA counsellor will contact you within 24 hours using your case voucher."
        response['next_state'] = 'SUPPORT_OPTIONS'
        
    elif current_state == 'SUPPORT_OPTIONS':
        response['message'] = "Thank you for trusting us with your story. Remember:\n• Your case voucher allows you to access support anytime\n• Support services are available 24/7\n\nYou've taken a brave step. Take care of yourself."
        response['complete'] = True
        response['next_state'] = 'COMPLETE'
    
    return jsonify(response)

@app.route('/api/case/submit', methods=['POST'])
def submit_case():
    """Submit complete case with risk assessment"""
    data = request.json
    session_id = data.get('session_id')
    incident_data = data.get('incident_data', {})
    messages = data.get('messages', [])
    
    # Assess risk
    risk_result = assess_risk(incident_data)
    
    # Save to database
    conn = get_db_connection()
    cursor = conn.cursor()
    
    timestamp = datetime.now().isoformat()
    
    # Check if case already exists
    cursor.execute('SELECT id FROM cases WHERE session_id = ?', (session_id,))
    existing_case = cursor.fetchone()
    
    if existing_case:
        # Case already submitted, just return success
        conn.close()
        return jsonify({
            'success': True,
            'session_id': session_id,
            'risk_level': risk_result['level'],
            'message': 'Case already submitted'
        })
    
    try:
        cursor.execute('''
            INSERT INTO cases (session_id, timestamp, incident_type, timeframe,
                             location_type, safety_status, risk_level, status, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            session_id,
            timestamp,
            incident_data.get('type'),
            incident_data.get('timeframe'),
            incident_data.get('location_type', 'CAMPUS'),
            incident_data.get('safety_status'),
            risk_result['level'],
            'OPEN',
            timestamp
        ))
        
        # Save transcript
        cursor.execute('''
            INSERT INTO transcripts (session_id, messages, saved_at)
            VALUES (?, ?, ?)
        ''', (session_id, json.dumps(messages), timestamp))
        
        # Create alert if high risk
        if risk_result['level'] in ['HIGH', 'EMERGENCY']:
            cursor.execute('''
                INSERT INTO alerts (session_id, risk_level, incident_type, urgency,
                                  status, created_at)
                VALUES (?, ?, ?, ?, ?, ?)
            ''', (
                session_id,
                risk_result['level'],
                incident_data.get('type'),
                risk_result['urgency'],
                'PENDING',
                timestamp
            ))
        
        # Update statistics
        date = datetime.now().date().isoformat()
        cursor.execute('''
            INSERT INTO statistics (date, incident_type, risk_level, location_type,
                                   timeframe, created_at)
            VALUES (?, ?, ?, ?, ?, ?)
        ''', (
            date,
            incident_data.get('type'),
            risk_result['level'],
            incident_data.get('location_type', 'CAMPUS'),
            incident_data.get('timeframe'),
            timestamp
        ))
        
        conn.commit()
        
        return jsonify({
            'success': True,
            'session_id': session_id,
            'risk_level': risk_result['level'],
            'message': 'Case submitted successfully'
        })
        
    except Exception as e:
        print(f"Error submitting case: {e}")
        if conn:
            conn.rollback()
        return jsonify({
            'success': False,
            'message': 'Error submitting case'
        }), 500
    finally:
        if conn:
            conn.close()

@app.route('/api/admin/login', methods=['POST'])
def admin_login():
    """Admin/counsellor login"""
    data = request.json
    username = data.get('username')
    password = data.get('password')
    
    conn = get_db_connection()
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    cursor.execute('SELECT * FROM users WHERE username = ? AND password = ?',
                  (username, password))
    user = cursor.fetchone()
    conn.close()
    
    if user:
        return jsonify({
            'success': True,
            'user': {
                'id': user['id'],
                'username': user['username'],
                'role': user['role'],
                'name': user['name']
            }
        })
    else:
        return jsonify({'success': False, 'message': 'Invalid credentials'}), 401

@app.route('/api/admin/alerts', methods=['GET'])
def get_alerts():
    """Get pending alerts"""
    conn = get_db_connection()
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    cursor.execute('''
        SELECT * FROM alerts 
        WHERE status = 'PENDING'
        ORDER BY created_at DESC
    ''')
    
    alerts = [dict(row) for row in cursor.fetchall()]
    conn.close()
    
    return jsonify(alerts)

@app.route('/api/admin/cases', methods=['GET'])
def get_cases():
    """Get all cases"""
    status = request.args.get('status', None)
    
    conn = get_db_connection()
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    if status:
        cursor.execute('SELECT * FROM cases WHERE status = ? ORDER BY created_at DESC',
                      (status,))
    else:
        cursor.execute('SELECT * FROM cases ORDER BY created_at DESC')
    
    cases = [dict(row) for row in cursor.fetchall()]
    conn.close()
    
    return jsonify(cases)

@app.route('/api/case/<session_id>/details', methods=['GET'])
def get_public_case_details(session_id):
    """Get case details for user with voucher (public access)"""
    conn = get_db_connection()
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    cursor.execute('SELECT * FROM cases WHERE session_id = ?', (session_id,))
    case = cursor.fetchone()
    
    if not case:
        conn.close()
        return jsonify({'error': 'Case not found'}), 404
    
    cursor.execute('SELECT * FROM transcripts WHERE session_id = ?', (session_id,))
    transcript = cursor.fetchone()
    
    conn.close()
    
    result = dict(case)
    if transcript:
        result['transcript'] = json.loads(transcript['messages'])
    
    return jsonify(result)

@app.route('/api/case/<session_id>/messages', methods=['GET'])
def get_case_messages(session_id):
    """Get messages for a case (for returning users)"""
    conn = get_db_connection()
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    cursor.execute('SELECT * FROM transcripts WHERE session_id = ?', (session_id,))
    transcript = cursor.fetchone()
    
    conn.close()
    
    if transcript:
        return jsonify({
            'messages': json.loads(transcript['messages']),
            'session_id': session_id
        })
    else:
        return jsonify({'error': 'Case not found'}), 404

@app.route('/api/admin/case/<session_id>', methods=['GET'])
def get_case_details(session_id):
    """Get case details by voucher"""
    conn = get_db_connection()
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    cursor.execute('SELECT * FROM cases WHERE session_id = ?', (session_id,))
    case = cursor.fetchone()
    
    if not case:
        conn.close()
        return jsonify({'error': 'Case not found'}), 404
    
    cursor.execute('SELECT * FROM transcripts WHERE session_id = ?', (session_id,))
    transcript = cursor.fetchone()
    
    conn.close()
    
    result = dict(case)
    if transcript:
        result['transcript'] = json.loads(transcript['messages'])
    
    return jsonify(result)

@app.route('/api/admin/case/<session_id>/update', methods=['PUT'])
def update_case(session_id):
    """Update case status"""
    data = request.json
    new_status = data.get('status')
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute('''
        UPDATE cases 
        SET status = ?, updated_at = ?
        WHERE session_id = ?
    ''', (new_status, datetime.now().isoformat(), session_id))
    
    conn.commit()
    conn.close()
    
    return jsonify({'success': True, 'message': 'Case updated'})

@app.route('/api/admin/case/<session_id>/message', methods=['POST'])
def send_counselor_message(session_id):
    """Send message from counselor to case"""
    data = request.json
    message = data.get('message')
    counselor_name = data.get('counselor_name', 'Counsellor')
    
    max_retries = 3
    retry_count = 0
    
    while retry_count < max_retries:
        conn = None
        try:
            conn = get_db_connection()
            cursor = conn.cursor()
            
            # Get existing transcript
            cursor.execute('SELECT messages FROM transcripts WHERE session_id = ?', (session_id,))
            transcript_row = cursor.fetchone()
            
            if transcript_row:
                messages = json.loads(transcript_row[0])
                
                # Add counselor message
                messages.append({
                    'role': 'counselor',
                    'content': message,
                    'counselor': counselor_name,
                    'timestamp': datetime.now().isoformat()
                })
                
                # Update transcript
                cursor.execute('''
                    UPDATE transcripts 
                    SET messages = ?, saved_at = ?
                    WHERE session_id = ?
                ''', (json.dumps(messages), datetime.now().isoformat(), session_id))
                
                conn.commit()
                return jsonify({'success': True, 'message': 'Message sent'})
            else:
                return jsonify({'success': False, 'message': 'Case not found'}), 404
                
        except sqlite3.OperationalError as e:
            if 'locked' in str(e).lower() and retry_count < max_retries - 1:
                retry_count += 1
                if conn:
                    conn.close()
                    conn = None
                import time
                time.sleep(0.5)  # Wait before retry
                continue
            else:
                print(f"Database error after {retry_count + 1} retries: {e}")
                if conn:
                    conn.rollback()
                return jsonify({'success': False, 'message': 'Database temporarily unavailable. Please try again.'}), 503
        except Exception as e:
            print(f"Unexpected error: {e}")
            if conn:
                conn.rollback()
            return jsonify({'success': False, 'message': 'An error occurred'}), 500
        finally:
            if conn:
                conn.close()
    
    return jsonify({'success': False, 'message': 'Database busy. Please try again.'}), 503

@app.route('/api/admin/statistics', methods=['GET'])
def get_statistics():
    """Get dashboard statistics"""
    conn = get_db_connection()
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    # Total cases
    cursor.execute('SELECT COUNT(*) as total FROM cases')
    total_cases = cursor.fetchone()['total']
    
    # Pending alerts
    cursor.execute('SELECT COUNT(*) as total FROM alerts WHERE status = "PENDING"')
    pending_alerts = cursor.fetchone()['total']
    
    # Cases by risk level
    cursor.execute('''
        SELECT risk_level, COUNT(*) as count 
        FROM cases 
        GROUP BY risk_level
    ''')
    risk_distribution = {row['risk_level']: row['count'] for row in cursor.fetchall()}
    
    # Cases by type
    cursor.execute('''
        SELECT incident_type, COUNT(*) as count 
        FROM cases 
        GROUP BY incident_type
    ''')
    type_distribution = {row['incident_type']: row['count'] for row in cursor.fetchall()}
    
    # Recent cases (last 7 days)
    cursor.execute('''
        SELECT COUNT(*) as count
        FROM cases
        WHERE date(created_at) >= date('now', '-7 days')
    ''')
    recent_cases = cursor.fetchone()['count']
    
    conn.close()
    
    return jsonify({
        'total_cases': total_cases,
        'pending_alerts': pending_alerts,
        'recent_cases': recent_cases,
        'risk_distribution': risk_distribution,
        'type_distribution': type_distribution
    })

@app.route('/api/admin/export/csv', methods=['GET'])
def export_statistics():
    """Export anonymized statistics to CSV"""
    import csv
    import io
    
    conn = get_db_connection()
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    cursor.execute('SELECT * FROM statistics ORDER BY date DESC')
    rows = cursor.fetchall()
    conn.close()
    
    if not rows:
        return jsonify({'error': 'No data to export'}), 404
    
    # Create CSV in memory
    output = io.StringIO()
    writer = csv.DictWriter(output, fieldnames=rows[0].keys())
    writer.writeheader()
    writer.writerows([dict(row) for row in rows])
    
    # Create response with CSV
    from flask import make_response
    response = make_response(output.getvalue())
    response.headers['Content-Type'] = 'text/csv'
    response.headers['Content-Disposition'] = f'attachment; filename=gbv_statistics_{datetime.now().strftime("%Y%m%d")}.csv'
    
    return response

if __name__ == '__main__':
    print("🚀 GBV Hotline System - Backend API")
    print("📍 Running on http://localhost:5000")
    # print("🔒 Admin credentials: admin / admin123")
    app.run(debug=True, host='0.0.0.0', port=5000)
