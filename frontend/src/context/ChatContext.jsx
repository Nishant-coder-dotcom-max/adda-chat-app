import React, { createContext, useState, useCallback } from 'react';

const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState(new Map());
  const [unreadMessages, setUnreadMessages] = useState(new Map());

  const addMessage = useCallback((chatId, message) => {
    setChats((prevChats) =>
      prevChats.map((chat) =>
        chat.id === chatId ? { ...chat, messages: [...(chat.messages || []), message] } : chat
      )
    );
  }, []);

  const markTyping = useCallback((userId, isTyping) => {
    setTypingUsers((prev) => {
      const newMap = new Map(prev);
      if (isTyping) {
        newMap.set(userId, true);
      } else {
        newMap.delete(userId);
      }
      return newMap;
    });
  }, []);

  const updateUnreadCount = useCallback((chatId, count) => {
    setUnreadMessages((prev) => new Map(prev).set(chatId, count));
  }, []);

  return (
    <ChatContext.Provider
      value={{
        chats,
        setChats,
        selectedChat,
        setSelectedChat,
        onlineUsers,
        setOnlineUsers,
        typingUsers,
        markTyping,
        addMessage,
        unreadMessages,
        updateUnreadCount,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = React.useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within ChatProvider');
  }
  return context;
};
