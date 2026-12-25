import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Users, BookOpen, FileCode2, ClipboardCheck,
  GraduationCap, MessagesSquare, LogOut, PanelLeftClose, PanelLeftOpen,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const navigation = {
  
  admin: [
    { label: "Dashboard", path: "/", icon: LayoutDashboard },
    {
      label: "Manage Teachers",
      short: "Teachers",
      path: "/admin/teachers",
      icon: GraduationCap
    },
    {
      label: "Manage Students",
      short: "Students",
      path: "/admin/students",
      icon: Users
    },
  ],

  instructor: [
    { label: "Dashboard", path: "/", icon: LayoutDashboard },
    { label: "My Courses", short: "Courses", path: "/instructor/courses", icon: BookOpen },
    { label: "Assignments", path: "/instructor/assignments", icon: FileCode2 },
    { label: "Submissions", path: "/instructor/submissions", icon: ClipboardCheck },
    { label: "My Students", short: "Students", path: "/instructor/users", icon: Users },
  ],
  student: [
    { label: "Dashboard", path: "/", icon: LayoutDashboard },
    { label: "My Courses", short: "Courses", path: "/student/courses", icon: BookOpen },
    { label: "Assignments", path: "/student/courses", icon: FileCode2 },
    { label: "My Submissions", short: "Submissions", path: "/student/submissions", icon: ClipboardCheck },
    { label: "Peer Reviews", short: "Reviews", path: "/student/peer-reviews", icon: MessagesSquare },
  ],
};

function AppLayout({ children, title = "Dashboard" }) {
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();

  const links = navigation[user?.role] || [];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className={`app-layout ${collapsed ? "is-collapsed" : ""}`}>
      <aside className="app-sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">C</div>
          <div className="brand-text">
            <div className="brand-name">CodeLens</div>
            <div className="brand-caption">Code review platform</div>
          </div>
        </div>

        <div className="sidebar-section-label">Workspace</div>

        <nav className="sidebar-navigation" aria-label="Main navigation">
          {links.map((item, index) => (
            <NavLink
              key={index}
              to={item.path}
              end={item.path === "/"}
              title={item.label}
              className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
            >
              <item.icon size={19} />
              <span className="sidebar-label">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-status">
            <span className="status-dot" />
            <span className="sidebar-status-text">System online</span>
          </div>
          <button className="sidebar-btn collapse-btn" onClick={() => setCollapsed(!collapsed)} title="Collapse sidebar">
            {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
            <span className="sidebar-label">Collapse</span>
          </button>
          <button className="sidebar-btn danger" onClick={handleLogout} title="Sign out">
            <LogOut size={18} />
            <span className="sidebar-label">Sign out</span>
          </button>
        </div>
      </aside>

      <div className="app-main">
        <header className="app-topbar">
          <div className="topbar-left">
            <div>
              <div className="topbar-page-title">{title}</div>
              <div className="topbar-breadcrumb">
                CodeLens <span>/</span> {title}
              </div>
            </div>
          </div>

          <div className="topbar-user">
            <div className="user-info text-end">
              <div className="user-name">{user?.name || "User"}</div>
              <div className="user-role">{user?.role || "Member"}</div>
            </div>
            <div className="user-avatar">{user?.name?.charAt(0)?.toUpperCase() || "U"}</div>
            <button className="icon-btn logout-top" onClick={handleLogout} aria-label="Sign out">
              <LogOut size={18} />
            </button>
          </div>
        </header>

        <main className="app-content">{children}</main>
      </div>

      <nav className="bottom-nav" aria-label="Mobile navigation">
        {links.map((item, index) => (
          <NavLink
            key={index}
            to={item.path}
            end={item.path === "/"}
            className={({ isActive }) => `bottom-link ${isActive ? "active" : ""}`}
          >
            <item.icon size={20} />
            <span>{item.short || item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

export default AppLayout;