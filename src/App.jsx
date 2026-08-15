import { Analytics } from "@vercel/analytics/react";
import { useEffect, useState } from "react";
import "./App.css";

// ======================================================
// EXAM TIMETABLE
// ======================================================

const exams = [
  {
    id: 1,
    subject: "Digital Marketing",
    date: "2026-08-20",
    startTime: "10:00",
    endTime: "12:00",
  },
  {
    id: 2,
    subject: "Database Management System",
    date: "2026-08-24",
    startTime: "10:00",
    endTime: "12:00",
  },
  {
    id: 3,
    subject: "Operating System",
    date: "2026-08-27",
    startTime: "10:00",
    endTime: "12:00",
  },
  {
    id: 4,
    subject: "Object Oriented Programming with Java",
    date: "2026-08-30",
    startTime: "10:00",
    endTime: "12:00",
  },
  {
    id: 5,
    subject: "Data Structure with Python",
    date: "2026-09-02",
    startTime: "10:00",
    endTime: "12:00",
  },
  {
    id: 6,
    subject: "Cryptography with Web Security",
    date: "2026-09-05",
    startTime: "10:00",
    endTime: "12:00",
  },
];

// ======================================================
// STUDENT DATA
// ======================================================

const regularStudents = Array.from(
  { length: 80 },
  (_, index) =>
    `256120316${String(index + 1).padStart(3, "0")}`
);

const specialStudents = [
  "246120316015",
  "246120316064",
];

const temporaryStudents = Array.from(
  { length: 13 },
  (_, index) => String(801 + index)
);

const allStudents = [
  ...regularStudents,
  ...specialStudents,
  ...temporaryStudents,
];

// ======================================================
// STUDENT NAMES
// Only students whose names are currently known
// are added here.
// ======================================================

const studentNames = {
  "246120316015": "Aryan Dhanani",
  "246120316064": "Jainam Sarang",
};

// ======================================================
// GET STUDENT NAME
// ======================================================

function getStudentName(enrollment) {
  return studentNames[enrollment] || "Not Given";
}

// ======================================================
// DATE / TIME FUNCTIONS
// ======================================================

function getExamDateTime(exam, time) {
  return new Date(`${exam.date}T${time}:00`);
}

function formatDate(dateString) {
  const date = new Date(`${dateString}T00:00:00`);

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatTime(time) {
  const [hours, minutes] = time.split(":");

  const date = new Date();

  date.setHours(
    Number(hours),
    Number(minutes),
    0,
    0
  );

  return date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function getReportingTime(startTime) {
  const [hours, minutes] = startTime.split(":");

  const date = new Date();

  date.setHours(
    Number(hours),
    Number(minutes),
    0,
    0
  );

  date.setMinutes(date.getMinutes() - 30);

  return date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

// ======================================================
// SMART EXAM STATUS
// ======================================================

function getExamStatus() {
  const now = new Date();

  const completedExams = exams.filter((exam) => {
    const end = getExamDateTime(
      exam,
      exam.endTime
    );

    return now >= end;
  });

  const currentExam = exams.find((exam) => {
    const start = getExamDateTime(
      exam,
      exam.startTime
    );

    const end = getExamDateTime(
      exam,
      exam.endTime
    );

    return now >= start && now < end;
  });

  const nextUpcomingExam = exams.find((exam) => {
    const start = getExamDateTime(
      exam,
      exam.startTime
    );

    return now < start;
  });

  // ====================================================
  // CURRENT EXAM
  // ====================================================

  if (currentExam) {
    const currentIndex = exams.findIndex(
      (exam) => exam.id === currentExam.id
    );

    const nextExam =
      exams[currentIndex + 1] || null;

    return {
      currentExam,
      nextUpcomingExam: null,
      nextExam,
      completedCount:
        completedExams.length,
      remainingCount:
        exams.length -
        completedExams.length,
      inProgress: true,
      allCompleted: false,
    };
  }

  // ====================================================
  // UPCOMING EXAM
  // ====================================================

  if (nextUpcomingExam) {
    const upcomingIndex = exams.findIndex(
      (exam) =>
        exam.id === nextUpcomingExam.id
    );

    return {
      currentExam: nextUpcomingExam,
      nextUpcomingExam,
      nextExam:
        exams[upcomingIndex + 1] || null,
      completedCount:
        completedExams.length,
      remainingCount:
        exams.length -
        completedExams.length,
      inProgress: false,
      allCompleted: false,
    };
  }

  // ====================================================
  // ALL COMPLETED
  // ====================================================

  return {
    currentExam: null,
    nextUpcomingExam: null,
    nextExam: null,
    completedCount:
      exams.length,
    remainingCount: 0,
    inProgress: false,
    allCompleted: true,
  };
}

// ======================================================
// COUNTDOWN
// ======================================================

function getCountdown(exam) {
  if (!exam) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    };
  }

  const now = new Date();

  const start = getExamDateTime(
    exam,
    exam.startTime
  );

  const difference =
    start.getTime() - now.getTime();

  if (difference <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    };
  }

  return {
    days: Math.floor(
      difference /
        (1000 * 60 * 60 * 24)
    ),

    hours: Math.floor(
      (difference /
        (1000 * 60 * 60)) %
        24
    ),

    minutes: Math.floor(
      (difference /
        (1000 * 60)) %
        60
    ),

    seconds: Math.floor(
      (difference / 1000) % 60
    ),
  };
}

