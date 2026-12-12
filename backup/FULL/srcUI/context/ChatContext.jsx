import React, { createContext, useContext, useEffect, useState } from "react";
import { getTeamMembers } from "../services/RoomService";

const ChatContext = createContext();
const SESSION_STORAGE_KEY = "chatSession";

const readStoredSession = () => {
    try {
        const session = JSON.parse(localStorage.getItem(SESSION_STORAGE_KEY));
        return session?.groupId && session?.currentUser && session?.token
            ? session
            : null;
    } catch {
        return null;
    }
};

export const ChatProvider = ({ children }) => {
    const [storedSession] = useState(readStoredSession);
    const [groupId, setGroupId] = useState(storedSession?.groupId || "");
    const [currentUser, setCurrentUser] = useState(storedSession?.currentUser || "");
    const [connected, setConnected] = useState(false);
    const [token, setToken] = useState(storedSession?.token || null);
    const [isSessionLoading, setIsSessionLoading] = useState(Boolean(storedSession));

    useEffect(() => {
        if (!storedSession) return undefined;

        let isActive = true;

        const restoreSession = async () => {
            try {
                await getTeamMembers(storedSession.groupId, storedSession.token);
                if (isActive) setConnected(true);
            } catch (error) {
                if (!isActive) return;

                const status = error?.response?.status;
                if (status === 401) {
                    localStorage.removeItem(SESSION_STORAGE_KEY);
                    localStorage.removeItem("accessToken");
                    setGroupId("");
                    setCurrentUser("");
                    setToken(null);
                    setConnected(false);
                } else {
                    setConnected(true);
                }
            } finally {
                if (isActive) setIsSessionLoading(false);
            }
        };

        restoreSession();

        return () => {
            isActive = false;
        };
    }, [storedSession]);

    useEffect(() => {
        if (connected && groupId && currentUser && token) {
            localStorage.setItem("accessToken", token);
            localStorage.setItem(
                SESSION_STORAGE_KEY,
                JSON.stringify({ groupId, currentUser, token })
            );
        }
    }, [connected, currentUser, groupId, token]);

    return (
        <ChatContext.Provider
            value={{
                groupId,
                setGroupId,
                currentUser,
                setCurrentUser,
                connected,
                setConnected,
                isSessionLoading,
                token,
                setToken
            }}
        >
            {children}
        </ChatContext.Provider>
    );
};

export default function useChatContext() {
    return useContext(ChatContext);
}