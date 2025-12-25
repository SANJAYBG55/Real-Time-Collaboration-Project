import React from 'react';
import ChatRoom from '../components/Chat/ChatRoom';
import Navbar from '../components/Layout/Navbar';

const ChatPage = () => {
  return (
    <div className="h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 overflow-hidden">
        <ChatRoom />
      </div>
    </div>
  );
};

export default ChatPage;
