import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';
import { chatAPI } from '../services/api';
import { WebSocketService } from '../services/websocket';
import { Send, Plus, Smile, Phone, Video, PhoneOff, Mic, MicOff, VideoOff } from 'lucide-react';
import MessageBubble from './MessageBubble';

const QUICK_EMOJIS = ['😀', '😂', '😍', '😎', '😭', '👍', '🙏', '🔥', '❤️', '🎉', '🤔', '👋'];
const INLINE_IMAGE_MAX_BYTES = 45000;
const RTC_CONFIGURATION = {
  iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
};

export default function ChatWindow() {
  const { user } = useAuth();
  const { selectedChat, setSelectedChat } = useChat();
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [attachmentNotice, setAttachmentNotice] = useState('');
  const [callNotice, setCallNotice] = useState('');
  const [incomingCall, setIncomingCall] = useState(null);
  const [callState, setCallState] = useState({
    status: 'idle',
    mode: 'audio',
    peerUserId: null,
    peerName: '',
    muted: false,
    cameraEnabled: true,
  });
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const fileInputRef = useRef(null);
  const peerConnectionRef = useRef(null);
  const localStreamRef = useRef(null);
  const remoteStreamRef = useRef(null);
  const pendingOfferRef = useRef(null);
  const pendingIceCandidatesRef = useRef([]);
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const remoteAudioRef = useRef(null);
  const callStateRef = useRef(callState);
  const selectedChatRef = useRef(selectedChat);
  const userRef = useRef(user);

  useEffect(() => {
    if (selectedChat?.id) {
      fetchMessages();
      const interval = setInterval(fetchMessages, 3000);
      return () => clearInterval(interval);
    }
  }, [selectedChat]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    callStateRef.current = callState;
  }, [callState]);

  useEffect(() => {
    selectedChatRef.current = selectedChat;
  }, [selectedChat]);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  useEffect(() => {
    setShowEmojiPicker(false);
    setAttachmentNotice('');
  }, [selectedChat?.id]);

  useEffect(() => {
    WebSocketService.setHandlers({
      onCallSignal: handleCallSignal,
    });

    return () => {
      WebSocketService.setHandlers({
        onCallSignal: null,
      });
      releaseCallResources();
    };
  }, []);

  useEffect(() => {
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = localStreamRef.current;
    }
  }, [callState.status, callState.mode]);

  useEffect(() => {
    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = remoteStreamRef.current;
    }
    if (remoteAudioRef.current) {
      remoteAudioRef.current.srcObject = remoteStreamRef.current;
    }
  }, [callState.status, callState.mode]);

  const fetchMessages = async () => {
    if (!selectedChat?.id) return;
    try {
      const response = await chatAPI.getChatHistory(user?.id, selectedChat.id);
      setMessages(response.data.data || []);

      // Mark messages as read
      for (const msg of response.data.data) {
        if (!msg.isSeen && msg.receiverId === user?.id) {
          await chatAPI.markMessageAsRead(msg.id);
        }
      }
    } catch (error) {
      console.error('Failed to fetch messages:', error);
    }
  };

  const sendChatMessage = async ({ message, messageType = 'TEXT', fileUrl = '', fileName = '' }) => {
    const messageData = {
      senderId: user?.id,
      receiverId: selectedChat.id,
      message,
      messageType,
      fileUrl,
      fileName,
    };

    const response = await chatAPI.sendMessage(messageData);
    setMessages((prev) => [...prev, response.data.data]);
    WebSocketService.sendMessage(messageData);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputValue.trim() || !selectedChat?.id) return;

    try {
      await sendChatMessage({
        message: inputValue,
        messageType: 'TEXT',
      });
      setInputValue('');
      setIsTyping(false);
      setShowEmojiPicker(false);
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const handleTyping = (value) => {
    setInputValue(value);
    setIsTyping(true);

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    WebSocketService.sendTyping({
      senderId: user?.id,
      senderName: user?.fullName,
      receiverId: selectedChat?.id,
      isTyping: true,
    });

    typingTimeoutRef.current = setTimeout(() => {
      WebSocketService.sendTyping({
        senderId: user?.id,
        senderName: user?.fullName,
        receiverId: selectedChat?.id,
        isTyping: false,
      });
      setIsTyping(false);
    }, 1000);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const ensureRemoteStream = () => {
    if (!remoteStreamRef.current) {
      remoteStreamRef.current = new MediaStream();
    }
    return remoteStreamRef.current;
  };

  const attachLocalStream = async (mode) => {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: true,
      video: mode === 'video',
    });
    localStreamRef.current = stream;
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = stream;
    }
    return stream;
  };

  const flushPendingIceCandidates = async () => {
    if (!peerConnectionRef.current || !peerConnectionRef.current.remoteDescription) {
      return;
    }

    while (pendingIceCandidatesRef.current.length > 0) {
      const candidate = pendingIceCandidatesRef.current.shift();
      await peerConnectionRef.current.addIceCandidate(candidate);
    }
  };

  function releaseCallResources() {
    if (peerConnectionRef.current) {
      peerConnectionRef.current.onicecandidate = null;
      peerConnectionRef.current.ontrack = null;
      peerConnectionRef.current.onconnectionstatechange = null;
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }

    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
    }

    if (remoteStreamRef.current) {
      remoteStreamRef.current.getTracks().forEach((track) => track.stop());
      remoteStreamRef.current = null;
    }

    if (localVideoRef.current) {
      localVideoRef.current.srcObject = null;
    }
    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = null;
    }
    if (remoteAudioRef.current) {
      remoteAudioRef.current.srcObject = null;
    }

    pendingOfferRef.current = null;
    pendingIceCandidatesRef.current = [];
  }

  const resetCallUi = () => {
    setIncomingCall(null);
    setCallState({
      status: 'idle',
      mode: 'audio',
      peerUserId: null,
      peerName: '',
      muted: false,
      cameraEnabled: true,
    });
  };

  const createPeerConnection = ({ peerUserId, peerName, mode }) => {
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
    }

    const peerConnection = new RTCPeerConnection(RTC_CONFIGURATION);
    peerConnectionRef.current = peerConnection;
    remoteStreamRef.current = new MediaStream();

    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = remoteStreamRef.current;
    }
    if (remoteAudioRef.current) {
      remoteAudioRef.current.srcObject = remoteStreamRef.current;
    }

    peerConnection.onicecandidate = (event) => {
      if (event.candidate) {
        WebSocketService.sendCallSignal({
          type: 'ice-candidate',
          callType: mode,
          fromUserId: userRef.current?.id,
          fromUserName: userRef.current?.fullName,
          toUserId: peerUserId,
          candidate: event.candidate.candidate,
          sdpMid: event.candidate.sdpMid,
          sdpMLineIndex: event.candidate.sdpMLineIndex,
        });
      }
    };

    peerConnection.ontrack = (event) => {
      const stream = ensureRemoteStream();
      event.streams[0].getTracks().forEach((track) => {
        if (!stream.getTracks().some((existingTrack) => existingTrack.id === track.id)) {
          stream.addTrack(track);
        }
      });

      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = stream;
      }
      if (remoteAudioRef.current) {
        remoteAudioRef.current.srcObject = stream;
      }
    };

    peerConnection.onconnectionstatechange = () => {
      if (peerConnection.connectionState === 'connected') {
        setCallState((prev) => ({ ...prev, status: 'active' }));
      }

      if (['failed', 'disconnected', 'closed'].includes(peerConnection.connectionState)) {
        setCallNotice(`Call with ${peerName} ended.`);
        releaseCallResources();
        resetCallUi();
      }
    };

    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => {
        peerConnection.addTrack(track, localStreamRef.current);
      });
    }

    return peerConnection;
  };

  async function handleCallSignal(signal) {
    const activeState = callStateRef.current;

    if (signal.type === 'offer') {
      if (activeState.status !== 'idle') {
        WebSocketService.sendCallSignal({
          type: 'busy',
          callType: signal.callType,
          fromUserId: userRef.current?.id,
          fromUserName: userRef.current?.fullName,
          toUserId: signal.fromUserId,
        });
        return;
      }

      pendingOfferRef.current = signal;
      setIncomingCall(signal);
      setCallState({
        status: 'incoming',
        mode: signal.callType || 'audio',
        peerUserId: signal.fromUserId,
        peerName: signal.fromUserName || 'Unknown user',
        muted: false,
        cameraEnabled: signal.callType === 'video',
      });

      if (selectedChatRef.current?.id !== signal.fromUserId) {
        setSelectedChat({
          id: signal.fromUserId,
          fullName: signal.fromUserName || 'Unknown user',
          isOnline: true,
        });
      }
      return;
    }

    if (!peerConnectionRef.current && signal.type === 'ice-candidate') {
      pendingIceCandidatesRef.current.push(
        new RTCIceCandidate({
          candidate: signal.candidate,
          sdpMid: signal.sdpMid,
          sdpMLineIndex: signal.sdpMLineIndex,
        })
      );
      return;
    }

    try {
      if (signal.type === 'answer' && peerConnectionRef.current) {
        await peerConnectionRef.current.setRemoteDescription(
          new RTCSessionDescription({ type: 'answer', sdp: signal.sdp })
        );
        await flushPendingIceCandidates();
        setCallState((prev) => ({ ...prev, status: 'active' }));
        return;
      }

      if (signal.type === 'ice-candidate' && peerConnectionRef.current) {
        const candidate = new RTCIceCandidate({
          candidate: signal.candidate,
          sdpMid: signal.sdpMid,
          sdpMLineIndex: signal.sdpMLineIndex,
        });

        if (peerConnectionRef.current.remoteDescription) {
          await peerConnectionRef.current.addIceCandidate(candidate);
        } else {
          pendingIceCandidatesRef.current.push(candidate);
        }
        return;
      }
    } catch (error) {
      console.error('Failed to handle call signal:', error);
      setCallNotice('Call setup hit an error.');
      releaseCallResources();
      resetCallUi();
      return;
    }

    if (signal.type === 'reject') {
      setCallNotice(`${signal.fromUserName || 'The other user'} declined the call.`);
      releaseCallResources();
      resetCallUi();
      return;
    }

    if (signal.type === 'busy') {
      setCallNotice(`${signal.fromUserName || 'The other user'} is already on another call.`);
      releaseCallResources();
      resetCallUi();
      return;
    }

    if (signal.type === 'end') {
      setCallNotice(`${signal.fromUserName || 'The other user'} ended the call.`);
      releaseCallResources();
      resetCallUi();
    }
  }

  const startCall = async (mode) => {
    if (!selectedChat?.id || !user?.id) {
      return;
    }

    const connected = await WebSocketService.ensureConnected();
    if (!connected) {
      setCallNotice('Realtime connection is not ready yet. Please wait a moment and try again.');
      return;
    }

    try {
      setCallNotice('');
      setIncomingCall(null);
      setCallState({
        status: 'outgoing',
        mode,
        peerUserId: selectedChat.id,
        peerName: selectedChat.fullName,
        muted: false,
        cameraEnabled: mode === 'video',
      });

      await attachLocalStream(mode);
      const peerConnection = createPeerConnection({
        peerUserId: selectedChat.id,
        peerName: selectedChat.fullName,
        mode,
      });
      const offer = await peerConnection.createOffer();
      await peerConnection.setLocalDescription(offer);

      WebSocketService.sendCallSignal({
        type: 'offer',
        callType: mode,
        fromUserId: user.id,
        fromUserName: user.fullName,
        toUserId: selectedChat.id,
        sdp: offer.sdp,
      });

      setCallState((prev) => ({ ...prev, status: 'connecting' }));
    } catch (error) {
      console.error('Failed to start call:', error);
      setCallNotice('Could not start the call. Please allow microphone/camera access and try again.');
      releaseCallResources();
      resetCallUi();
    }
  };

  const acceptIncomingCall = async () => {
    const signal = pendingOfferRef.current;
    if (!signal) {
      return;
    }

    try {
      setCallNotice('');
      await attachLocalStream(signal.callType || 'audio');
      const peerConnection = createPeerConnection({
        peerUserId: signal.fromUserId,
        peerName: signal.fromUserName || 'Unknown user',
        mode: signal.callType || 'audio',
      });

      await peerConnection.setRemoteDescription(
        new RTCSessionDescription({ type: 'offer', sdp: signal.sdp })
      );
      await flushPendingIceCandidates();

      const answer = await peerConnection.createAnswer();
      await peerConnection.setLocalDescription(answer);

      WebSocketService.sendCallSignal({
        type: 'answer',
        callType: signal.callType || 'audio',
        fromUserId: user.id,
        fromUserName: user.fullName,
        toUserId: signal.fromUserId,
        sdp: answer.sdp,
      });

      setIncomingCall(null);
      setCallState((prev) => ({ ...prev, status: 'active' }));
    } catch (error) {
      console.error('Failed to accept call:', error);
      setCallNotice('Could not join the call. Please allow microphone/camera access and try again.');
      releaseCallResources();
      resetCallUi();
    }
  };

  const declineIncomingCall = () => {
    if (incomingCall?.fromUserId) {
      WebSocketService.sendCallSignal({
        type: 'reject',
        callType: incomingCall.callType,
        fromUserId: user?.id,
        fromUserName: user?.fullName,
        toUserId: incomingCall.fromUserId,
      });
    }

    releaseCallResources();
    resetCallUi();
  };

  const endCurrentCall = () => {
    if (callStateRef.current.peerUserId) {
      WebSocketService.sendCallSignal({
        type: 'end',
        callType: callStateRef.current.mode,
        fromUserId: user?.id,
        fromUserName: user?.fullName,
        toUserId: callStateRef.current.peerUserId,
      });
    }

    releaseCallResources();
    resetCallUi();
  };

  const toggleMute = () => {
    if (!localStreamRef.current) {
      return;
    }

    const nextMuted = !callStateRef.current.muted;
    localStreamRef.current.getAudioTracks().forEach((track) => {
      track.enabled = !nextMuted;
    });
    setCallState((prev) => ({ ...prev, muted: nextMuted }));
  };

  const toggleCamera = () => {
    if (!localStreamRef.current) {
      return;
    }

    const videoTracks = localStreamRef.current.getVideoTracks();
    if (videoTracks.length === 0) {
      return;
    }

    const nextCameraEnabled = !callStateRef.current.cameraEnabled;
    videoTracks.forEach((track) => {
      track.enabled = nextCameraEnabled;
    });
    setCallState((prev) => ({ ...prev, cameraEnabled: nextCameraEnabled }));
  };

  const callIsLive = callState.status !== 'idle';
  const showingVideoCall = callState.mode === 'video';

  const handleEmojiSelect = (emoji) => {
    setInputValue((prev) => `${prev}${emoji}`);
  };

  const handleAttachmentClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelected = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';

    if (!file || !selectedChat?.id) {
      return;
    }

    try {
      setAttachmentNotice('');

      if (file.type.startsWith('image/') && file.size <= INLINE_IMAGE_MAX_BYTES) {
        const fileUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });

        await sendChatMessage({
          message: `Shared an image: ${file.name}`,
          messageType: 'IMAGE',
          fileUrl,
          fileName: file.name,
        });
        return;
      }

      await sendChatMessage({
        message: `Shared a file: ${file.name}`,
        messageType: 'FILE',
        fileName: file.name,
      });

      if (file.type.startsWith('image/')) {
        setAttachmentNotice('Large images are sent as file entries without preview.');
      }
    } catch (error) {
      console.error('Failed to send attachment:', error);
      setAttachmentNotice('Attachment could not be sent.');
    }
  };

  if (!selectedChat) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-adda-gradient dark:bg-adda-gradient-dark">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-600 dark:text-gray-400 mb-2">There's nothing here, yet.</h2>
          <p className="text-gray-500 dark:text-gray-500">Build something amazing. 🚀</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-white dark:bg-gray-900">
      {/* Chat Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-adda-terracotta rounded-full flex items-center justify-center text-white font-bold">
            {selectedChat?.fullName?.[0]?.toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-gray-900 dark:text-white">{selectedChat?.fullName}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {selectedChat?.isOnline ? 'Online' : 'Offline'}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => startCall('audio')}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
            title="Start voice call"
          >
            <Phone size={20} className="text-adda-red" />
          </button>
          <button
            type="button"
            onClick={() => startCall('video')}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
            title="Start video call"
          >
            <Video size={20} className="text-adda-red" />
          </button>
        </div>
      </div>

      {callNotice && (
        <div className="border-b border-adda-red/20 bg-adda-red/10 px-4 py-2 text-sm text-adda-maroon">
          {callNotice}
        </div>
      )}

      {callIsLive && (
        <div className="border-b border-gray-200 bg-gray-950 px-4 py-4 text-white dark:border-gray-700">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold">
                {callState.status === 'incoming'
                  ? `${callState.peerName} is calling...`
                  : `${callState.mode === 'video' ? 'Video' : 'Voice'} call with ${callState.peerName}`}
              </p>
              <p className="text-xs text-gray-300">
                {callState.status === 'connecting' || callState.status === 'outgoing'
                  ? 'Connecting...'
                  : callState.status === 'active'
                    ? 'Live now'
                    : 'Waiting for response'}
              </p>
            </div>
            <button
              type="button"
              onClick={endCurrentCall}
              className="rounded-full bg-red-600 p-3 hover:bg-red-700"
              title="End call"
            >
              <PhoneOff size={18} />
            </button>
          </div>

          {showingVideoCall ? (
            <div className="grid gap-3 md:grid-cols-2">
              <div className="overflow-hidden rounded-2xl bg-black">
                <video
                  ref={remoteVideoRef}
                  autoPlay
                  playsInline
                  className="h-56 w-full object-cover"
                />
              </div>
              <div className="overflow-hidden rounded-2xl bg-black">
                <video
                  ref={localVideoRef}
                  autoPlay
                  muted
                  playsInline
                  className="h-56 w-full object-cover"
                />
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-white/10 p-6 text-center">
              <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-adda-red text-2xl font-bold">
                {callState.peerName?.[0]?.toUpperCase() || '?'}
              </div>
              <p className="text-sm text-gray-200">Voice call in progress</p>
            </div>
          )}

          <audio ref={remoteAudioRef} autoPlay />

          <div className="mt-4 flex gap-3">
            <button
              type="button"
              onClick={toggleMute}
              className="rounded-full bg-white/10 p-3 hover:bg-white/20"
              title={callState.muted ? 'Unmute microphone' : 'Mute microphone'}
            >
              {callState.muted ? <MicOff size={18} /> : <Mic size={18} />}
            </button>
            {showingVideoCall && (
              <button
                type="button"
                onClick={toggleCamera}
                className="rounded-full bg-white/10 p-3 hover:bg-white/20"
                title={callState.cameraEnabled ? 'Turn camera off' : 'Turn camera on'}
              >
                {callState.cameraEnabled ? <Video size={18} /> : <VideoOff size={18} />}
              </button>
            )}
          </div>
        </div>
      )}

      {incomingCall && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl dark:bg-gray-800">
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-adda-red text-3xl font-bold text-white">
              {incomingCall.fromUserName?.[0]?.toUpperCase() || '?'}
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
              {incomingCall.fromUserName}
            </h3>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Incoming {incomingCall.callType === 'video' ? 'video' : 'voice'} call
            </p>
            <div className="mt-6 flex justify-center gap-4">
              <button
                type="button"
                onClick={declineIncomingCall}
                className="rounded-full bg-red-600 p-4 text-white hover:bg-red-700"
              >
                <PhoneOff size={20} />
              </button>
              <button
                type="button"
                onClick={acceptIncomingCall}
                className="rounded-full bg-green-600 p-4 text-white hover:bg-green-700"
              >
                {incomingCall.callType === 'video' ? <Video size={20} /> : <Phone size={20} />}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gradient-to-b from-adda-cream to-white dark:from-adda-dark dark:to-gray-900">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-400">
            <p>No messages yet. Start the conversation! 👋</p>
          </div>
        ) : (
          messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              isOwn={msg.senderId === user?.id}
            />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
        {attachmentNotice && (
          <p className="mb-3 text-xs text-adda-terracotta">{attachmentNotice}</p>
        )}
        <form onSubmit={handleSendMessage} className="flex gap-3">
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={handleFileSelected}
          />

          <button
            type="button"
            onClick={handleAttachmentClick}
            title="Attach file"
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition"
          >
            <Plus size={20} className="text-adda-red" />
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowEmojiPicker((prev) => !prev)}
              title="Open emoji picker"
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition"
            >
              <Smile size={20} className="text-adda-red" />
            </button>

            {showEmojiPicker && (
              <div className="absolute bottom-14 left-0 z-20 w-64 rounded-2xl border border-gray-200 bg-white p-3 shadow-xl dark:border-gray-700 dark:bg-gray-800">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Emojis
                </p>
                <div className="grid grid-cols-6 gap-2">
                  {QUICK_EMOJIS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => handleEmojiSelect(emoji)}
                      className="rounded-lg p-2 text-xl hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <input
            type="text"
            value={inputValue}
            onChange={(e) => handleTyping(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-full bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-adda-red"
          />

          <button
            type="submit"
            disabled={!inputValue.trim()}
            className="p-2 bg-adda-red text-white rounded-full hover:bg-adda-maroon disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  );
}
