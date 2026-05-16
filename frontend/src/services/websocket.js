import SockJS from 'sockjs-client';
import Stomp from 'stompjs/lib/stomp.js';

let stompClient = null;
let connectPromise = null;
let currentUserId = null;
let currentHandlers = {};
let callbacks = {
  onMessage: null,
  onTyping: null,
  onStatusChange: null,
  onCallSignal: null,
};

export const WebSocketService = {
  connect: (userId, initialHandlers) => {
    currentUserId = userId;
    currentHandlers = {
      ...currentHandlers,
      ...initialHandlers,
    };
    WebSocketService.setHandlers(initialHandlers);

    if (stompClient && stompClient.connected) {
      return Promise.resolve();
    }

    if (connectPromise) {
      return connectPromise;
    }

    connectPromise = new Promise((resolve, reject) => {
      const socket = new SockJS('/api/ws');
      stompClient = Stomp.over(socket);
      stompClient.debug = () => {};

      stompClient.connect(
        {},
        () => {
          // Subscribe to personal message queue
          stompClient.subscribe(`/topic/messages.${userId}`, (message) => {
            if (callbacks.onMessage) {
              callbacks.onMessage(JSON.parse(message.body));
            }
          });

          // Subscribe to typing indicator
          stompClient.subscribe(`/topic/typing.${userId}`, (indicator) => {
            if (callbacks.onTyping) {
              callbacks.onTyping(JSON.parse(indicator.body));
            }
          });

          // Subscribe to online status
          stompClient.subscribe('/topic/online-status', (status) => {
            if (callbacks.onStatusChange) {
              callbacks.onStatusChange(JSON.parse(status.body));
            }
          });

          // Subscribe to call signaling
          stompClient.subscribe(`/topic/calls.${userId}`, (signal) => {
            if (callbacks.onCallSignal) {
              callbacks.onCallSignal(JSON.parse(signal.body));
            }
          });

          connectPromise = null;
          resolve();
        },
        (error) => {
          connectPromise = null;
          console.error('WebSocket connection error', error);
          reject(error);
        }
      );
    });

    return connectPromise;
  },

  setHandlers: (partialCallbacks) => {
    currentHandlers = {
      ...currentHandlers,
      ...partialCallbacks,
    };
    callbacks = {
      ...callbacks,
      ...partialCallbacks,
    };
  },

  ensureConnected: async () => {
    if (stompClient && stompClient.connected) {
      return true;
    }

    if (!currentUserId) {
      return false;
    }

    try {
      await WebSocketService.connect(currentUserId, currentHandlers);
      return Boolean(stompClient && stompClient.connected);
    } catch (error) {
      console.error('WebSocket reconnect failed', error);
      return false;
    }
  },

  sendMessage: (message) => {
    if (stompClient && stompClient.connected) {
      stompClient.send('/app/chat', {}, JSON.stringify(message));
    }
  },

  sendTyping: (indicator) => {
    if (stompClient && stompClient.connected) {
      stompClient.send('/app/typing', {}, JSON.stringify(indicator));
    }
  },

  sendStatusUpdate: (status) => {
    if (stompClient && stompClient.connected) {
      stompClient.send('/app/online', {}, JSON.stringify(status));
    }
  },

  sendCallSignal: (signal) => {
    if (stompClient && stompClient.connected) {
      stompClient.send('/app/call', {}, JSON.stringify(signal));
    }
  },

  isConnected: () => Boolean(stompClient && stompClient.connected),

  disconnect: () => {
    if (stompClient && stompClient.connected) {
      stompClient.disconnect(() => {
        console.log('WebSocket disconnected');
      });
    }

    stompClient = null;
    connectPromise = null;
    currentUserId = null;
    currentHandlers = {};

    callbacks = {
      onMessage: null,
      onTyping: null,
      onStatusChange: null,
      onCallSignal: null,
    };
  },
};
