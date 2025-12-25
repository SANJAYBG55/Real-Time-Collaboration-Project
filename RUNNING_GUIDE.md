# Running Guide - Real-Time Chat Application

This guide will help you run the Real-Time Chat Application step by step.

---

## What You Need Before Starting

Make sure you have these installed on your computer:

1. **Node.js** (version 16 or higher)
   - Check by running: `node --version`
   - Download from: https://nodejs.org

2. **MySQL** (version 8 or higher)
   - Check by running: `mysql --version`
   - Download from: https://dev.mysql.com/downloads/mysql/

3. **npm** (comes with Node.js)
   - Check by running: `npm --version`

---

## Step 1: Set Up the Database

### 1.1 Open MySQL Command Line

Open your terminal and login to MySQL:

```bash
mysql -u root -p
```

Enter your MySQL root password when asked.

### 1.2 Create the Database

Run these commands one by one:

```sql
-- Create the database
CREATE DATABASE Real_Time_Collab_Platform;

-- Create the user
CREATE USER 'Real_Collab_User'@'localhost' IDENTIFIED BY 'Collab@123';

-- Give user full access to the database
GRANT ALL PRIVILEGES ON Real_Time_Collab_Platform.* TO 'Real_Collab_User'@'localhost';

-- Apply the changes
FLUSH PRIVILEGES;

-- Exit MySQL
EXIT;
```

### 1.3 Verify Database Creation

Login again to check:

```bash
mysql -u Real_Collab_User -p
```

Enter password: `Collab@123`

Then run:

```sql
SHOW DATABASES;
```

You should see `Real_Time_Collab_Platform` in the list.

Type `EXIT;` to leave MySQL.

---

## Step 2: Set Up the Server (Backend)

### 2.1 Open Terminal and Go to Server Folder

```bash
cd realtime-chat/server
```

### 2.2 Install Server Dependencies

```bash
npm install
```

Wait for all packages to install. This may take 1-2 minutes.

### 2.3 Start the Server

For development (auto-restarts on changes):

```bash
npm run dev
```

OR for normal start:

```bash
npm start
```

### 2.4 Check if Server is Running

You should see these messages:

```
MySQL Database connected successfully
Database tables synchronized
Server running on port 5000
Socket.IO server ready
```

**Keep this terminal open!** The server needs to keep running.

---

## Step 3: Set Up the Client (Frontend)

### 3.1 Open a NEW Terminal Window

Keep the server terminal open. Open a new terminal.

### 3.2 Go to Client Folder

```bash
cd realtime-chat/client
```

### 3.3 Install Client Dependencies

```bash
npm install
```

Wait for all packages to install. This may take 2-3 minutes.

### 3.4 Start the Client

```bash
npm start
```

### 3.5 Open the Application

Your browser should automatically open. If not, go to:

```
http://localhost:3000
```

---

## Step 4: Using the Application

### 4.1 Create an Account

1. Click "Register" button
2. Enter a username (example: john)
3. Enter your email (example: john@test.com)
4. Enter a password (minimum 6 characters)
5. Confirm your password
6. Click "Register" button

### 4.2 Create a Chat Room

1. After login, you will see the home page
2. Click "+ Create New Room" button
3. Enter a room name (example: General Chat)
4. Enter a description (optional)
5. Click "Create Room" button

### 4.3 Join and Chat

1. Click "Join" button on any room
2. You will enter the chat room
3. Type a message in the input box at the bottom
4. Click "Send" or press Enter

### 4.4 Test Real-Time Features

To test real-time chat:

1. Open another browser window (or use incognito mode)
2. Go to http://localhost:3000
3. Create a different account
4. Join the same room
5. Send messages from both windows
6. You will see messages appear instantly in both windows!

---

## Common Problems and Solutions

### Problem: "Cannot connect to database"

**Solution:**
1. Make sure MySQL is running
2. Check if database name, username, and password are correct in `.env` file
3. Try restarting MySQL service

### Problem: "Port 5000 already in use"

**Solution:**
1. Find and stop the process using port 5000
2. Or change the port in `server/.env` file

### Problem: "Port 3000 already in use"

**Solution:**
1. The terminal will ask if you want to use a different port
2. Type 'Y' and press Enter

### Problem: "npm install fails"

**Solution:**
1. Delete `node_modules` folder
2. Delete `package-lock.json` file
3. Run `npm install` again

### Problem: "Socket connection failed"

**Solution:**
1. Make sure the server is running (check terminal)
2. Make sure you are logged in
3. Try refreshing the page

---

## Stopping the Application

### Stop the Client

In the client terminal, press:

```
Ctrl + C
```

### Stop the Server

In the server terminal, press:

```
Ctrl + C
```

---

## Project Structure Overview

```
realtime-chat/
├── client/                 # Frontend (React)
│   ├── public/             # HTML template
│   ├── src/
│   │   ├── components/     # Reusable UI parts
│   │   ├── context/        # State management
│   │   ├── pages/          # Page components
│   │   └── services/       # API calls
│   └── package.json
│
├── server/                 # Backend (Node.js)
│   ├── config/             # Database config
│   ├── controllers/        # Request handlers
│   ├── middleware/         # Auth middleware
│   ├── models/             # Database models
│   ├── routes/             # API routes
│   ├── socket/             # Real-time handlers
│   └── package.json
│
└── RUNNING_GUIDE.md        # This file
```

---

## API Endpoints Reference

### Authentication
- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user

### Rooms
- `GET /api/rooms` - Get all rooms
- `POST /api/rooms` - Create new room
- `GET /api/rooms/:id` - Get single room
- `POST /api/rooms/:id/join` - Join a room
- `POST /api/rooms/:id/leave` - Leave a room

### Messages
- `GET /api/messages/room/:roomId` - Get room messages

---

## Socket Events Reference

### Client to Server
- `join-room` - Join a chat room
- `leave-room` - Leave a chat room
- `send-message` - Send a message
- `typing-start` - Started typing
- `typing-stop` - Stopped typing

### Server to Client
- `new-message` - New message received
- `room-users` - List of users in room
- `user-joined` - User joined the room
- `user-left` - User left the room
- `user-typing` - User is typing
- `user-stop-typing` - User stopped typing

---

## Next Steps for Learning

1. **Read the code** - Start with `server/index.js` and `client/src/App.jsx`
2. **Add new features** - Try adding emoji support or file sharing
3. **Improve UI** - Make the design better with Tailwind CSS
4. **Add tests** - Learn to write tests for your code
5. **Deploy** - Put your app online using Vercel and Railway

---

## Need Help?

If you face any issues:

1. Check the error message carefully
2. Search the error on Google
3. Check Node.js and MySQL versions
4. Make sure both server and client are running

Good luck with your Real-Time Chat Application!
