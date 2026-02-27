import React, { useState } from 'react';
import './HomePage.css';

const HomePage = ({ onNavigate }) => {
  const [showTrackCase, setShowTrackCase] = useState(false);
  const [voucherInput, setVoucherInput] = useState('');

  const handleTrackCase = () => {
    if (voucherInput.trim()) {
      // Store in both localStorage AND sessionStorage for redundancy
      const voucher = voucherInput.trim();
      localStorage.setItem('continueVoucher', voucher);
      sessionStorage.setItem('continueVoucher', voucher);
      console.log('Tracking case with voucher:', voucher);
      
      // Small delay to ensure storage is set
      setTimeout(() => {
        onNavigate('chat');
      }, 100);
    } else {
      alert('Please enter your case voucher number');
    }
  };

  return (
    <div className="home-page">
      {/* Navigation */}
      <nav className="navbar">
        <div className="nav-container">
          <div className="nav-logo">
            <span className="logo-icon">🛡️</span>
            <span className="logo-text">GBV Hotline</span>
          </div>
          <div className="nav-links">
            <button className="nav-link" onClick={() => onNavigate('home')}>Home</button>
            <button className="nav-link" onClick={() => onNavigate('admin-login')}>
              Counsellor Login
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1 className="hero-title">
            You Are Not Alone
          </h1>
          <p className="hero-subtitle">
            Anonymous, confidential, and safe support available 24/7
          </p>
          <p className="hero-description">
            This is a secure space where you can report gender-based violence incidents,
            receive immediate support, and access professional counselling services—completely anonymously.
          </p>
          <div className="hero-buttons">
            <button 
              className="btn btn-primary btn-large"
              onClick={() => onNavigate('chat')}
            >
              Start Anonymous Chat
            </button>
            <button 
              className="btn btn-secondary btn-large"
              onClick={() => setShowTrackCase(!showTrackCase)}
            >
              Track My Case
            </button>
          </div>

          {showTrackCase && (
            <div className="track-case-box">
              <h3>Track Your Case</h3>
              <p>Enter your case voucher number to check status and continue support</p>
              <div className="track-case-input">
                <input
                  type="text"
                  placeholder="e.g., R1P2-LLI7-C9HT"
                  value={voucherInput}
                  onChange={(e) => setVoucherInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleTrackCase()}
                />
                <button onClick={handleTrackCase}>Continue</button>
              </div>
            </div>
          )}
          
          <div className="hero-assurance">
            <div className="assurance-item">
              <span className="assurance-icon">🔒</span>
              <span>100% Anonymous</span>
            </div>
            <div className="assurance-item">
              <span className="assurance-icon">🕐</span>
              <span>24/7 Available</span>
            </div>
            <div className="assurance-item">
              <span className="assurance-icon">🤝</span>
              <span>Professional Support</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="features-container">
          <h2 className="section-title">How We Support You</h2>
          
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">💬</div>
              <h3>Anonymous Reporting</h3>
              <p>
                Report incidents without revealing your identity. No login required.
                You'll receive a secure case voucher to track your case.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">🎯</div>
              <h3>Intelligent Assessment</h3>
              <p>
                Our system automatically assesses the severity of your case and
                prioritizes urgent situations for immediate counsellor attention.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">👥</div>
              <h3>Professional Counselling</h3>
              <p>
                Trained counsellors will follow up on your case within 24 hours.
                High-risk cases receive immediate attention.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">🔐</div>
              <h3>Complete Confidentiality</h3>
              <p>
                Your data is encrypted and anonymized. We comply with all data
                protection regulations to ensure your privacy.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h3>Safe Data Collection</h3>
              <p>
                Anonymized data helps the university understand and prevent GBV
                on campus without compromising individual privacy.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">🆘</div>
              <h3>Emergency Support</h3>
              <p>
                Immediate danger situations are escalated instantly to emergency
                services and campus security.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Emergency Contacts */}
      <section className="emergency-section">
        <div className="emergency-container">
          <h2 className="section-title emergency-title">Emergency Contacts</h2>
          <p className="emergency-subtitle">
            If you are in immediate danger, please contact:
          </p>
          
          <div className="emergency-grid">
            <div className="emergency-card">
              <div className="emergency-icon">🚨</div>
              <h4>Police Emergency</h4>
              <p className="emergency-number">999</p>
            </div>

            <div className="emergency-card">
              <div className="emergency-icon">🏥</div>
              <h4>Campus Security</h4>
              <p className="emergency-number">+263-XXX-XXXX</p>
            </div>

            <div className="emergency-card">
              <div className="emergency-icon">📞</div>
              <h4>National GBV Hotline</h4>
              <p className="emergency-number">+263-XXX-XXXX</p>
            </div>

            <div className="emergency-card">
              <div className="emergency-icon">💚</div>
              <h4>Student Counselling</h4>
              <p className="emergency-number">counselling@gzu.ac.zw</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-section">
            <h4>About</h4>
            <p>
              The GBV Hotline System provides anonymous, trauma-informed support
              for survivors of gender-based violence at Great Zimbabwe University.
            </p>
          </div>
          <div className="footer-section">
            <h4>Resources</h4>
            <ul>
              <li>Crisis Support</li>
              <li>Legal Assistance</li>
              <li>Medical Services</li>
              <li>Mental Health</li>
            </ul>
          </div>
          <div className="footer-section">
            <h4>Contact</h4>
            <p>Email: support@gzu.ac.zw</p>
            <p>Campus: Great Zimbabwe University</p>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2026 GBV Hotline System. All rights reserved.</p>
          <p>Your safety and privacy are our priority.</p>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
