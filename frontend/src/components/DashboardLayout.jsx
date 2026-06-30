import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { LayoutDashboard, User, Briefcase, PlusSquare, LogOut, Bell, Search, Plus } from "lucide-react";
import { useSearch } from "../context/SearchContext";
import { API_BASE_URL } from "../config";
import "../styles/DashboardLayout.css";

export default function DashboardLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const getBreadcrumbs = () => {
    const path = location.pathname;
    if (path === "/" || path === "/dashboard") return ["Dashboard", "Overview"];
    if (path === "/profile") return ["Profile", "My Profile"];
    if (path === "/browse") return ["Projects", "Browse Projects"];
    if (path === "/create-project") return ["Projects", "Create Project"];
    if (path.startsWith("/projects/")) return ["Projects", "Project Details"];
    if (path === "/profile-setup") return ["Profile", "Setup"];
    return ["App", "Overview"];
  };
  const [parentBreadcrumb, childBreadcrumb] = getBreadcrumbs();
  
  const [userName, setUserName] = useState("User");
  const [userPhoto, setUserPhoto] = useState(null);
  
  const { searchQuery, setSearchQuery } = useSearch();
  const searchInputRef = useRef(null);
  
  // Keyboard Shortcut: Focus Search Input on Ctrl/Cmd + K
  useEffect(() => {
    const handleShortcut = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  // Auto-clear search when navigating away from the Browse Projects page
  useEffect(() => {
    if (location.pathname !== "/browse") {
      setSearchQuery("");
    }
  }, [location.pathname, setSearchQuery]);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
    if (location.pathname !== "/browse") {
      navigate("/browse");
    }
  };

  // Interactive Dropdown States
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [pendingRequests, setPendingRequests] = useState([]);

  // Click away listeners to dismiss dropdowns
  useEffect(() => {
    const handleOutsideClick = () => {
      setNotificationsOpen(false);
      setProfileDropdownOpen(false);
    };
    document.addEventListener("click", handleOutsideClick);
    return () => document.removeEventListener("click", handleOutsideClick);
  }, []);

  // Sync profile details and notifications list
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    const fetchUserProfile = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          const profile = await response.json();
          setUserName(profile.fullName);
          setUserPhoto(profile.profilePhoto);
        } else {
          const storedUser = localStorage.getItem("user");
          if (storedUser) {
            const user = JSON.parse(storedUser);
            setUserName(user.fullName || "User");
          }
        }
      } catch (err) {
        console.error("Error loading user profile in layout:", err);
      }
    };

    const fetchNotifications = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/projects/owner/requests`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          const data = await response.json();
          // Filter only pending requests
          setPendingRequests(data.filter((r) => r.status === "Pending"));
        }
      } catch (err) {
        console.error("Error loading notifications:", err);
      }
    };

    fetchUserProfile();
    fetchNotifications();
  }, [navigate, location.pathname]);

  const handleRequestAction = async (requestId, status) => {
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(`${API_BASE_URL}/api/projects/requests/${requestId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });

      if (response.ok) {
        // Filter out processed notification item
        setPendingRequests((prev) => prev.filter((r) => r.id !== requestId));
        alert(`Successfully ${status.toLowerCase()} request.`);
      } else {
        const data = await response.json();
        alert(data.message || "Failed to process request.");
      }
    } catch (err) {
      console.error("Error processing request action:", err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const navItems = [
    { id: "dashboard", label: "Dashboard", path: "/dashboard", icon: <LayoutDashboard size={20} /> },
    { id: "profile", label: "My Profile", path: "/profile", icon: <User size={20} /> },
    { id: "browse", label: "Browse Projects", path: "/browse", icon: <Briefcase size={20} /> },
    { id: "create-project", label: "Create Project", path: "/create-project", icon: <PlusSquare size={20} /> },
  ];

  return (
    <div className="dashboard-layout">
      {/* Sidebar Navigation */}
      <aside className="dashboard-sidebar">
        <div className="sidebar-brand" onClick={() => navigate("/")}>
          <span className="brand-logo">👥</span>
          <h2 className="brand-title">
            Team<span className="brand-highlight">Up</span>
          </h2>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const isActive =
              location.pathname === item.path ||
              (item.path === "/browse" && location.pathname.startsWith("/projects/"));
            return (
              <button
                key={item.id}
                onClick={() => navigate(item.path)}
                className={`nav-link ${isActive ? "nav-link--active" : ""}`}
              >
                <span className="nav-icon">{item.icon}</span>
                <span className="nav-label">{item.label}</span>
              </button>
            );
          })}

          <button onClick={handleLogout} className="nav-link nav-link--logout">
            <span className="nav-icon"><LogOut size={20} /></span>
            <span className="nav-label">Logout</span>
          </button>
        </nav>
      </aside>

      {/* Main Area panel */}
      <div className="dashboard-main">
        <header className="dashboard-header">
          <div className="header-left">
            <div className="breadcrumbs">
              <span className="breadcrumb-parent">{parentBreadcrumb}</span>
              <span className="breadcrumb-separator">/</span>
              <span className="breadcrumb-child">{childBreadcrumb}</span>
            </div>
            <div className="header-search-wrapper" onClick={() => searchInputRef.current?.focus()}>
              <Search size={16} className="search-icon" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search projects, skills..."
                value={searchQuery}
                onChange={handleSearchChange}
              />
              <span className="search-shortcut">⌘K</span>
            </div>
          </div>

          <div className="header-actions">
            {location.pathname !== "/create-project" && (
              <button className="header-create-btn" onClick={() => navigate("/create-project")}>
                <Plus size={16} />
                <span>Create Project</span>
              </button>
            )}
            {/* Notification Bell Dropdown Wrapper */}
            <div className="action-wrapper">
              <button
                className="icon-btn"
                aria-label="Notifications"
                onClick={(e) => {
                  e.stopPropagation();
                  setNotificationsOpen(!notificationsOpen);
                  setProfileDropdownOpen(false);
                }}
              >
                <Bell size={20} />
                {pendingRequests.length > 0 && (
                  <span className="notification-badge">{pendingRequests.length}</span>
                )}
              </button>

              {notificationsOpen && (
                <div className="dropdown-panel notifications-dropdown animate-fade-in" onClick={(e) => e.stopPropagation()}>
                  <div className="dropdown-header-title">
                    <h3>Notifications</h3>
                    {pendingRequests.length > 0 && (
                      <span className="badge-count">{pendingRequests.length} pending</span>
                    )}
                  </div>
                  <div className="dropdown-items-list">
                    {pendingRequests.length > 0 ? (
                      pendingRequests.map((req) => (
                        <div key={req.id} className="notification-card-item">
                          <div className="notification-card-info">
                            <p>
                              <strong>{req.requester_name}</strong> requested to join <strong>{req.project_name}</strong>
                            </p>
                            <span className="notification-card-meta">
                              {req.branch || "Student"} • {req.college ? req.college.split(" ")[0] : "College"}
                            </span>
                          </div>
                          <div className="notification-card-actions">
                            <button
                              className="btn-dropdown btn-dropdown--approve"
                              onClick={() => handleRequestAction(req.id, "Approved")}
                            >
                              Approve
                            </button>
                            <button
                              className="btn-dropdown btn-dropdown--reject"
                              onClick={() => handleRequestAction(req.id, "Rejected")}
                            >
                              Decline
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="dropdown-empty-state">
                        <p>No new join requests.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown Wrapper */}
            <div className="action-wrapper">
              <div
                className={`user-profile-menu ${profileDropdownOpen ? "user-profile-menu--active" : ""}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setProfileDropdownOpen(!profileDropdownOpen);
                  setNotificationsOpen(false);
                }}
              >
                <div className="user-avatar">
                  {userPhoto ? (
                    <img src={userPhoto} alt={userName} />
                  ) : (
                    <span className="avatar-placeholder">{userName.charAt(0)}</span>
                  )}
                </div>
                <span className="user-name">{userName}</span>
              </div>

              {profileDropdownOpen && (
                <div className="dropdown-panel profile-dropdown animate-fade-in" onClick={(e) => e.stopPropagation()}>
                  <div className="dropdown-profile-header">
                    <h4>{userName}</h4>
                    <p className="dropdown-profile-sub">Student Account</p>
                  </div>
                  <div className="dropdown-links-list">
                    <button
                      className="dropdown-link-btn"
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        navigate("/profile");
                      }}
                    >
                      <User size={16} /> My Profile
                    </button>
                    <button
                      className="dropdown-link-btn"
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        navigate("/profile-setup");
                      }}
                    >
                      <PlusSquare size={16} /> Edit Profile
                    </button>
                    <hr className="dropdown-divider" />
                    <button
                      className="dropdown-link-btn dropdown-link-btn--logout"
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        handleLogout();
                      }}
                    >
                      <LogOut size={16} /> Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="dashboard-content">{children}</main>

        <footer className="dashboard-footer">
          <p>© {new Date().getFullYear()} TeamUp. All rights reserved.</p>
          <div className="footer-links">
            <a href="#help">Help Center</a>
            <span>•</span>
            <a href="#terms">Terms of Service</a>
            <span>•</span>
            <a href="#privacy">Privacy Policy</a>
          </div>
        </footer>
      </div>
    </div>
  );
}
