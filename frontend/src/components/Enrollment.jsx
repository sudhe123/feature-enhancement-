import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import courses from '../Data/CourseData';
import EnrollmentModal from './EnrollmentModal';
import './Enrollment.css';

const Enrollment = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const course = courses.find((c) => c.id === parseInt(id));

  const [isModalOpen, setIsModalOpen] = useState(true);

  const handlePurposeSelection = (purpose) => {
    const enrolledCourse = { ...course, enrollmentPurpose: purpose };

    let enrolledCourses = JSON.parse(localStorage.getItem('enrolledCourses')) || [];
    enrolledCourses.push(enrolledCourse);
    localStorage.setItem('enrolledCourses', JSON.stringify(enrolledCourses));

    navigate(`/course/${id}`);
  };

  if (!course) {
    return <h2>Course not found</h2>;
  }

  return (
    <div className="enrollment-page">
      <h1>Enroll in {course.title}</h1>
      <p>You are about to enroll in this course. Please select your learning purpose.</p>

      <EnrollmentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSelectPurpose={handlePurposeSelection}
      />
    </div>
  );
};

export default Enrollment;