// ======================================================
// SEAT NUMBER
// ======================================================

function getSeatNumber(enrollment) {
  if (
    temporaryStudents.includes(
      enrollment
    )
  ) {
    return enrollment;
  }

  return String(
    Number(enrollment.slice(-3))
  ).padStart(3, "0");
}

// ======================================================
// CLASSROOM
//
// 256120316001 - 256120316044
// = I.T-110
//
// Rest of students
// = I.T-111
// ======================================================

function getClassroom(enrollment) {
  if (
    /^2561203160(0[1-9]|[1-3][0-9]|4[0-4])$/.test(
      enrollment
    )
  ) {
    return "I.T-110";
  }

  return "I.T-111";
}

// ======================================================
// ICONS
// ======================================================

function SubjectIcon() {
  return (
    <div className="icon-box">
      📚
    </div>
  );
}

function CalendarIcon() {
  return (
    <div className="icon-box">
      🗓️
    </div>
  );
}

function TimeIcon() {
  return (
    <div className="icon-box">
      ⏰
    </div>
  );
}

function SeatIcon() {
  return (
    <div className="icon-box">
      💺
    </div>
  );
}

// ======================================================
// APP
// ======================================================

function App() {
  const [enrollment, setEnrollment] =
    useState("");

  const [department, setDepartment] =
    useState(
      "Information Technology"
    );

  const [semester, setSemester] =
    useState("3");

  const [searchResult, setSearchResult] =
    useState(null);

  const [error, setError] =
    useState("");

  const [examStatus, setExamStatus] =
    useState(getExamStatus());

  const [countdown, setCountdown] =
    useState(
      getCountdown(
        getExamStatus().currentExam
      )
    );

  // ====================================================
  // UPDATE EVERY SECOND
  // ====================================================

  useEffect(() => {
    const updateExam = () => {
      const status =
        getExamStatus();

      setExamStatus(status);

      if (
        status.currentExam &&
        !status.inProgress
      ) {
        setCountdown(
          getCountdown(
            status.currentExam
          )
        );
      } else {
        setCountdown({
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
        });
      }
    };

    updateExam();

    const interval =
      setInterval(
        updateExam,
        1000
      );

    return () =>
      clearInterval(interval);
  }, []);

  // ====================================================
  // SEARCH
  // ====================================================

  const handleSearch = (e) => {
    e.preventDefault();

    setError("");
    setSearchResult(null);

    const value =
      enrollment.trim();

    if (!value) {
      setError(
        "Please enter your enrollment number."
      );
      return;
    }

    if (
      department !==
      "Information Technology"
    ) {
      setError(
        "Currently only Information Technology student data is available."
      );
      return;
    }

    if (semester !== "3") {
      setError(
        "Currently only Semester 3 data is available."
      );
      return;
    }

    if (!allStudents.includes(value)) {
      setError(
        "Enrollment number not found. Please check your enrollment number."
      );
      return;
    }

    setSearchResult({
      enrollment: value,

      name: getStudentName(value),

      semester: "3",

      department:
        "Information Technology",

      building: "A Block",

      classroom:
        getClassroom(value),

      seat: getSeatNumber(value),
    });
  };

  // ====================================================
  // RESET
  // ====================================================

  const handleReset = () => {
    setSearchResult(null);
    setEnrollment("");
    setError("");
  };

  // ====================================================
  // RESULT PAGE
  // ====================================================

  if (searchResult) {
    const {
      currentExam,
      nextExam,
      remainingCount,
      completedCount,
      inProgress,
      allCompleted,
    } = examStatus;

    return (
  <>
    <div className="app">

      <div className="container">

          {/* HEADER */}

          <header className="college-header">

            <div className="college-brand">

              <img
                src="/ssgp-logo.png"
                alt="SSGP College Logo"
                className="college-logo"
              />

              <div className="college-info">

                <h1>
                  Dr. S. & S. S. Gandhy
                </h1>

                <h2>
                  College of Diploma Engineering
                </h2>

                <p>
                  SSGP · Surat
                </p>

              </div>

            </div>

            <button
              className="change-student-btn"
              onClick={handleReset}
            >
              Change Student
            </button>

          </header>

          {/* STUDENT SUMMARY */}

          <section className="student-summary">

            {/* NAME + ENROLLMENT */}

            <div>

              <span>
                Name
              </span>

              <strong>
                {searchResult.name}
              </strong>

              <small
                style={{
                  display: "block",
                  marginTop: "5px",
                  color: "#7f8ea3",
                  fontSize: "8px",
                  fontWeight: "600",
                }}
              >
                {searchResult.enrollment}
              </small>

            </div>

            {/* SEMESTER */}

            <div>

              <span>
                Semester
              </span>

              <strong>
                {searchResult.semester}
              </strong>

            </div>

            {/* DEPARTMENT */}

            <div>

              <span>
                Department
              </span>

              <strong>
                {searchResult.department}
              </strong>

            </div>

          </section>

          {/* SMART COUNTDOWN */}

          <section className="countdown-section">

            {allCompleted ? (
              <>

                <div className="section-label">
                  EXAMINATION STATUS
                </div>

                <h2>
                  All Exams Completed
                </h2>

                <p className="exam-date-line">
                  Congratulations! You have
                  completed all examinations.
                </p>

              </>
            ) : (
              <>

                <div className="section-label">
                  {inProgress
                    ? "TODAY'S EXAM"
                    : "NEXT UPCOMING EXAM"}
                </div>

                <h2>
                  {currentExam.subject}
                </h2>

                <div className="exam-date-line">

                  {formatDate(
                    currentExam.date
                  )}

                  {" · "}

                  {formatTime(
                    currentExam.startTime
                  )}

                  {" - "}

                  {formatTime(
                    currentExam.endTime
                  )}

                </div>

                {inProgress ? (

                  <div className="exam-progress-message">

                    <strong>
                      🔴 EXAM IN PROGRESS
                    </strong>

                    <span>
                      Please focus on your examination.
                    </span>

                  </div>

                ) : (

                  <>

                    <div className="countdown-title">
                      EXAM STARTS IN
                    </div>

                    <div className="countdown-grid">

                      <div className="countdown-box">

                        <strong>
                          {String(
                            countdown.days
                          ).padStart(2, "0")}
                        </strong>

                        <span>
                          DAYS
                        </span>

                      </div>

                      <div className="countdown-box">

                        <strong>
                          {String(
                            countdown.hours
                          ).padStart(2, "0")}
                        </strong>

                        <span>
                          HOURS
                        </span>

                      </div>

                      <div className="countdown-box">

                        <strong>
                          {String(
                            countdown.minutes
                          ).padStart(2, "0")}
                        </strong>

                        <span>
                          MINUTES
                        </span>

                      </div>

                      <div className="countdown-box">

                        <strong>
                          {String(
                            countdown.seconds
                          ).padStart(2, "0")}
                        </strong>

                        <span>
                          SECONDS
                        </span>

                      </div>

                    </div>

                  </>

                )}

              </>
            )}

          </section>

          {/* EXAMINATION INFORMATION */}

          {!allCompleted && (

            <section>

              <h2 className="section-heading">
                Examination Information
              </h2>

              <div className="info-grid">

                <div className="info-card">

                  <SubjectIcon />

                  <div>

                    <span>
                      Current / Upcoming Exam
                    </span>

                    <strong>
                      {currentExam.subject}
                    </strong>

                  </div>

                </div>

                <div className="info-card">

                  <CalendarIcon />

                  <div>

                    <span>
                      Exam Date
                    </span>

                    <strong>
                      {formatDate(
                        currentExam.date
                      )}
                    </strong>

                  </div>

                </div>

                <div className="info-card">

                  <TimeIcon />

                  <div>

                    <span>
                      Exam Time
                    </span>

                    <strong>

                      {formatTime(
                        currentExam.startTime
                      )}

                      {" - "}

                      {formatTime(
                        currentExam.endTime
                      )}

                    </strong>

                  </div>

                </div>

                <div className="info-card">

                  <TimeIcon />

                  <div>

                    <span>
                      Reporting Time
                    </span>

                    <strong>
                      {getReportingTime(
                        currentExam.startTime
                      )}
                    </strong>

                  </div>

                </div>

              </div>

            </section>

          )}

          {/* EXAMINATION VENUE */}

          <section>

            <h2 className="section-heading">
              Examination Venue
            </h2>

            <div className="venue-grid">

              <div className="venue-card">

                <span>
                  Building
                </span>

                <strong>
                  {searchResult.building}
                </strong>

              </div>

              <div className="venue-card">

                <span>
                  Classroom
                </span>

                <strong>
                  {searchResult.classroom}
                </strong>

              </div>

              <div className="venue-card seat-card">

                <SeatIcon />

                <div>

                  <span>
                    Your Seat
                  </span>

                  <strong>
                    {searchResult.seat}
                  </strong>

                </div>

              </div>

            </div>

          </section>

          {/* NEXT EXAMINATION */}

          {!allCompleted && (

            <section className="next-examination-section">

              <h2>
                Next Examination
              </h2>

              {nextExam ? (

                <div className="next-exam-card">

                  <SubjectIcon />

                  <div className="next-exam-content">

                    <span className="section-label">
                      NEXT EXAM
                    </span>

                    <h3>
                      {nextExam.subject}
                    </h3>

                    <p>
                      {formatDate(
                        nextExam.date
                      )}
                    </p>

                    <p>
                      {formatTime(
                        nextExam.startTime
                      )}

                      {" - "}

                      {formatTime(
                        nextExam.endTime
                      )}
                    </p>

                  </div>

                </div>

              ) : (

                <div className="next-exam-card">

                  <SubjectIcon />

                  <div className="next-exam-content">

                    <span className="section-label">
                      FINAL EXAM
                    </span>

                    <h3>
                      {currentExam.subject}
                    </h3>

                    <p>
                      This is your final examination.
                    </p>

                  </div>

                </div>

              )}

            </section>

          )}

          {/* EXAMS REMAINING */}

          <section className="remaining-section">

            <div>

              <span className="section-label">
                EXAMINATION PROGRESS
              </span>

              <h2>

                {remainingCount}

                {" "}

                {remainingCount === 1
                  ? "Exam"
                  : "Exams"}

                {" "}
                Remaining

              </h2>

            </div>

            <div className="progress-number">

              {completedCount}

              <span>
                / {exams.length}
              </span>

            </div>

          </section>

          {/* IMPORTANT REMINDER */}

          <section className="important-reminder">

            <div className="reminder-icon">
              ⚠️
            </div>

            <div className="reminder-content">

              <span className="reminder-title">
                IMPORTANT REMINDER
              </span>

              <p>

                Students are requested to reach
                the examination center at least

                <strong>
                  {" "}15 minutes before the exam starts.
                </strong>

              </p>

            </div>

          </section>

          {/* FOOTER */}

          <footer className="footer">

            <img
              src="/ssgp-logo.png"
              alt="SSGP"
              className="footer-logo"
            />

            <div>

              <strong>
                Dr. S. & S. S. Gandhy College
                of Diploma Engineering
              </strong>

              <p>
                Majura Gate, Ring Road,
                Surat, Gujarat - 395001
              </p>

              <p>
                Information Technology · Semester 3
              </p>

            </div>

          </footer>

             </div>
    </div>

    <Analytics />
  </>
    );
  }

  // ====================================================
  // SEARCH PAGE
  // ====================================================

  return (
  <>
    <div className="app">

      <div className="container">

        {/* HEADER */}

        <header className="college-header">

          <div className="college-brand">

            <img
              src="/ssgp-logo.png"
              alt="SSGP College Logo"
              className="college-logo"
            />

            <div className="college-info">

              <h1>
                Dr. S. & S. S. Gandhy
              </h1>

              <h2>
                College of Diploma Engineering
              </h2>

              <p>
                SSGP · Surat
              </p>

            </div>

          </div>

        </header>

        {/* SEARCH HERO */}

        <section className="search-hero">

          <div className="hero-icon">
            🎓
          </div>

          <h1>
            Exam Seat Finder
          </h1>

          <p>
            Find your examination details quickly
            using your enrollment number.
          </p>

        </section>

        {/* SEARCH FORM */}

        <form
          className="search-form"
          onSubmit={handleSearch}
        >

          {/* ENROLLMENT */}

          <div className="form-group">

            <label>
              Enrollment Number
            </label>

            <input
              type="tel"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="off"
              placeholder="Enter Enrollment Number"
              value={enrollment}
              onChange={(e) => {
                const value =
                  e.target.value.replace(
                    /\D/g,
                    ""
                  );

                setEnrollment(value);
              }}
            />

            <small>
              Example: 256120316001
            </small>

          </div>

          {/* DEPARTMENT */}

          <div className="form-group">

            <label>
              Department
            </label>

            <select
              value={department}
              onChange={(e) =>
                setDepartment(
                  e.target.value
                )
              }
            >

              <option value="Information Technology">
                Information Technology
              </option>

            </select>

          </div>

          {/* SEMESTER */}

          <div className="form-group">

            <label>
              Semester
            </label>

            <select
              value={semester}
              onChange={(e) =>
                setSemester(
                  e.target.value
                )
              }
            >

              <option value="3">
                Semester 3
              </option>

            </select>

          </div>

          {/* ERROR */}

          {error && (

            <div className="error-message">
              {error}
            </div>

          )}

          {/* BUTTON */}

          <button
            type="submit"
            className="search-button"
          >
            Find My Exam Seat
          </button>

        </form>

        {/* FOOTER */}

        <footer className="footer search-footer">

          <img
            src="/ssgp-logo.png"
            alt="SSGP"
            className="footer-logo"
          />

          <div>

            <strong>
              Dr. S. & S. S. Gandhy College
              of Diploma Engineering
            </strong>

            <p>
              Majura Gate, Ring Road,
              Surat, Gujarat - 395001
            </p>

          </div>

        </footer>

           </div>
    </div>

    <Analytics />
  </>
  );
}

export default App;