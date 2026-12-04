import React, { useEffect, useRef, useState } from "react";
import { MdSend } from "react-icons/md";
import {
  FiBriefcase,
  FiHash,
  FiLogOut,
  FiMessageSquare,
  FiUsers,
  FiX,
} from "react-icons/fi";
import useChatContext from "../context/ChatContext";
import { useNavigate } from "react-router";
import SockJS from "sockjs-client";
import { Stomp } from "@stomp/stompjs";
import toast from "react-hot-toast";
import { baseURL } from "../config/AxiosHelper";
import { getMessagess } from "../services/RoomService";

import { getTeamMembers } from "../services/RoomService";
import { timeAgo } from "../config/helper";
import '../css/chat-area.css';
import { GiBinoculars } from "react-icons/gi";
// import "./Tabs.css";

import {
  // FiBriefcase,
  FiChevronDown,
  // FiHash,
  // FiLogOut,
  // FiMessageSquare,
  // FiUsers,
  // FiX,
} from "react-icons/fi";

const ChatPage = () => {
  const {
    groupId,
    currentUser,
    connected,
    setConnected,
    setGroupId,
    setCurrentUser
  } = useChatContext();

  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [typingUsers, setTypingUsers] = useState([]);
  const [membersOpen, setMembersOpen] = useState(false);
  const activeTypingUser = typingUsers[0] || "";
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const [teamMembers, setTeamMembers] = useState([]);
  const [totalMembers, setTotalMembers] = useState(0);

  const stompClientRef = useRef(null);
  const typingTimeouts = useRef({});
  const chatBoxRef = useRef(null);

  const [activeTab, setActiveTab] = useState("tab1");



  // Redirect if not connected
  useEffect(() => {
    if (!connected) navigate("/");
  }, [connected]);

  // Load previous messages
  useEffect(() => {
    async function loadMessages() {
      try {
        const messages = await getMessagess(groupId);
        setMessages(messages);
      } catch (error) {
        toast.error("Failed to load messages");
      }
    }
    if (connected) loadMessages();
  }, [connected, groupId]);

  // Scroll down on new message
  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scroll({
        top: chatBoxRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages]);

  useEffect(() => {
    if (!membersOpen) return undefined;

    const closeOnEscape = (event) => {
      if (event.key === "Escape") setMembersOpen(false);
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [membersOpen]);

  // Initialize WebSocket and subscribe to group and typing topic
  useEffect(() => {
    const socket = new SockJS(`${baseURL}/chat`);
    const client = Stomp.over(socket);

    client.connect({}, () => {
      toast.success("Connected");

      stompClientRef.current = client;

      client.subscribe(`/topic/group/${groupId}`, (message) => {
        const newMessage = JSON.parse(message.body);
        setMessages((prev) => [...prev, newMessage]);
      });

      client.subscribe(`/topic/typing/${groupId}`, (message) => {
        const data = JSON.parse(message.body);
        if (data.username !== currentUser) {
          setTypingUsers((prev) => {
            if (!prev.includes(data.username)) {
              return [...prev, data.username];
            }
            return prev;
          });

          clearTimeout(typingTimeouts.current[data.username]);
          typingTimeouts.current[data.username] = setTimeout(() => {
            setTypingUsers((prev) => prev.filter((u) => u !== data.username));
          }, 3000);
        }
      });
    });

    return () => client.disconnect();
  }, [groupId, currentUser]);

  const sendMessage = () => {
    const client = stompClientRef.current;
    if (client && client.connected && input.trim()) {
      const message = {
        sender: currentUser,
        content: input,
        groupId: groupId,
      };
      client.send(`/app/sendMessage/${groupId}`, {}, JSON.stringify(message));
      setInput("");
    }
  };

  const handleInputChange = (e) => {
    setInput(e.target.value);

    const client = stompClientRef.current;
    if (client && client.connected) {
      client.send(
        "/app/typing",
        {},
        JSON.stringify({ groupId: groupId, username: currentUser })
      );
    }
  };

  const handleLogout = () => {
    if (stompClientRef.current?.connected) {
      stompClientRef.current.disconnect();
    }
    setConnected(false);
    setGroupId("");
    setCurrentUser("");
    navigate("/");
  };

  const userInitials = (currentUser || "U")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  const knownNames = [currentUser, ...typingUsers, ...messages.map((message) => message.sender)];
  const membersByName = new Map();
  knownNames.forEach((name) => {
    const displayName = name?.trim();
    const memberKey = displayName?.toLocaleLowerCase();
    if (displayName && !membersByName.has(memberKey)) {
      membersByName.set(memberKey, displayName);
    }
  });

  // Load team members
  useEffect(() => {
    async function loadTeamMembers() {
      try {
        const response = await getTeamMembers(groupId);

        setTeamMembers(response || []);
        setTotalMembers(response ? response.length : 0);

        console.log("totalMembers -->", response.length);
      } catch (error) {
        toast.error("Failed to load Team Members");
      }
    }

    if (connected && groupId) {
      loadTeamMembers();
    }
  }, [connected, groupId]);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };
  return (
    <div className="office-chat">
      <header className="office-topbar" >
        <a className="office-brand" href="/" aria-label="Meetin workspace home">
          <span className="office-brand__icon" aria-hidden="true">
            <FiMessageSquare />
          </span>
          <span>MEETIN</span>
        </a>

        <div className="office-topbar__room" aria-label="Current team">


          <div className="office-topbar__room" aria-label="Current team">

            {/* Desktop View */}
            <div className="office-topbar__room-desktop">



              {/* Tabs Section */}
              <div className="office-tabs">

                <div className="office-tabs__header">

                  <button
                    className={activeTab === "tab1" ? "active" : ""}
                    onClick={() => handleTabChange("tab1")}
                  >
                      {/* <FiBriefcase />                     Team workspace /  {groupId} */}
                      Chat
                  </button>

                  <button
                    className={activeTab === "tab2" ? "active" : ""}
                    onClick={() => handleTabChange("tab2")}
                  >
                    Reel N ROLL
                  </button>

                  <button
                    className={activeTab === "tab3" ? "active" : ""}
                    onClick={() => handleTabChange("tab3")}
                  >
                    SCROLLS
                  </button>

                </div>

              </div>
              {/* <GiBinoculars /> */}

            </div>

          </div>

          {/* Tab Content - Below Topbar */}
          <div className="office-tabs__content">

            {/* {activeTab === "tab1" && (
              <div>
                <h3>Members</h3>
                <p>Members content here</p>
              </div>
            )} */}

            {/* 
            {activeTab === "tab3" && (
              <div>
                <h3>Settings</h3>
                <p>Settings content here</p>
              </div>
            )} */}

          </div>


          {/* Mobile and Tablet Dropdown */}
          <div className="office-topbar__room-mobile">

            <button
              type="button"
              className="office-topbar__dropdown-btn"
              onClick={() => setIsMenuOpen(prev => !prev)}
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
                      className={`office-topbar__dropdown-item ${activeTab === "tab1" ? "active" : ""}`}
                      onClick={() => handleTabChange("tab1")}
                    >
                      Chat
                    </button>

                    <button
                      className={`office-topbar__dropdown-item ${activeTab === "tab2" ? "active" : ""}`}
                      onClick={() => handleTabChange("tab2")}
                    >
                      Reel N ROLL
                    </button>

                    <button
                      className={`office-topbar__dropdown-item ${activeTab === "tab3" ? "active" : ""}`}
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

        <div className="office-topbar__actions">
          <div className="office-user">
            <span className="office-avatar" aria-hidden="true">{userInitials}</span>
            <span className="office-user__name">{currentUser}</span>
          </div>
          <button
            className="office-leave-button"
            type="button"
            onClick={handleLogout}
            aria-label="Leave team"
            title="Leave team"
          >
            <FiLogOut aria-hidden="true" />
            <span>Leave</span>
          </button>
        </div>
      </header>

      <div className="office-layout">
        <aside className="office-sidebar" aria-label="Workspace navigation">
          <div className="office-sidebar__section">
            <p className="office-sidebar__label">WORKSPACE</p>
            <div className="office-workspace-item">
              <span className="office-workspace-item__icon" aria-hidden="true">
                <FiBriefcase />
              </span>
              <span className="office-workspace-item__text">
                <strong>Team workspace</strong>
                <small>{groupId}</small>
              </span>
            </div>
          </div>

          <nav className="office-sidebar__section" aria-label="Teams">
            <p className="office-sidebar__label">TEAMS</p>
            <button
              className="office-room-link"
              type="button"
              aria-current="page"
              aria-haspopup="dialog"
              aria-expanded={membersOpen}
              onClick={() => setMembersOpen(true)}
            >
              <FiHash aria-hidden="true" />
              <span>{groupId || "Team"}</span>
            </button>
          </nav>

          <div className="office-sidebar__profile">
            <span className="office-avatar office-avatar--small" aria-hidden="true">
              {userInitials}
            </span>
            <span className="office-sidebar__profile-copy">
              <strong>{currentUser}</strong>
              <small>Signed in</small>
            </span>
          </div>
        </aside>



        {activeTab === "tab1" && (


          <section className="office-conversation" aria-label={`Messages in ${groupId}`}>
            <header className="conversation-header">
              <div className="conversation-heading">
                <span className="conversation-heading__icon" aria-hidden="true">
                  <FiHash />
                </span>
                <span className="conversation-heading__text">
                  <h1>{groupId}</h1>
                  <span>Team</span>
                </span>
              </div>
              {/* <span className="conversation-kind">TEAM CONVERSATION</span> */}

              <button
                className="team-members-trigger"
                type="button"
                aria-haspopup="dialog"
                aria-expanded={membersOpen}
                aria-label={`View ${totalMembers} team members`}
                onClick={() => setMembersOpen(true)}
              >
                <FiUsers aria-hidden="true" />
                <span>{totalMembers} Team Members</span>
              </button>

            </header>

            <div className="conversation-messages" ref={chatBoxRef}>
              {messages.length === 0 ? (
                <div className="conversation-empty">
                  <span className="conversation-empty__icon" aria-hidden="true">
                    <FiMessageSquare />
                  </span>
                  <h2>Welcome to {groupId}</h2>
                  <p>Your team's conversation starts here.</p>
                </div>
              ) : (
                messages.map((message, index) => {
                  const senderInitials = (message.sender || "U")
                    .trim()
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((part) => part[0]?.toUpperCase())
                    .join("");

                  return (
                    <article
                      key={`${message.timeStamp || "message"}-${index}`}
                      className={`message-row ${message.sender === currentUser ? "message-row--self" : ""}`}
                    >
                      <span className="office-avatar office-avatar--message" aria-hidden="true">
                        {senderInitials}
                      </span>
                      <div className="message-main">
                        <div className="message-meta">
                          <strong>{message.sender}</strong>
                          <time>{timeAgo(message.timeStamp)}</time>
                        </div>
                        <p className="message-text">{message.content}</p>
                      </div>
                    </article>
                  );
                })
              )}

              {activeTypingUser && (
                <div className="typing-indicator" aria-live="polite">
                  {activeTypingUser} is typing...
                </div>
              )}
            </div>

            <div className="conversation-composer">
              <input
                value={input}
                onChange={handleInputChange}
                onKeyDown={(event) => event.key === "Enter" && sendMessage()}
                type="text"
                className="chat-input"
                aria-label="Write a message"
                placeholder={activeTypingUser ? `${activeTypingUser} is typing...` : `Message ${groupId}`}
              />
              <button
                className="send-btn"
                type="button"
                onClick={sendMessage}
                aria-label="Send message"
                title="Send message"
              >
                <MdSend aria-hidden="true" />
              </button>
            </div>
          </section>
        )}


        {activeTab === "tab2" && (
          <div>
            <h3>Messages</h3>
            <p>Messages content here</p>
          </div>
        )}


        {activeTab === "tab3" && (
          <div>
            <h3>Settings</h3>
            <p>Settings content here</p>
          </div>
        )}

        <aside className="room-details" aria-label="Team details">
          <h2>Team details</h2>
          <section className="room-details__section">
            <p className="room-details__label">TEAM ID</p>
            <p className="room-details__value"><FiHash aria-hidden="true" />{groupId}</p>
          </section>
          <section className="room-details__section">
            <p className="room-details__label">SIGNED IN AS</p>
            <div className="room-details__member">
              <span className="office-avatar office-avatar--small" aria-hidden="true">
                {userInitials}
              </span>
              <span>{currentUser}</span>
            </div>
          </section>
        </aside>
      </div>

      {membersOpen && (
        <div className="team-members-backdrop" onClick={() => setMembersOpen(false)}>
          <section
            className="team-members-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="team-members-title"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="team-members-dialog__header">
              <div>
                <h2 id="team-members-title">Team members</h2>
                <p>{groupId} · {totalMembers} {totalMembers === 1 ? "person" : "people"}</p>
              </div>
              <button
                className="team-members-dialog__close"
                type="button"
                aria-label="Close team members"
                onClick={() => setMembersOpen(false)}
              >
                <FiX aria-hidden="true" />
              </button>
            </header>
            <ul className="team-members-list">
              {teamMembers.map((member) => {
                const memberName = typeof member === "string"
                  ? member
                  : member.userName;

                const initials = memberName
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((part) => part[0]?.toUpperCase())
                  .join("");

                const isCurrentUser =
                  memberName.toLowerCase() === currentUser.toLowerCase();

                return (
                  <li className="team-member" key={memberName}>
                    <span className="office-avatar" aria-hidden="true">
                      {initials}
                    </span>

                    <span className="team-member__name">{memberName}</span>

                    {isCurrentUser && (
                      <span className="team-member__you">You</span>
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
