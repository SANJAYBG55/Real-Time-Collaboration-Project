import React, { useState, useRef, useEffect } from 'react';
import { useSocket } from '../../context/SocketContext';

const MessageInput = ({ roomId }) => {
  const [message, setMessage] = useState('');
  const { sendMessage, startTyping, stopTyping } = useSocket();
  const typingTimeoutRef = useRef(null);
  const isTypingRef = useRef(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (message.trim()) {
      sendMessage(roomId, message.trim());
      setMessage('');
      handleStopTyping();
    }
  };

  const handleStopTyping = () => {
    if (isTypingRef.current) {
      stopTyping(roomId);
      isTypingRef.current = false;
    }
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }
  };

  const handleInputChange = (e) => {
    setMessage(e.target.value);

    if (!isTypingRef.current && e.target.value) {
      startTyping(roomId);
      isTypingRef.current = true;
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      handleStopTyping();
    }, 2000);
  };

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  return (
    <form onSubmit={handleSubmit} className="p-4 bg-white border-t">
      <div className="flex space-x-2">
        <input
          type="text"
          value={message}
          onChange={handleInputChange}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:border-blue-500"
          placeholder="Type a message..."
        />
        <button
          type="submit"
          disabled={!message.trim()}
          className="bg-blue-600 text-white px-6 py-2 rounded-full hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Send
        </button>
      </div>
    </form>
  );
};

export default MessageInput;
