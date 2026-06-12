import React from 'react';
import './EnrollmentModal.css';

const EnrollmentModal = ({ isOpen, onClose, onSelectPurpose }) => {
  if (!isOpen) {
    return null;
  }

  const handlePurposeSelection = (purpose) => {
    onSelectPurpose(purpose);
    onClose(); 
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>Why are you taking this course?</h2>
        <div className="options">
          <button onClick={() => handlePurposeSelection('Skill Improvement')}>Skill Improvement</button>
          <button onClick={() => handlePurposeSelection('Certification Preparation')}>Certification Preparation</button>
          <button onClick={() => handlePurposeSelection('1-Hour Daily Learning')}>1-Hour Daily Learning</button>
          <button onClick={() => handlePurposeSelection('Job Preparation')}>Job Preparation</button>
        </div>
        <button className="close-btn" onClick={onClose}>Close</button>
      </div>
    </div>
  );
};

export default EnrollmentModal;
