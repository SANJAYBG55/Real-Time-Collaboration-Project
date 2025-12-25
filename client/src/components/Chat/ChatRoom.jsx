import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSocket } from '../../context/SocketContext';
import { roomAPI, messageAPI } from '../../services/api';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import UserList from './UserList';

const ChatRoom = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const { socket, joinRoom, leaveRoom, isConnected } = useSocket();

  const [room, setRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchRoomData = async () => {
      try {
        const [roomResponse, messagesResponse] = await Promise.all([
          roomAPI.getRoom(roomId),
          messageAPI.getMessages(roomId)
        ]);

        setRoom(roomResponse.data.data.room);
        setMessages(messagesResponse.data.data.messages);
      } catch (err) {
        setError('Failed to load chat room');
        console.error('Error loading room:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchRoomData();
  }, [roomId]);

  useEffect(() => {
    if (socket && isConnected && roomId) {
      joinRoom(parseInt(roomId));

      socket.on('new-message', (message) => {
        setMessages((prev) => [...prev, message]);
      });

      socket.on('room-users', (roomUsers) => {
        setUsers(roomUsers);
      });

      socket.on('user-joined', ({ user }) => {
        setUsers((prev) => {
          if (!prev.find((u) => u.id === user.id)) {
            return [...prev, user];
          }
          return prev;
        });
      });

      socket.on('user-left', ({ user }) => {
        setUsers((prev) => prev.filter((u) => u.id !== user.id));
        setTypingUsers((prev) => prev.filter((id) => id !== user.id));
      });

      socket.on('user-typing', ({ user }) => {
        setTypingUsers((prev) => {
          if (!prev.includes(user.id)) {
            return [...prev, user.id];
          }
          return prev;
        });
      });

      socket.on('user-stop-typing', ({ user }) => {
        setTypingUsers((prev) => prev.filter((id) => id !== user.id));
      });

      return () => {
        leaveRoom(parseInt(roomId));
        socket.off('new-message');
        socket.off('room-users');
        socket.off('user-joined');
        socket.off('user-left');
        socket.off('user-typing');
        socket.off('user-stop-typing');
      };
    }
  }, [socket, isConnected, roomId, joinRoom, leaveRoom]);

  const handleLeaveRoom = async () => {
    try {
      await roomAPI.leaveRoom(roomId);
      navigate('/');
    } catch (err) {
      console.error('Error leaving room:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full">
        <div className="text-gray-500">Loading chat room...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col justify-center items-center h-full">
        <div className="text-red-500 mb-4">{error}</div>
        <button
          onClick={() => navigate('/')}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Back to Rooms
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Chat Header */}
      <div className="bg-white border-b px-4 py-3 flex justify-between items-center">
        <div>
          <h2 className="font-semibold text-lg">{room?.name}</h2>
          <p className="text-gray-500 text-sm">
            {room?.description || 'No description'}
          </p>
        </div>
        <div className="flex items-center space-x-4">
          {!isConnected && (
            <span className="text-red-500 text-sm">Reconnecting...</span>
          )}
          <button
            onClick={handleLeaveRoom}
            className="text-red-600 hover:text-red-700 text-sm"
          >
            Leave Room
          </button>
        </div>
      </div>

      {/* Chat Body */}
      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 flex flex-col bg-gray-50">
          <MessageList messages={messages} />

          {/* Typing Indicator */}
          {typingUsers.length > 0 && (
            <div className="px-4 py-2 text-gray-500 text-sm italic">
              {users
                .filter((u) => typingUsers.includes(u.id))
                .map((u) => u.username)
                .join(', ')}{' '}
              {typingUsers.length === 1 ? 'is' : 'are'} typing...
            </div>
          )}

          <MessageInput roomId={parseInt(roomId)} />
        </div>

        <UserList users={users} typingUsers={typingUsers} />
      </div>
    </div>
  );
};

export default ChatRoom;
