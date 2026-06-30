import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Check, Plus, Bookmark, Calendar, Clock, MapPin, Send, Paperclip, X, File, Download, Image, UserMinus } from "lucide-react";
import { API_BASE_URL } from "../config";
import "../styles/ProjectDetails.css";
import Skeleton from "../components/Skeleton";

export default function ProjectDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [userSkills, setUserSkills] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [matchScore, setMatchScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [requestStatus, setRequestStatus] = useState(""); // '', 'Pending', 'Approved', 'Submitting'
  
  // Workspace Chat State Variables
  const [activeTab, setActiveTab] = useState("about");
  const [chatMessages, setChatMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [attachment, setAttachment] = useState(null); // { name, type, size }
  const [attachmentBase64, setAttachmentBase64] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (activeTab === "chat") {
      scrollToBottom();
    }
  }, [chatMessages, activeTab]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    try {
      const base64Url = token.split(".")[1];
      const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
      const jsonPayload = decodeURIComponent(
        window
          .atob(base64)
          .split("")
          .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join("")
      );
      const payload = JSON.parse(jsonPayload);
      if (payload && payload.id) {
        setCurrentUserId(payload.id);
      }
    } catch (decodeErr) {
      console.error("Token decoding failed:", decodeErr);
    }

    const loadProjectDetails = async () => {
      try {
        setLoading(true);
        setError("");

        // 1. Fetch current profile skills
        const profileRes = await fetch(`${API_BASE_URL}/api/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        let skills = [];
        if (profileRes.ok) {
          const profile = await profileRes.json();
          skills = profile.skills || [];
          setUserSkills(skills);
        }

        // Fetch user data from localStorage
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          setCurrentUser(JSON.parse(storedUser));
        }

        // 2. Fetch project details
        const projectRes = await fetch(`${API_BASE_URL}/api/projects/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!projectRes.ok) {
          throw new Error("Project not found.");
        }

        const projData = await projectRes.json();
        setProject(projData);
        if (projData.requestStatus) {
          setRequestStatus(projData.requestStatus);
        }

        // 3. Calculate match score
        if (projData.skills && projData.skills.length > 0) {
          const matches = projData.skills.filter((skill) =>
            skills.some((us) => us.toLowerCase() === skill.toLowerCase())
          );
          setMatchScore(Math.round((matches.length / projData.skills.length) * 100));
        } else {
          setMatchScore(100);
        }
      } catch (err) {
        setError(err.message || "Failed to load project details.");
      } finally {
        setLoading(false);
      }
    };

    loadProjectDetails();
  }, [id, navigate]);

  // Poll Chat Messages if Chat Workspace Tab is active
  useEffect(() => {
    if (activeTab !== "chat" || !project) return;

    const token = localStorage.getItem("token");
    const fetchChatMessages = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/projects/${id}/messages`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          const data = await response.json();
          setChatMessages(data);
        }
      } catch (err) {
        console.error("Error loading chat messages:", err);
      }
    };

    fetchChatMessages();
    const interval = setInterval(fetchChatMessages, 3000);
    return () => clearInterval(interval);
  }, [activeTab, id, project]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // 5MB limit
    if (file.size > 5 * 1024 * 1024) {
      alert("File size exceeds the 5MB limit. Please select a smaller file.");
      e.target.value = null;
      return;
    }

    const reader = new FileReader();
    setIsUploading(true);
    reader.onloadend = () => {
      setAttachmentBase64(reader.result);
      setIsUploading(false);
    };
    reader.readAsDataURL(file);
    setAttachment({
      name: file.name,
      type: file.type,
      size: file.size,
    });
    // Reset file input value so same file can be selected again if cleared
    e.target.value = null;
  };

  const clearAttachment = () => {
    setAttachment(null);
    setAttachmentBase64("");
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() && !attachmentBase64) return;

    const token = localStorage.getItem("token");
    try {
      const response = await fetch(`${API_BASE_URL}/api/projects/${id}/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          message: newMessage.trim() || "",
          fileData: attachmentBase64 || null,
          fileName: attachment ? attachment.name : null,
          fileType: attachment ? attachment.type : null,
        }),
      });

      if (response.ok) {
        setNewMessage("");
        clearAttachment();
        
        // Instantly reload chat
        const res = await fetch(`${API_BASE_URL}/api/projects/${id}/messages`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setChatMessages(data);
        }
      }
    } catch (err) {
      console.error("Error posting message:", err);
    }
  };

  const handleRequestJoin = async () => {
    const token = localStorage.getItem("token");
    setRequestStatus("Submitting");
    setError("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/projects/${id}/request`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to submit join request.");
      }

      setRequestStatus("Pending");
      alert("Your join request has been sent to the project owner!");
    } catch (err) {
      setError(err.message);
      setRequestStatus("");
    }
  };

  const handleRemoveMember = async (userId, fullName) => {
    if (!window.confirm(`Are you sure you want to remove ${fullName} from the project? This will also permanently delete all of their messages in the chat.`)) {
      return;
    }

    const token = localStorage.getItem("token");
    try {
      const response = await fetch(`${API_BASE_URL}/api/projects/${id}/members/${userId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to remove member.");
      }

      alert(data.message || "Member removed successfully.");

      // Refresh project details
      const projectRes = await fetch(`${API_BASE_URL}/api/projects/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (projectRes.ok) {
        const projData = await projectRes.json();
        setProject(projData);
      }

      // Refresh chat messages
      const chatRes = await fetch(`${API_BASE_URL}/api/projects/${id}/messages`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (chatRes.ok) {
        const chatData = await chatRes.json();
        setChatMessages(chatData);
      }
    } catch (err) {
      alert(err.message || "An error occurred while removing the member.");
    }
  };

  if (loading) {
    return (
      <div className="project-details-page animate-fade-in">
        <div className="details-header">
          <Skeleton type="rect" width="140px" height="38px" />
        </div>

        <div className="details-layout-grid">
          <div className="details-main-card" style={{ gap: "24px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <Skeleton type="rect" width="340px" height="28px" />
              <Skeleton type="text" width="480px" />
              <div style={{ display: "flex", gap: "8px", marginTop: "6px" }}>
                <Skeleton type="rect" width="70px" height="24px" />
                <Skeleton type="rect" width="80px" height="24px" />
              </div>
            </div>

            <div className="details-metrics-row">
              {[1, 2, 3].map((i) => (
                <div key={i} style={{ display: "flex", gap: "12px" }}>
                  <Skeleton type="circle" width="32px" height="32px" />
                  <div>
                    <Skeleton type="text" width="60px" />
                    <Skeleton type="text" width="100px" />
                  </div>
                </div>
              ))}
            </div>

            <div className="details-section">
              <Skeleton type="rect" width="120px" height="20px" />
              <Skeleton type="text" />
              <Skeleton type="text" />
              <Skeleton type="text" width="80%" />
            </div>
          </div>

          <div className="details-sidebar">
            <div className="sidebar-card match-score-card" style={{ gap: "20px" }}>
              <Skeleton type="circle" width="86px" height="86px" />
              <Skeleton type="rect" width="120px" height="20px" />
              <div className="required-skills-checklist" style={{ border: "none", padding: 0 }}>
                <Skeleton type="rect" width="100px" height="18px" style={{ marginBottom: "12px" }} />
                {[1, 2, 3].map((i) => (
                  <div key={i} style={{ display: "flex", gap: "12px", alignItems: "center", marginBottom: "8px" }}>
                    <Skeleton type="circle" width="18px" height="18px" />
                    <Skeleton type="text" width="100px" style={{ margin: 0 }} />
                  </div>
                ))}
              </div>
              <Skeleton type="rect" width="100%" height="42px" />
              <Skeleton type="rect" width="100%" height="42px" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error && !project) {
    return (
      <div className="details-error">
        <h2>Error Loading Project</h2>
        <p>{error}</p>
        <button className="btn btn--primary" onClick={() => navigate("/browse")}>
          Back to Projects
        </button>
      </div>
    );
  }

  const isOwner = currentUserId && project && String(project.ownerId) === String(currentUserId);
  const isJoined = currentUserId && project && project.members.some((m) => String(m.userId) === String(currentUserId));

  return (
    <div className="project-details-page animate-fade-in">
      <div className="details-header">
        <button className="back-btn" onClick={() => navigate("/browse")}>
          <ArrowLeft size={16} /> Back to Projects
        </button>
      </div>

      <div className="details-layout-grid">
        {/* Left Side: Project details info */}
        <div className="details-main-card">
          <div className="details-title-section">
            <h1>{project.name}</h1>
            <p className="details-tagline">{project.description.slice(0, 120)}...</p>

            <div className="details-tech-tags">
              {project.skills.map((skill, idx) => (
                <span key={idx} className="tech-badge">
                  {skill.charAt(0).toUpperCase() + skill.slice(1).replace("-", " ")}
                </span>
              ))}
            </div>
          </div>

          {/* Quick Metrics Grid */}
          <div className="details-metrics-row">
            <div className="metric-box">
              <Calendar size={18} className="metric-icon" />
              <div className="metric-info">
                <span className="metric-label">Posted on</span>
                <span className="metric-value">
                  {new Date(project.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </div>
            </div>
            <div className="metric-box">
              <Clock size={18} className="metric-icon" />
              <div className="metric-info">
                <span className="metric-label">Duration</span>
                <span className="metric-value">{project.duration}</span>
              </div>
            </div>
            <div className="metric-box">
              <MapPin size={18} className="metric-icon" />
              <div className="metric-info">
                <span className="metric-label">Mode</span>
                <span className="metric-value">{project.mode}</span>
              </div>
            </div>
          </div>

          {/* Workspace Tabs: Rendered only for approved members/owners */}
          {(isOwner || isJoined) && (
            <div className="workspace-tabs">
              <button
                className={`workspace-tab-btn ${activeTab === "about" ? "workspace-tab-btn--active" : ""}`}
                onClick={() => setActiveTab("about")}
              >
                About Project
              </button>
              <button
                className={`workspace-tab-btn ${activeTab === "chat" ? "workspace-tab-btn--active" : ""}`}
                onClick={() => setActiveTab("chat")}
              >
                Team Workspace (Chat)
              </button>
            </div>
          )}

          {/* Tab content rendering */}
          {activeTab === "about" ? (
            <>
              {/* About Project description */}
              <div className="details-section">
                <h2>About Project</h2>
                <div className="details-description-text">
                  <p>{project.description}</p>
                </div>
              </div>

              {/* Owner details */}
              <div className="details-section">
                <h2>Project Owner</h2>
                <div className="owner-card">
                  <div className="owner-avatar">
                    <span className="avatar-placeholder">{project.ownerName.charAt(0)}</span>
                  </div>
                  <div className="owner-info">
                    <h3>{project.ownerName}</h3>
                    <p>Project Creator</p>
                  </div>
                </div>
              </div>

              {/* Team Members list */}
              <div className="details-section">
                <h2>Team Members ({project.members.length} / {project.teamSize})</h2>
                <div className="members-list-grid">
                  {project.members.map((member) => (
                    <div key={member.userId} className="member-item-card">
                      <div className="member-avatar-box">
                        {member.profilePhoto ? (
                          <img src={member.profilePhoto} alt={member.fullName} />
                        ) : (
                          <span className="avatar-placeholder">{member.fullName.charAt(0)}</span>
                        )}
                      </div>
                      <div className="member-item-info">
                        <h4>{member.fullName}</h4>
                        <p>{member.branch || "Student"} • {member.college ? member.college.split(" ")[0] : "College"}</p>
                        <span className="role-tag">{member.userId === project.ownerId ? "Lead" : "Teammate"}</span>
                      </div>
                      {isOwner && member.userId !== project.ownerId && (
                        <button
                          className="member-remove-btn"
                          onClick={() => handleRemoveMember(member.userId, member.fullName)}
                          title="Remove teammate"
                        >
                          <UserMinus size={16} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            /* Member-only live chat workspace */
            <div className="details-section workspace-chat-section">
              <h2>Team Chat Room</h2>
              <p className="workspace-chat-help">Use this private channel to coordinate tasks, share links, and schedule calls.</p>
              
              <div className="chat-messages-container">
                {chatMessages.length > 0 ? (
                  chatMessages.map((msg) => {
                    const isMe = currentUser && msg.user_id === currentUser.id;
                    return (
                      <div key={msg.id} className={`chat-message-bubble ${isMe ? "chat-message-bubble--me" : ""}`}>
                        {!isMe && (
                          <div className="chat-msg-avatar">
                            {msg.senderPhoto ? (
                              <img src={msg.senderPhoto} alt={msg.senderName} />
                            ) : (
                              <span>{msg.senderName.charAt(0)}</span>
                            )}
                          </div>
                        )}
                        <div className="chat-msg-content-wrapper">
                          {!isMe && <span className="chat-msg-sender">{msg.senderName}</span>}
                          <div className={`chat-msg-bubble-box ${msg.file_data ? "chat-msg-bubble-box--has-file" : ""}`}>
                            {msg.file_data && msg.file_type && msg.file_type.startsWith("image/") && (
                              <div className="chat-msg-attachment-image">
                                <img src={msg.file_data} alt={msg.file_name} className="chat-attachment-img" />
                              </div>
                            )}
                            
                            {msg.file_data && msg.file_type && !msg.file_type.startsWith("image/") && (
                              <a href={msg.file_data} download={msg.file_name} className="chat-msg-attachment-file">
                                <div className="file-attachment-card">
                                  <File size={20} className="file-icon" />
                                  <div className="file-details">
                                    <span className="file-name" title={msg.file_name}>{msg.file_name}</span>
                                    <span className="file-size">
                                      {msg.file_data ? `${Math.round((msg.file_data.length * 3) / 4 / 1024)} KB` : ""}
                                    </span>
                                  </div>
                                  <Download size={16} className="download-icon" />
                                </div>
                              </a>
                            )}

                            {msg.message && <p className="chat-msg-text-content">{msg.message}</p>}
                          </div>
                          <span className="chat-msg-timestamp">
                            {new Date(msg.created_at).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="chat-empty-state">
                    <p>No messages yet. Send a greeting to start collaborating!</p>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Attachment Preview Bar */}
              {attachment && (
                <div className="chat-attachment-preview-bar animate-fade-in">
                  <div className="preview-info">
                    {attachment.type.startsWith("image/") ? (
                      <Image size={16} className="preview-type-icon" />
                    ) : (
                      <File size={16} className="preview-type-icon" />
                    )}
                    <span className="preview-name">{attachment.name}</span>
                    <span className="preview-size">({Math.round(attachment.size / 1024)} KB)</span>
                  </div>
                  <button type="button" className="clear-attachment-btn" onClick={clearAttachment}>
                    <X size={14} />
                  </button>
                </div>
              )}

              <form onSubmit={handleSendMessage} className="chat-input-form">
                <label className="chat-attachment-trigger-label" title="Attach file (Max 5MB)">
                  <Paperclip size={18} />
                  <input
                    type="file"
                    onChange={handleFileChange}
                    style={{ display: "none" }}
                    disabled={isUploading}
                  />
                </label>
                
                <input
                  type="text"
                  placeholder={isUploading ? "Uploading file..." : "Send message or share a file..."}
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  required={!attachmentBase64}
                  disabled={isUploading}
                />
                <button type="submit" className="btn btn--primary send-chat-btn" disabled={isUploading}>
                  <Send size={16} /> Send
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Right Side: Skills match status and actions */}
        <div className="details-sidebar">
          <div className="sidebar-card match-score-card">
            <div className="radial-match-score">
              <svg viewBox="0 0 36 36" className={`circular-chart ${matchScore >= 80 ? 'chart-emerald' : matchScore >= 50 ? 'chart-indigo' : 'chart-slate'}`}>
                <path
                  className="circle-bg"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="circle"
                  strokeDasharray={`${matchScore}, 100`}
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <text x="18" y="20.35" className="percentage">
                  {matchScore}%
                </text>
              </svg>
              <h3>Match Score</h3>
            </div>

            {/* Required Skills Checklist */}
            <div className="required-skills-checklist">
              <h4>Required Skills</h4>
              <ul className="skills-checklist">
                {project.skills.map((skill, index) => {
                  const isMatched = userSkills.some(
                    (us) => us.toLowerCase() === skill.toLowerCase()
                  );
                  return (
                    <li key={index} className={`checklist-item ${isMatched ? "checklist-item--matched" : ""}`}>
                      <span className="checklist-icon">
                        {isMatched ? <Check size={14} strokeWidth={3} /> : <Plus size={14} />}
                      </span>
                      <span>{skill.charAt(0).toUpperCase() + skill.slice(1).replace("-", " ")}</span>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Action buttons */}
            <div className="action-buttons-box">
              {error && <p className="error-text">⚠️ {error}</p>}

              {isOwner ? (
                <div className="status-badge owner-badge">You are the Owner</div>
              ) : isJoined ? (
                <div className="status-badge joined-badge">Joined Team</div>
              ) : requestStatus === "Pending" ? (
                <button className="btn btn--secondary request-btn" disabled>
                  Request Pending
                </button>
              ) : (
                <button
                  className="btn btn--primary request-btn"
                  onClick={handleRequestJoin}
                  disabled={requestStatus === "Submitting"}
                >
                  {requestStatus === "Submitting" ? "Sending..." : "Request to Join"}
                </button>
              )}

              <button className="btn btn--secondary save-btn">
                <Bookmark size={16} /> Save Project
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
