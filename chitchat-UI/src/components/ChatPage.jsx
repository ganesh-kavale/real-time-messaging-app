
import React, { useEffect, useRef, useState } from "react";
import { MdSend } from "react-icons/md";

import {
  FiBriefcase,
  FiHash,
  FiLogOut,
  FiMessageSquare,
  FiUsers,
  FiX,
  FiChevronDown,
} from "react-icons/fi";

import { useNavigate } from "react-router";
import SockJS from "sockjs-client";
import { Stomp } from "@stomp/stompjs";
import toast from "react-hot-toast";

import useChatContext from "../context/ChatContext";
import { baseURL } from "../config/AxiosHelper";
import {
  getMessagess,
  getTeamMembers,
} from "../services/RoomService";
import { timeAgo } from "../config/helper";

import "../css/chat-area.css";

const ChatPage = () => {

  const {
    groupId,
    currentUser,
    connected,
    setConnected,
    isSessionLoading,
    token,
    setGroupId,
    setCurrentUser,
    setToken,
  } = useChatContext();

  const navigate = useNavigate();

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [typingUsers, setTypingUsers] = useState([]);
  const [membersOpen, setMembersOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const [teamMembers, setTeamMembers] = useState([]);
  const [totalMembers, setTotalMembers] = useState(0);

  const [activeTab, setActiveTab] = useState("tab1");

  const stompClientRef = useRef(null);
  const typingTimeouts = useRef({});
  const chatBoxRef = useRef(null);
  const [stompConnected, setStompConnected] = useState(false);

  const activeTypingUser = typingUsers[0] || "";

  // Redirect if disconnected
  useEffect(() => {
    if (!connected && !isSessionLoading) {
      navigate("/");
    }
  }, [connected, isSessionLoading, navigate]);

  // Load previous messages
  useEffect(() => {
    let isMounted = true;

    const loadMessages = async () => {
      try {
        if (!groupId || !connected) return;

const messages = await getMessagess(groupId, 50, 0, token);

        if (isMounted) {
          setMessages(
            Array.isArray(messages) ? messages : []
          );
        }

      } catch (error) {
        if (isMounted) {
          toast.error("Failed to load messages");
        }
      }
    };

    loadMessages();

    return () => {
      isMounted = false;
    };

  }, [connected, groupId, token]);

  // Scroll to latest message
  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scroll({
        top: chatBoxRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages]);

// WebSocket connection
useEffect(() => {
  if (!groupId || !currentUser || !token || !connected) {
    if (stompClientRef.current?.connected) {
      stompClientRef.current.disconnect();
    }

    stompClientRef.current = null;
    setStompConnected(false);
    return;
  }

  let isMounted = true;

  const jwtToken = localStorage.getItem("accessToken");

  if (!jwtToken) {
    console.error("JWT Token not found");
    return;
  }

  console.log("Connecting STOMP with token");

  // Pass token as query param for handshake
  const socket = new SockJS(
    `${baseURL}/chat?token=${encodeURIComponent(jwtToken)}`
  );

  const client = Stomp.over(socket);

  client.debug = () => {};

  const handleFailure = (error) => {
    if (!isMounted) return;

    console.error("STOMP Connection Error:", error);

    setStompConnected(false);

    localStorage.removeItem("chatSession");
    localStorage.removeItem("accessToken");

    setConnected(false);
    setGroupId("");
    setCurrentUser("");
    setToken(null);

    toast.error("Connection lost. Please login again.");
  };

  client.onWebSocketClose = handleFailure;
  client.onStompError = handleFailure;

  stompClientRef.current = client;

  client.connect(
    {
      Authorization: `Bearer ${jwtToken}`,
    },
    () => {
      if (!isMounted) return;

      console.log("STOMP Connected");
      setStompConnected(true);

      client.subscribe(`/topic/group/${groupId}`, (message) => {
        try {
          const data = JSON.parse(message.body);

          setMessages((prev) => [...prev, data]);
        } catch (err) {
          console.error("Message Parse Error:", err);
        }
      });

      client.subscribe(`/topic/typing/${groupId}`, (message) => {
        try {
          const data = JSON.parse(message.body);

          if (
            data.username &&
            data.username !== currentUser
          ) {
            setTypingUsers((prev) =>
              prev.includes(data.username)
                ? prev
                : [...prev, data.username]
            );

            clearTimeout(
              typingTimeouts.current[data.username]
            );

            typingTimeouts.current[data.username] =
              setTimeout(() => {
                setTypingUsers((prev) =>
                  prev.filter(
                    (u) => u !== data.username
                  )
                );

                delete typingTimeouts.current[
                  data.username
                ];
              }, 3000);
          }
        } catch (err) {
          console.error("Typing Parse Error:", err);
        }
      });
    },
    handleFailure
  );

  return () => {
    isMounted = false;

    Object.values(typingTimeouts.current).forEach(
      clearTimeout
    );

    typingTimeouts.current = {};

    setTypingUsers([]);
    setStompConnected(false);

    if (client.connected) {
      client.disconnect(() => {
        console.log("STOMP Disconnected");
      });
    }

    if (stompClientRef.current === client) {
      stompClientRef.current = null;
    }
  };
}, [
  groupId,
  currentUser,
  token,
  connected,
  setConnected,
  setGroupId,
  setCurrentUser,
  setToken,
]);  // Send message
  const sendMessage = () => {
    const client = stompClientRef.current;

    // Log objects as objects (not by concatenating them into a string).
    console.log("STOMP client:", client);
    console.log("STOMP client ref:", stompClientRef);
    console.log("STOMP connected state:", client?.connected);

    if (!input.trim()) return;

    if (!client || !client.connected || !stompConnected) {
      toast.error("Chat server is not connected yet. Please wait.");
      return;
    }

    const message = {
      sender: currentUser,
      content: input.trim(),
      groupId,
    };

    try {
      client.send(
        `/app/sendMessage/${groupId}`,
        {},
        JSON.stringify(message)
      );
      setInput("");
    } catch (error) {
      console.error("Failed to send message:", error);
      toast.error("Message could not be sent");
    }
  };

  // Handle typing
  const handleInputChange = (event) => {

    const value = event.target.value;

    setInput(value);

    const client = stompClientRef.current;

    if (client && client.connected && stompConnected && value.trim()) {

      client.send(
        "/app/typing",
        {},
        JSON.stringify({
          groupId: groupId,
          username: currentUser,
        })
      );

    }
  };

  // Logout
  const handleLogout = () => {
    const client = stompClientRef.current;

    setStompConnected(false);

    if (client) {
      try {
        if (client.connected) {
          client.disconnect();
        }
      } catch (error) {
        console.warn("Error during STOMP logout:", error);
      }
    }

    stompClientRef.current = null;
    setConnected(false);
    setGroupId("");
    setCurrentUser("");
    setToken(null);
    localStorage.removeItem("chatSession");
    localStorage.removeItem("accessToken");

    navigate("/");
  };

  // User initials
  const userInitials = (currentUser || "U")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  // Load team members
  useEffect(() => {

    let isMounted = true;

    const loadTeamMembers = async () => {

      try {

        if (!groupId || !connected) return;

        const response = await getTeamMembers(groupId, token);

        if (isMounted) {

          const members = Array.isArray(response)
            ? response
            : [];

          setTeamMembers(members);
          setTotalMembers(members.length);
        }

      } catch (error) {

        if (isMounted) {
          toast.error("Failed to load Team Members");
        }

      }
    };

    loadTeamMembers();

    return () => {
      isMounted = false;
    };

  }, [connected, groupId]);

  // Close dialogs using Escape
  useEffect(() => {

    const handleEscape = (event) => {

      if (event.key === "Escape") {
        setMembersOpen(false);
        setIsMenuOpen(false);
      }

    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener(
        "keydown",
        handleEscape
      );
    };

  }, []);

  // Tab change
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setIsMenuOpen(false);
  };

  return (
    <div className="office-chat">

      {/* HEADER */}
      <header className="office-topbar">

        <a
          className="office-brand"
          href="/"
          aria-label="Rialz workspace home"
        >
          <img className="office-brand__logo" src="/rialz-logo.svg" alt="Rialz - Create. Connect. Belong." />
        </a>

        <div className="office-topbar__room">

          {/* DESKTOP TABS */}
          <div className="office-topbar__room-desktop">

            <div className="office-tabs">

              <div className="office-tabs__header">

                <button
                  className={
                    activeTab === "tab1" ? "active" : ""
                  }
                  onClick={() => handleTabChange("tab1")}
                >
                  Chat
                </button>

                <button
                  className={
                    activeTab === "tab2" ? "active" : ""
                  }
                  onClick={() => handleTabChange("tab2")}
                >
                  Reel N ROLL
                </button>

                <button
                  className={
                    activeTab === "tab3" ? "active" : ""
                  }
                  onClick={() => handleTabChange("tab3")}
                >
                  SCROLLS
                </button>

              </div>
            </div>
          </div>

          {/* MOBILE TABS */}
          <div className="office-topbar__room-mobile">

            <button
              type="button"
              className="office-topbar__dropdown-btn"
              onClick={() =>
                setIsMenuOpen((prev) => !prev)
              }
              aria-expanded={isMenuOpen}
              aria-haspopup="true"
            >
              <FiBriefcase />

              <span>Team workspace</span>

              <FiChevronDown
                className={isMenuOpen ? "is-open" : ""}
              />
            </button>

            {isMenuOpen && (
              <div className="office-topbar__dropdown-menu">

                <div className="office-tabs">

                  <div className="office-tabs__header_mobile">

                    <button
                      className={`office-topbar__dropdown-item ${activeTab === "tab1" ? "active" : ""
                        }`}
                      onClick={() => handleTabChange("tab1")}
                    >
                      Chat
                    </button>

                    <button
                      className={`office-topbar__dropdown-item ${activeTab === "tab2" ? "active" : ""
                        }`}
                      onClick={() => handleTabChange("tab2")}
                    >
                      Reel N ROLL
                    </button>

                    <button
                      className={`office-topbar__dropdown-item ${activeTab === "tab3" ? "active" : ""
                        }`}
                      onClick={() => handleTabChange("tab3")}
                    >
                      SCROLLS
                    </button>

                  </div>
                </div>
              </div>
            )}

          </div>

        </div>

        {/* HEADER ACTIONS */}
        <div className="office-topbar__actions">

          <div className="office-user">

            <span className="office-avatar">
              {userInitials}
            </span>

            <span className="office-user__name">
              {currentUser}
            </span>

          </div>

          <button
            className="office-leave-button"
            type="button"
            onClick={handleLogout}
            aria-label="Leave team"
            title="Leave team"
          >
            <FiLogOut />
            <span>Leave</span>
          </button>

        </div>

      </header>

      {/* MAIN LAYOUT */}
      <div className="office-layout">

        {/* SIDEBAR */}
        <aside
          className="office-sidebar"
          aria-label="Workspace navigation"
        >

          <div className="office-sidebar__section">

            <p className="office-sidebar__label">
              WORKSPACE
            </p>

            <div className="office-workspace-item">

              <span className="office-workspace-item__icon">
                <FiBriefcase />
              </span>

              <span className="office-workspace-item__text">
                <strong>Team workspace</strong>
                <small>{groupId}</small>
              </span>

            </div>

          </div>

          <nav
            className="office-sidebar__section"
            aria-label="Teams"
          >

            <p className="office-sidebar__label">
              TEAMS
            </p>

            <button
              className="office-room-link"
              type="button"
              aria-current="page"
              aria-haspopup="dialog"
              aria-expanded={membersOpen}
              onClick={() => setMembersOpen(true)}
            >
              <FiHash />
              <span>{groupId || "Team"}</span>
            </button>

          </nav>

          <div className="office-sidebar__profile">

            <span className="office-avatar office-avatar--small">
              {userInitials}
            </span>

            <span className="office-sidebar__profile-copy">
              <strong>{currentUser}</strong>
              <small>Signed in</small>
            </span>

          </div>

        </aside>

        {/* CHAT TAB */}
        {activeTab === "tab1" && (

          <section
            className="office-conversation"
            aria-label={`Messages in ${groupId}`}
          >

            <header className="conversation-header">

              <div className="conversation-heading">

                <span className="conversation-heading__icon">
                  <FiHash />
                </span>

                <span className="conversation-heading__text">
                  <h1>{groupId}</h1>
                  <span>Team</span>
                </span>

              </div>

              <button
                className="team-members-trigger"
                type="button"
                aria-haspopup="dialog"
                aria-expanded={membersOpen}
                aria-label={`View ${totalMembers} team members`}
                onClick={() => setMembersOpen(true)}
              >
                <FiUsers />
                <span>{totalMembers} Team Members</span>
              </button>

            </header>

            {/* MESSAGES */}
            <div
              className="conversation-messages"
              ref={chatBoxRef}
            >

              {messages.length === 0 ? (

                <div className="conversation-empty">

                  <span className="conversation-empty__icon">
                    <FiMessageSquare />
                  </span>

                  <h2>Welcome to {groupId}</h2>

                  <p>
                    Your team's conversation starts here.
                  </p>

                </div>

              ) : (

                messages.map((message, index) => {

                  const senderInitials =
                    (message.sender || "U")
                      .trim()
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((part) =>
                        part[0]?.toUpperCase()
                      )
                      .join("");

                  return (

                    <article
                      key={`${message.timeStamp || "message"
                        }-${index}`}
                      className={`message-row ${message.sender === currentUser
                          ? "message-row--self"
                          : ""
                        }`}
                    >

                      <span className="office-avatar office-avatar--message">
                        {senderInitials}
                      </span>

                      <div className="message-main">

                        <div className="message-meta">

                          <strong>{message.sender}</strong>

                          <time>
                            {timeAgo(message.timeStamp)}
                          </time>

                        </div>

                        <p className="message-text">
                          {message.content}
                        </p>

                      </div>

                    </article>

                  );

                })

              )}

              {/* TYPING INDICATOR */}
              {activeTypingUser && (

                <div
                  className="typing-indicator"
                  aria-live="polite"
                >
                  {activeTypingUser} is typing...
                </div>

              )}

            </div>

            {/* MESSAGE INPUT */}
            <div className="conversation-composer">

              <input
                value={input}
                onChange={handleInputChange}
                onKeyDown={(event) => {

                  if (
                    event.key === "Enter" &&
                    !event.shiftKey
                  ) {
                    event.preventDefault();
                    sendMessage();
                  }

                }}
                type="text"
                className="chat-input"
                aria-label="Write a message"
                placeholder={
                  activeTypingUser
                    ? `${activeTypingUser} is typing...`
                    : `Message ${groupId}`
                }
              />

              <button
                className="send-btn"
                type="button"
                onClick={sendMessage}
                aria-label="Send message"
                title="Send message"
              >
                <MdSend />
              </button>

            </div>

          </section>

        )}

        {/* REEL N ROLL TAB */}
        {activeTab === "tab2" && (
          <section className="office-workspace-view" aria-label="Reel and roll">
            <header className="workspace-view-header">
              <div>
                <p className="workspace-view-eyebrow">TEAM FEED</p>
                <h1>Reel N Roll</h1>
              </div>
              <button type="button" className="workspace-view-action">New update</button>
            </header>

            <div className="workspace-feed">
              <article className="workspace-feed-card">
                <span className="workspace-feed-card__icon"><FiMessageSquare /></span>
                <div>
                  <p>Latest activity</p>
                  <h2>Team conversation</h2>
                  <span>{messages.length} messages in {groupId}</span>
                </div>
              </article>

              <article className="workspace-feed-card">
                <span className="workspace-feed-card__icon"><FiUsers /></span>
                <div>
                  <p>Team</p>
                  <h2>{totalMembers} members</h2>
                  <span>Everyone connected to this workspace</span>
                </div>
              </article>
            </div>
          </section>
        )}

        {/* SCROLLS TAB */}
        {activeTab === "tab3" && (
          <section className="office-workspace-view" aria-label="Workspace settings">
            <header className="workspace-view-header">
              <div>
                <p className="workspace-view-eyebrow">WORKSPACE</p>
                <h1>SCROLLS</h1>
              </div>
            </header>

            <div className="workspace-settings-list">
              <div className="workspace-setting-row">
                <div>
                  <strong>Team ID</strong>
                  <span>{groupId}</span>
                </div>
                <FiHash />
              </div>

              <div className="workspace-setting-row">
                <div>
                  <strong>Signed in as</strong>
                  <span>{currentUser}</span>
                </div>
                <span className="office-avatar office-avatar--small">{userInitials}</span>
              </div>
            </div>
          </section>
        )}

        {/* TEAM DETAILS */}
        <aside
          className="room-details"
          aria-label="Team details"
        >

          <h2>Team details</h2>

          <section className="room-details__section">

            <p className="room-details__label">
              TEAM ID
            </p>

            <p className="room-details__value">
              <FiHash />
              {groupId}
            </p>

          </section>

          <section className="room-details__section">

            <p className="room-details__label">
              SIGNED IN AS
            </p>

            <div className="room-details__member">

              <span className="office-avatar office-avatar--small">
                {userInitials}
              </span>

              <span>{currentUser}</span>

            </div>

          </section>

        </aside>

      </div>

      {/* TEAM MEMBERS MODAL */}
      {membersOpen && (

        <div
          className="team-members-backdrop"
          onClick={() => setMembersOpen(false)}
        >

          <section
            className="team-members-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="team-members-title"
            onClick={(event) => event.stopPropagation()}
          >

            <header className="team-members-dialog__header">

              <div>

                <h2 id="team-members-title">
                  Team members
                </h2>

                <p>
                  {groupId} · {totalMembers}{" "}
                  {totalMembers === 1 ? "person" : "people"}
                </p>

              </div>

              <button
                className="team-members-dialog__close"
                type="button"
                aria-label="Close team members"
                onClick={() => setMembersOpen(false)}
              >
                <FiX />
              </button>

            </header>

            <ul className="team-members-list">

              {teamMembers.map((member, index) => {

                const memberName =
                  typeof member === "string"
                    ? member
                    : member?.userName || "Unknown User";

                const initials = memberName
                  .trim()
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((part) =>
                    part[0]?.toUpperCase()
                  )
                  .join("");

                const isCurrentUser =
                  memberName.toLowerCase() ===
                  (currentUser || "").toLowerCase();

                return (

                  <li
                    className="team-member"
                    key={`${memberName}-${index}`}
                  >

                    <span className="office-avatar">
                      {initials}
                    </span>

                    <span className="team-member__name">
                      {memberName}
                    </span>

                    {isCurrentUser && (

                      <span className="team-member__you">
                        You
                      </span>

                    )}

                  </li>

                );

              })}

            </ul>

          </section>

        </div>

      )}

    </div>
  );
};

export default ChatPage;
