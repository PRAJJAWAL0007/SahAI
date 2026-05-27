import { useState } from 'react';
import TeacherDashboard from './components/TeacherDashboard';
import StudentCoPilot from './components/StudentCoPilot';
import { BookOpen, GraduationCap } from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState('teacher'); // 'teacher' or 'student'

  return (
    <div id="root">
      {/* Navigation Header */}
      <nav className="navbar">
        <div className="container nav-container">
          <div className="logo-section">
            <div className="logo-icon">S</div>
            <span className="logo-text">SahAI</span>
            <span className="logo-badge">Co-Pilot</span>
          </div>

          <div className="nav-tabs">
            <button
              className={`nav-tab ${activeTab === 'teacher' ? 'active' : ''}`}
              onClick={() => setActiveTab('teacher')}
              aria-label="Switch to Teacher View"
            >
              <GraduationCap size={18} />
              Teacher View
            </button>
            <button
              className={`nav-tab ${activeTab === 'student' ? 'active' : ''}`}
              onClick={() => setActiveTab('student')}
              aria-label="Switch to Student View"
            >
              <BookOpen size={18} />
              Student View
            </button>
          </div>
        </div>
      </nav>

      {/* Main View Area */}
      <main className="main-content">
        <div className="container">
          {activeTab === 'teacher' ? <TeacherDashboard /> : <StudentCoPilot />}
        </div>
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="container footer-content">
          <div>SahAI — Empowering Educators and Learners across India</div>
          <div className="footer-credit">Built for Wadhwani AI SahAI Hackathon 2026 ⚡</div>
        </div>
      </footer>
    </div>
  );
}

export default App;
