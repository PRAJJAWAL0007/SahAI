import { useState } from 'react';
import { Sparkles, Clipboard, Check, RefreshCw, AlertCircle, TrendingUp, HelpCircle } from 'lucide-react';

function TeacherDashboard() {
  // Inputs
  const [questions, setQuestions] = useState('');
  const [correctAnswers, setCorrectAnswers] = useState('');
  const [studentResponses, setStudentResponses] = useState('');
  
  // App States
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [analysisData, setAnalysisData] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);

  // Pre-fill button for testing
  const handleDemoFill = () => {
    setQuestions(
      "1. What is the powerhouse of the cell?\n" +
      "2. Which gas do plants absorb during photosynthesis?\n" +
      "3. What is the process by which water vapor turns into liquid water?"
    );
    setCorrectAnswers("Mitochondria, Carbon dioxide, Condensation");
    setStudentResponses(
      "Aarav: Mitochondria, Carbon dioxide, Condensation\n" +
      "Priya: Mitochondria, Oxygen, Condensation\n" +
      "Ishaan: Nucleus, Carbon dioxide, Evaporation\n" +
      "Ananya: Lysosome, Nitrogen, Precipitation"
    );
  };

  const handleAnalyse = async (e) => {
    e.preventDefault();
    if (!questions.trim() || !correctAnswers.trim() || !studentResponses.trim()) {
      setError("Please fill out all input fields before analysis.");
      return;
    }

    setLoading(true);
    setError(null);
    setAnalysisData(null);
    setShowFeedback(false);

    try {
      const response = await fetch('/api/teacher/analyse', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          questions,
          correctAnswers,
          studentResponses,
        }),
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(errText || 'Failed to analyze quiz data. Check that backend is running.');
      }

      const data = await response.json();
      setAnalysisData(data);
    } catch (err) {
      console.error(err);
      setError(err.message || 'An error occurred during gap analysis.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyFeedback = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => {
      setCopiedIndex(null);
    }, 2000);
  };

  const getScoreClass = (score) => {
    if (score > 75) return 'row-green';
    if (score >= 50) return 'row-yellow';
    return 'row-red';
  };

  const getScoreBadge = (score) => {
    if (score > 75) return <span className="badge badge-green">{score}%</span>;
    if (score >= 50) return <span className="badge badge-yellow">{score}%</span>;
    return <span className="badge badge-red">{score}%</span>;
  };

  return (
    <div className="teacher-dashboard">
      <div className="view-header">
        <h1 className="view-title">SahAI — Learning Gap Analyser</h1>
        <p className="view-subtitle">Pinpoint knowledge gaps instantly and generate personalized student correction keys using AI.</p>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 className="card-title" style={{ margin: 0 }}>
            <Sparkles size={20} style={{ color: 'var(--color-saffron)' }} />
            Quiz Data Entry
          </h2>
          <button 
            type="button" 
            className="btn btn-secondary" 
            onClick={handleDemoFill}
            style={{ width: 'auto', padding: '6px 12px', fontSize: '12px' }}
          >
            Load Sample Indian Science Quiz
          </button>
        </div>

        <form onSubmit={handleAnalyse}>
          <div className="form-group">
            <label className="form-label">Paste today's quiz questions (one per line):</label>
            <textarea
              className="form-textarea"
              placeholder="Example:&#10;1. Who is known as the Father of the Nation?&#10;2. What is the value of Pi to 2 decimal places?&#10;3. What state is famous for the Kathakali dance?"
              value={questions}
              onChange={(e) => setQuestions(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Correct Answers (comma separated):</label>
            <input
              type="text"
              className="form-input"
              placeholder="Example: Mahatma Gandhi, 3.14, Kerala"
              value={correctAnswers}
              onChange={(e) => setCorrectAnswers(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              Paste student answers in this format: <code>StudentName: Answer1, Answer2, Answer3...</code> (one per line):
            </label>
            <textarea
              className="form-textarea"
              placeholder="Example:&#10;Aarav: Mahatma Gandhi, 3.14, Kerala&#10;Priya: Mahatma Gandhi, 3.14, Karnataka&#10;Vihaan: Jawaharlal Nehru, 3.15, Kerala"
              value={studentResponses}
              onChange={(e) => setStudentResponses(e.target.value)}
              required
            />
          </div>

          {error && (
            <div style={{ color: 'var(--color-red-text)', backgroundColor: 'var(--color-red-bg)', border: '1px solid var(--color-red-border)', padding: '12px', borderRadius: '8px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? (
              <>
                <RefreshCw size={18} className="spinner" style={{ animation: 'spin 1s linear infinite', border: 'none', width: '18px', height: '18px', marginBottom: 0 }} />
                Analyzing Performance...
              </>
            ) : (
              'Analyse Gaps'
            )}
          </button>
        </form>
      </div>

      {loading && (
        <div className="card loading-container">
          <div className="spinner"></div>
          <p style={{ fontWeight: 600, color: 'var(--color-navy)' }}>Consulting SahAI Assistant...</p>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Identifying core curriculum weaknesses and personal tips...</p>
        </div>
      )}

      {analysisData && (
        <div className="results-area">
          <div className="card">
            <h2 className="card-title">
              <TrendingUp size={20} style={{ color: 'var(--color-navy)' }} />
              Classroom Gap Assessment
            </h2>
            
            <div className="table-container">
              <table className="gap-table">
                <thead>
                  <tr>
                    <th>Student Name</th>
                    <th>Score</th>
                    <th>Weak Topics</th>
                    <th>Suggested Action</th>
                  </tr>
                </thead>
                <tbody>
                  {analysisData.students?.map((student, idx) => (
                    <tr key={idx} className={getScoreClass(student.score)}>
                      <td style={{ fontWeight: 600 }}>{student.name}</td>
                      <td>{getScoreBadge(student.score)}</td>
                      <td>
                        {student.weakTopics && student.weakTopics.length > 0 ? (
                          student.weakTopics.map((topic, tIdx) => (
                            <span key={tIdx} className="topic-badge">{topic}</span>
                          ))
                        ) : (
                          <span style={{ fontSize: '12px', fontWeight: 500 }}>None! 🎉</span>
                        )}
                      </td>
                      <td style={{ fontSize: '13px', fontWeight: 500 }}>{student.suggestedAction}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {analysisData.classInsight && (
              <div className="card insight-card" style={{ boxShadow: 'none', margin: 0, padding: '16px' }}>
                <div style={{ fontWeight: 700, fontSize: '13px', color: 'var(--color-saffron)', textTransform: 'uppercase', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Sparkles size={14} />
                  Class Insight:
                </div>
                <p className="insight-text">{analysisData.classInsight}</p>
              </div>
            )}
            
            <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'center' }}>
              {!showFeedback && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowFeedback(true)}
                  style={{ width: 'auto' }}
                >
                  Generate Feedback Notes
                </button>
              )}
            </div>
          </div>

          {showFeedback && (
            <div className="card">
              <h2 className="card-title">
                <HelpCircle size={20} style={{ color: 'var(--color-navy)' }} />
                Personalized Student Feedback Cards
              </h2>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                One-line feedback messages customized for each student. Copy and share with them!
              </p>

              <div className="feedback-grid">
                {analysisData.students?.map((student, idx) => (
                  <div key={idx} className="feedback-card">
                    <div>
                      <div className="feedback-student">{student.name}</div>
                      <p className="feedback-note">"{student.feedbackNote || `Hey ${student.name}, great job! Focus on reviewing: ${student.weakTopics?.join(', ') || 'concepts'}.`}"</p>
                    </div>
                    <button
                      type="button"
                      className={`copy-button ${copiedIndex === idx ? 'copied' : ''}`}
                      onClick={() => handleCopyFeedback(student.feedbackNote, idx)}
                    >
                      {copiedIndex === idx ? (
                        <>
                          <Check size={14} />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Clipboard size={14} />
                          Copy Note
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default TeacherDashboard;
