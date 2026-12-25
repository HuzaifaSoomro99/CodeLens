import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import AppLayout from "../components/AppLayout";

function Dashboard() {
  const { user } = useAuth();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const isAdmin = user?.role === "admin";
  const isInstructor = user?.role === "instructor";

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get("/dashboard");
        setStats(response.data.data);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load dashboard analytics"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const cards = isAdmin
    ? [
        {
          title: "Manage Teachers",
          description: "Create, view, edit and deactivate teacher accounts.",
          link: "/admin/teachers",
          button: "Manage Teachers",
          icon: "♙",
        },
      ]
    : isInstructor
    ? [
        {
          title: "My Courses",
          description: "Manage your courses and enrolled students.",
          link: "/instructor/courses",
          button: "Manage Courses",
          icon: "▣",
        },
        {
          title: "Assignments",
          description: "Create and manage programming assignments.",
          link: "/instructor/assignments",
          button: "Manage Assignments",
          icon: "▤",
        },
        {
          title: "Submissions",
          description: "Review code, AI feedback and grade student work.",
          link: "/instructor/submissions",
          button: "Review Submissions",
          icon: "⌘",
        },
        {
          title: "My Students",
          description: "View and manage students enrolled in your courses.",
          link: "/instructor/users",
          button: "Manage Students",
          icon: "♙",
        },
      ]
    : [
        {
          title: "My Courses",
          description: "Explore your enrolled programming courses.",
          link: "/student/courses",
          button: "View My Courses",
          icon: "▣",
        },
        {
          title: "Assignments",
          description: "Complete your programming assignments.",
          link: "/student/courses",
          button: "View Assignments",
          icon: "▤",
        },
        {
          title: "My Submissions",
          description: "View execution results, AI reviews and grades.",
          link: "/student/submissions",
          button: "View Submissions",
          icon: "⌘",
        },
        {
          title: "Peer Reviews",
          description: "Review other students' code anonymously.",
          link: "/student/peer-reviews",
          button: "Open Peer Reviews",
          icon: "✧",
        },
      ];

  const analytics = isAdmin
    ? [
        ["Total Teachers", stats?.totalTeachers, "♙"],
        ["Active Teachers", stats?.activeTeachers, "✓"],
        ["Total Students", stats?.totalStudents, "♧"],
        ["Total Courses", stats?.totalCourses, "▣"],
        ["Total Assignments", stats?.totalAssignments, "▤"],
        ["Total Submissions", stats?.totalSubmissions, "⌘"],
      ]
    : isInstructor
    ? [
        ["My Courses", stats?.totalCourses, "▣"],
        ["Enrolled Students", stats?.totalStudents, "♧"],
        ["Assignments", stats?.totalAssignments, "▤"],
        ["Total Submissions", stats?.totalSubmissions, "⌘"],
        ["Graded Submissions", stats?.gradedSubmissions, "✓"],
        ["Pending Grading", stats?.pendingGrading, "◷"],
        ["Completed Peer Reviews", stats?.completedPeerReviews, "✧"],
      ]
    : [
        ["Enrolled Courses", stats?.totalCourses, "▣"],
        ["Available Assignments", stats?.totalAssignments, "▤"],
        ["My Submissions", stats?.totalSubmissions, "⌘"],
        ["Pending Submissions", stats?.pendingSubmissions, "◷"],
        ["Graded Submissions", stats?.gradedSubmissions, "✓"],
        ["Average AI Score", `${stats?.averageAiScore ?? 0}%`, "✧"],
        ["Completed Peer Reviews", stats?.completedPeerReviews, "♧"],
      ];

  const description = isAdmin
    ? "Monitor and manage CodeLens platform activities."
    : isInstructor
    ? "Manage your courses, assignments and student performance."
    : "Track your learning progress and improve your coding skills.";

  return (
    <AppLayout title="Dashboard">
      <div className="dashboard-page">
        <section className="dashboard-welcome">
          <div>
            <div className="dashboard-eyebrow">OVERVIEW</div>
            <h1>Welcome back, {user?.name || "User"}!</h1>
            <p>{description}</p>
          </div>
          <div className="dashboard-role">
            <span className="role-indicator" />
            {user?.role}
          </div>
        </section>

        <section className="dashboard-section">
          <div className="section-heading">
            <div>
              <h2>Dashboard Analytics</h2>
              <p>Your platform activity at a glance.</p>
            </div>
          </div>

          {loading ? (
            <div className="dashboard-message">
              <div className="spinner-border text-primary" role="status" />
              <p>Loading analytics...</p>
            </div>
          ) : error ? (
            <div className="alert alert-danger">{error}</div>
          ) : (
            <div className="analytics-grid">
              {analytics.map(([title, value, icon], index) => (
                <div className="analytics-card" key={title}>
                  <div className={`analytics-icon analytics-icon-${index % 4}`}>
                    {icon}
                  </div>
                  <div className="analytics-value">{value ?? 0}</div>
                  <div className="analytics-title">{title}</div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="dashboard-section quick-access-section">
          <div className="section-heading">
            <div>
              <h2>Quick Access</h2>
              <p>Jump into your workspace.</p>
            </div>
          </div>

          <div className="quick-access-grid">
            {cards.map((card) => (
              <div className="quick-access-card" key={card.title}>
                <div className="quick-access-icon">{card.icon}</div>
                <h3>{card.title}</h3>
                <p>{card.description}</p>
                <Link to={card.link} className="quick-access-link">
                  {card.button}
                  <span>→</span>
                </Link>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AppLayout>
  );
}

export default Dashboard;
