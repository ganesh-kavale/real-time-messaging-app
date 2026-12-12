import React, { createContext, useContext, useState } from "react";

const ChatContext = createContext();

export const ChatProvider = ({ children }) => {

    const [groupId, setGroupId] = useState("");
    const [currentUser, setCurrentUser] = useState("");
    const [connected, setConnected] = useState(false);

    const [token, setToken] = useState(null);

    return (
        <ChatContext.Provider
            value={{
                groupId,
                setGroupId,
                currentUser,
                setCurrentUser,
                connected,
                setConnected,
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