import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import YouTube from "react-youtube";

import courses from "../Data/CourseData";
import { generatePersonalizedRoadmap } from "../utils/roadmapGenerator";
import AssessmentModal from "./AssessmentModal";
import assessmentQuestions from "../Data/assessmentQuestions";
import "./Roadmap.css";

const YouTubeComponent = typeof YouTube === "function" ? YouTube : (YouTube.default || YouTube);

function Roadmap() {
  const { id } = useParams();
  const navigate = useNavigate();

  const course = courses.find((item) => item.id === Number(id));

  const [roadmap, setRoadmap] = useState([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(null);
  const [watchedSteps, setWatchedSteps] = useState([]);
  const [videoStarted, setVideoStarted] = useState(false);
  const [learningGoal, setLearningGoal] = useState("");
  const [videoError, setVideoError] = useState(false);
  const [isAssessmentModalOpen, setIsAssessmentModalOpen] = useState(false);
  const [assessmentModuleIndex, setAssessmentModuleIndex] = useState(null);

  useEffect(() => {
    const loadRoadmap = async () => {
      const enrolledCourses = JSON.parse(localStorage.getItem("enrolledCourses")) || [];
      const saved = enrolledCourses.find((c) => c.id == id);

      if (!saved) return;

      setLearningGoal(saved.learningGoal || "");
      setWatchedSteps(saved.watchedSteps || []);

      let savedRoadmap = saved.roadmap;

      if (!Array.isArray(savedRoadmap) || savedRoadmap.length === 0) {
        savedRoadmap = await generatePersonalizedRoadmap(
          Number(id),
          saved.learningGoal || "Skill Improvement"
        );
        const updatedEnrolled = enrolledCourses.map((c) =>
          c.id == id ? { ...c, roadmap: savedRoadmap } : c
        );
        localStorage.setItem("enrolledCourses", JSON.stringify(updatedEnrolled));
      }

      setRoadmap(Array.isArray(savedRoadmap) ? savedRoadmap : []);
    };

    loadRoadmap();
  }, [id]);

  useEffect(() => {
    setVideoError(false);
  }, [currentStepIndex]);

  const updateProgress = (newWatched, index) => {
    const enrolledCourses = JSON.parse(localStorage.getItem("enrolledCourses")) || [];
    const updated = enrolledCourses.map((c) => {
      if (c.id == id) {
        const currentCompleted = roadmap.filter((step) => newWatched.includes(step.id)).length;
        const newProgress = roadmap.length > 0 ? Math.round((currentCompleted / roadmap.length) * 100) : 0;
        return {
          ...c,
          watchedSteps: newWatched,
          currentStepIndex: index !== null ? index : c.currentStepIndex,
          progress: newProgress,
        };
      }
      return c;
    });
    localStorage.setItem("enrolledCourses", JSON.stringify(updated));
  };

  const handleModuleCompletion = (stepIndex) => {
    const stepId = roadmap[stepIndex].id;
    if (watchedSteps.includes(stepId)) return; // Already completed

    if (assessmentQuestions[course.id] && assessmentQuestions[course.id].length > 0) {
      setAssessmentModuleIndex(stepIndex);
      setIsAssessmentModalOpen(true);
    } else {
      const newWatched = [...watchedSteps, stepId];
      setWatchedSteps(newWatched);
      updateProgress(newWatched, stepIndex);
    }
  };

  const handleAssessmentComplete = (isPassed) => {
    setIsAssessmentModalOpen(false);
    if (assessmentModuleIndex === null) return;

    if (isPassed) {
      const stepId = roadmap[assessmentModuleIndex].id;
      if (!watchedSteps.includes(stepId)) {
        const newWatched = [...watchedSteps, stepId];
        setWatchedSteps(newWatched);
        updateProgress(newWatched, assessmentModuleIndex);
      }
    } else {
      alert("Assessment failed. Please review the module and try again.");
    }
    setAssessmentModuleIndex(null);
  };

  const isModuleLocked = (index) => {
    if (index === 0) return false;
    const previousStep = roadmap[index - 1];
    return !watchedSteps.includes(previousStep.id);
  };

  const handleStepClick = (index) => {
    if (isModuleLocked(index)) {
      alert("Please complete the previous modules to unlock this one.");
      return;
    }
    if (!roadmap[index]) return;
    setCurrentStepIndex(index);
    setVideoStarted(true);
    updateProgress(watchedSteps, index);
  };

  if (!course) return <div>Loading...</div>;
  if (roadmap.length === 0) return <div>Generating roadmap...</div>;

  const completedCount = roadmap.filter((step) => watchedSteps.includes(step.id)).length;
  const progress = roadmap.length > 0 ? Math.round((completedCount / roadmap.length) * 100) : 0;
  const isCourseCompleted = completedCount === roadmap.length;

  const currentStep = currentStepIndex !== null ? roadmap[currentStepIndex] : null;
  const currentVideoId = currentStep?.video || "dQw4w9WgXcQ";

  const onPlayerStateChange = (event) => {
    if (event.data === 0 && currentStep) { // Video ended
      handleModuleCompletion(currentStepIndex);
    }
  };

  const onPlayerError = () => setVideoError(true);

  const handlePrintCertificate = () => {
    if (!isCourseCompleted) {
      alert("Please complete all topics to unlock your certificate!");
      return;
    }
    const email = localStorage.getItem("email") || "student@elearn.com";
    const studentName = email.split("@")[0].toUpperCase();
    const completionDate = new Date().toLocaleDateString();
    const certId = `CERT-${course.id}-${Math.floor(100000 + Math.random() * 900000)}`;

    const printWindow = window.open("", "_blank");
    printWindow.document.write(`...`); // Certificate HTML remains the same
    printWindow.document.close();
  };

  if (currentStepIndex === null) {
    return (
      <div className="roadmap-page">
        <div className="roadmap-container">
          <div className="roadmap-header">...</div>
          <div className="roadmap-main roadmap-overview-grid">
            <div className="roadmap-content-area">
              <div className="overview-steps-container">
                <h3>Your Learning Path</h3>
                <div className="overview-timeline">
                  {roadmap.map((step, index) => {
                    const isCompleted = watchedSteps.includes(step.id);
                    const locked = isModuleLocked(index);
                    return (
                      <div key={step.id} className="overview-timeline-item">
                        <div className="timeline-node-sec">...</div>
                        <div className={`overview-step-card-detail ${isCompleted ? "completed" : ""} ${locked ? "locked" : ""}`}>
                          <h4>{step.title}</h4>
                          <p>{step.description}</p>
                          <button
                            className="start-step-action-btn"
                            onClick={() => handleStepClick(index)}
                            disabled={locked}
                          >
                            {isCompleted ? "Review Topic" : "Start Learning"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
            <div className="roadmap-sidebar">...</div>
          </div>
        </div>
        {isAssessmentModalOpen && (
          <AssessmentModal
            isOpen={isAssessmentModalOpen}
            onClose={() => setIsAssessmentModalOpen(false)}
            questions={(assessmentQuestions[course.id] || [])}
            onComplete={handleAssessmentComplete}
          />
        )}
      </div>
    );
  }

  return (
    <div className="roadmap-page">
      <div className="roadmap-container">
        <div className="roadmap-header">...</div>
        <div className="roadmap-main">
          <div className="roadmap-content-area">
            <div className="video-section-wrapper">...</div>
            {currentStep && <div className="active-step-details">...</div>}
          </div>
          <div className="roadmap-sidebar">
            <div className="progress-box">...</div>
            <div className="steps-container">
              {roadmap.map((step, index) => {
                const isCompleted = watchedSteps.includes(step.id);
                const isActive = index === currentStepIndex;
                const locked = isModuleLocked(index);
                return (
                  <div
                    key={step.id}
                    className={`step-card ${isCompleted ? "step-completed" : ""} ${isActive ? "active-card" : ""} ${locked ? "locked" : ""}`}
                    onClick={() => handleStepClick(index)}
                    style={{ opacity: locked ? 0.5 : 1, cursor: locked ? 'not-allowed' : 'pointer' }}
                  >
                    <div className="card-num-circle">{isCompleted ? "✓" : index + 1}</div>
                    <div className="card-title-sec"><h4>{step.title}</h4></div>
                    <div className="status-indicator-dot"></div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        {isAssessmentModalOpen && (
          <AssessmentModal
            isOpen={isAssessmentModalOpen}
            onClose={() => setIsAssessmentModalOpen(false)}
            questions={(assessmentQuestions[course.id] || [])}
            onComplete={handleAssessmentComplete}
          />
        )}
      </div>
    </div>
  );
}

export default Roadmap;
