import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { userAPI, chatAPI } from '../services/api';
import { Search, Plus, LogOut, Moon, Sun } from 'lucide-react';
import { useChat } from '../context/ChatContext';

export default function Sidebar({ onClose }) {
  const { user, logout } = useAuth();
  const { selectedChat, setSelectedChat } = useChat();
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [darkMode, setDarkMode] = useState(localStorage.getItem('darkMode') === 'true');
  const [unreadCounts, setUnreadCounts] = useState({});

  useEffect(() => {
    fetchUsers();
    const interval = setInterval(fetchUsers, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('darkMode', darkMode);
  }, [darkMode]);

  const fetchUsers = async () => {
    try {
      const response = await userAPI.getAllUsers();
      const allUsers = response.data.data.filter((u) => u.id !== user?.id);
      setUsers(allUsers);

      if (selectedChat?.id) {
        const refreshedSelectedChat = allUsers.find((u) => u.id === selectedChat.id);
        if (refreshedSelectedChat) {
          setSelectedChat(refreshedSelectedChat);
        }
      }

      // Fetch unread counts
      for (const u of allUsers) {
        const countResponse = await chatAPI.getUnreadCount(user?.id, u.id);
        setUnreadCounts((prev) => ({
          ...prev,
          [u.id]: countResponse.data.data,
        }));
      }
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
  };

  const handleUserSelect = (selectedUser) => {
    setSelectedChat(selectedUser);
    if (window.innerWidth < 768) {
      onClose();
    }
  };

  const handleLogout = () => {
    logout();
  };

  const filteredUsers = users.filter((u) =>
    u.fullName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="adda-sidebar flex flex-col h-screen">
      {/* Header */}
      <div className="p-4 bg-gradient-to-r from-adda-red to-adda-maroon">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-white">🧡 Adda</h1>
          <div className="flex gap-2">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 hover:bg-white/20 rounded-lg transition"
            >
              {darkMode ? <Sun size={20} className="text-white" /> : <Moon size={20} className="text-white" />}
            </button>
            <button
              onClick={handleLogout}
              className="p-2 hover:bg-white/20 rounded-lg transition"
            >
              <LogOut size={20} className="text-white" />
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-white"
          />
        </div>
      </div>

      {/* User Profile */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-adda-red rounded-full flex items-center justify-center text-white font-bold">
            {user?.fullName?.[0]?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-gray-900 dark:text-white truncate">{user?.fullName}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user?.email}</p>
          </div>
          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
        </div>
      </div>

      {/* Users List */}
      <div className="flex-1 overflow-y-auto">
        {filteredUsers.map((u) => (
          <button
            key={u.id}
            onClick={() => handleUserSelect(u)}
            className={`w-full p-4 border-b border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 transition text-left ${
              selectedChat?.id === u.id ? 'bg-adda-red/10 dark:bg-adda-red/5' : ''
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="relative">
                  <div className="w-10 h-10 bg-adda-terracotta rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">
                    {u.fullName?.[0]?.toUpperCase()}
                  </div>
                  {u.isOnline && (
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 dark:text-white truncate">{u.fullName}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{u.status || 'Available'}</p>
                </div>
              </div>
              {unreadCounts[u.id] > 0 && (
                <div className="ml-2 bg-adda-red text-white text-xs font-bold px-2 py-1 rounded-full flex-shrink-0">
                  {unreadCounts[u.id]}
                </div>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
