import React, { useState } from 'react';
import './AssessmentModal.css';

const AssessmentModal = ({ isOpen, onClose, questions, onComplete }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);

  if (!isOpen) return null;

  const handleAnswerSelection = (option) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [currentQuestionIndex]: option,
    });
  };

  const handleSubmit = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      let finalScore = 0;
      for (let i = 0; i < questions.length; i++) {
        if (selectedAnswers[i] === questions[i].answer) {
          finalScore++;
        }
      }
      const calculatedScore = (finalScore / questions.length) * 100;
      setScore(calculatedScore);
      setShowResults(true);
    }
  };

  const handleClose = () => {
    const isPassed = score >= 70;
    onComplete(isPassed);
    onClose();
  };

  return (
    <div className="assessment-modal-overlay">
      <div className="assessment-modal-content">
        {showResults ? (
          <div>
            <h2>Assessment Results</h2>
            <p>Your score: {score.toFixed(2)}%</p>
            {score >= 70 ? (
              <p>Congratulations! You have passed the assessment.</p>
            ) : (
              <p>You did not pass the assessment. Please review the material and try again.</p>
            )}
            <button onClick={handleClose}>Close</button>
          </div>
        ) : (
          <div>
            <h2>{questions[currentQuestionIndex].question}</h2>
            <div className="options">
              {questions[currentQuestionIndex].options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswerSelection(option)}
                  className={selectedAnswers[currentQuestionIndex] === option ? 'selected' : ''}
                >
                  {option}
                </button>
              ))}
            </div>
            <button onClick={handleSubmit}>
              {currentQuestionIndex < questions.length - 1 ? 'Next' : 'Submit'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AssessmentModal;
