import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';
import { WebSocketService } from '../services/websocket';
import Sidebar from '../components/Sidebar';
import ChatWindow from '../components/ChatWindow';
import { Menu, X } from 'lucide-react';

export default function ChatPage() {
  const { user } = useAuth();
  const { setOnlineUsers } = useChat();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) {
        setSidebarOpen(true);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (user?.id) {
      WebSocketService.connect(user.id, {
        onMessage: (message) => console.log('Message:', message),
        onTyping: (indicator) => console.log('Typing:', indicator),
        onStatusChange: (status) => {
          setOnlineUsers((prev) => [...prev, status]);
        },
      }).catch((error) => {
        console.error('Initial realtime connection failed', error);
      });

      return () => {
        WebSocketService.disconnect();
      };
    }
  }, [user, setOnlineUsers]);

  return (
    <div className="flex h-screen bg-adda-gradient dark:bg-adda-gradient-dark">
      {/* Sidebar */}
      {isMobile && sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40" onClick={() => setSidebarOpen(false)} />
      )}

      <div
        className={`fixed md:relative z-50 md:z-0 transition-all duration-300 ${
          sidebarOpen ? 'w-full md:w-80' : 'w-0'
        }`}
      >
        {sidebarOpen && <Sidebar onClose={() => setSidebarOpen(false)} />}
      </div>

      {/* Chat Window */}
      <div className="flex-1 flex flex-col relative">
        {/* Mobile Header */}
        {isMobile && (
          <div className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2">
              {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <h1 className="text-xl font-bold text-adda-red">Adda</h1>
            <div className="w-8"></div>
          </div>
        )}

        <ChatWindow />
      </div>
    </div>
  );
}
