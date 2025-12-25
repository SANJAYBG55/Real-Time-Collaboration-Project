import React from 'react';

const UserList = ({ users, typingUsers }) => {
  return (
    <div className="w-64 bg-gray-100 border-l p-4 hidden md:block">
      <h3 className="font-semibold text-gray-700 mb-4">
        Online Users ({users.length})
      </h3>

      <div className="space-y-2">
        {users.map((user) => (
          <div
            key={user.id}
            className="flex items-center space-x-2 p-2 bg-white rounded"
          >
            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-semibold">
              {user.username?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1">
              <div className="text-sm font-medium">{user.username}</div>
              {typingUsers.includes(user.id) && (
                <div className="text-xs text-gray-500 italic">typing...</div>
              )}
            </div>
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
          </div>
        ))}
      </div>

      {users.length === 0 && (
        <div className="text-gray-500 text-sm">No users online</div>
      )}
    </div>
  );
};

export default UserList;
