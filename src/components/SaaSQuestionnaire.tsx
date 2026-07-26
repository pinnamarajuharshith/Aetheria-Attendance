import React, { useState, useEffect } from 'react';

const QUESTIONS = [
  "What is the biggest challenge in managing your workforce today?",
  "Which new feature would save you the most time?",
  "How satisfied are you with the face scanner accuracy?",
  "Would you be interested in a unified payroll processing module?",
  "How can we improve the leave management workflow?"
];

export const SaaSQuestionnaire: React.FC<{ companyName: string, userEmail: string }> = ({ companyName, userEmail }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);

  useEffect(() => {
    let timer: NodeJS.Timeout;

    const checkSaaSStatus = async () => {
      try {
        const alreadySubmitted = localStorage.getItem('saas_question_submitted');
        if (alreadySubmitted) return;

        // Fetch from local mothership (or auth.aetheriatechnologies.com in prod)
        const res = await fetch('https://localhost:3000/api/saas-questionnaire-status');
        const data = await res.json();
        
        if (data.success && data.enabled) {
          timer = setTimeout(() => {
            setQuestion(QUESTIONS[Math.floor(Math.random() * QUESTIONS.length)]);
            setIsOpen(true);
          }, 5000);
        }
      } catch (e) {
        console.error('Failed to check SaaS status', e);
      }
    };

    checkSaaSStatus();

    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = async () => {
    if (!answer.trim()) return;
    setIsSubmitting(true);
    
    try {
      await fetch('https://localhost:3000/api/saas-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          company: companyName,
          email: userEmail,
          type: 'questionnaire',
          content: { question, answer }
        })
      });
      
      setHasSubmitted(true);
      localStorage.setItem('saas_question_submitted', 'true');
      setTimeout(() => setIsOpen(false), 2000);
    } catch (e) {
      console.error('Failed to submit SaaS feedback', e);
      // Fail silently to the user
      setHasSubmitted(true);
      setTimeout(() => setIsOpen(false), 2000);
    }
    
    setIsSubmitting(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-sm w-full animate-fade-in-up" style={{ animation: 'fadeUp 0.5s ease-out' }}>
      <div className="bg-white rounded-xl shadow-2xl border border-blue-100 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-4 text-white">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="font-bold text-sm uppercase tracking-wide opacity-90">Aetheria Feedback</h3>
              <p className="text-xs opacity-75 mt-1">Help shape the future of our SaaS</p>
            </div>
            <button onClick={() => setIsOpen(false)} className="opacity-70 hover:opacity-100 transition-opacity">
              ✕
            </button>
          </div>
        </div>
        
        <div className="p-5">
          {hasSubmitted ? (
            <div className="text-center py-4">
              <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-3 text-xl font-bold">✓</div>
              <p className="font-bold text-gray-800">Thank you!</p>
              <p className="text-sm text-gray-500 mt-1">Your feedback helps us build better tools.</p>
            </div>
          ) : (
            <>
              <p className="text-gray-800 font-medium mb-4 text-sm leading-relaxed">{question}</p>
              <textarea
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Your thoughts..."
                className="w-full h-24 p-3 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none mb-3"
              />
              <div className="flex justify-end">
                <button 
                  onClick={handleSubmit}
                  disabled={isSubmitting || !answer.trim()}
                  className="px-5 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? 'Sending...' : 'Submit Feedback'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}} />
    </div>
  );
};
