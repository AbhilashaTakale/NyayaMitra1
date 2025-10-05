# Active/Inactive Status Features

## Overview
The connections page now shows real-time active/inactive status for both users and lawyers, allowing you to see who's currently online and who's offline.

## Features Added

### 1. **Real-time Status Indicators**
- **Green dot with "Online"**: User is currently active
- **Gray dot with "Offline"**: User is not currently active
- **Animated pulse**: Online indicators have a subtle pulse animation

### 2. **Status Display Locations**
- **Connections List**: Each connection shows status for both user and lawyer
- **Chat Interface**: Shows if the person you're chatting with is online/offline
- **Filter Options**: Filter connections by online/offline status

### 3. **Filtering Options**
- **All Users**: Show all connections (default)
- **Online**: Show only connections where at least one person is online
- **Offline**: Show only connections where both people are offline

### 4. **Last Seen Information**
- Hover over offline status to see "Last seen" timestamp
- Last seen is updated when users come online
- Stored in the database for persistent tracking

## Technical Implementation

### Frontend (React)
- WebSocket connection for real-time updates
- State management for online users
- Visual indicators with Tailwind CSS
- Automatic cleanup on component unmount

### Backend (Node.js + Socket.io)
- WebSocket server for real-time communication
- User online/offline event handling
- Last seen timestamp tracking
- Database integration for persistent data

### Database Schema
- Added `lastSeen` field to User model
- Tracks when users were last active
- Populated in connection queries

## How It Works

1. **User Comes Online**:
   - Frontend emits 'user-online' event via WebSocket
   - Backend broadcasts to all connected clients
   - Last seen timestamp is updated in database

2. **User Goes Offline**:
   - Frontend emits 'user-offline' event via WebSocket
   - Backend broadcasts to all connected clients
   - User is removed from online users set

3. **Status Display**:
   - Real-time updates via WebSocket events
   - Visual indicators show current status
   - Filtering works based on current online status

## Usage

### For Users
1. Go to "Connections" page
2. See online/offline status for all your connections
3. Use filters to find online users
4. Chat interface shows if other person is online

### For Lawyers
1. Go to "Manage Requests" page
2. See which clients are currently online
3. Prioritize responses to online clients
4. Filter requests by online status

## Browser Console Logs
The system includes debugging logs to help troubleshoot:
- "User [id] is now online"
- "User [id] is now offline"
- Connection request details
- WebSocket connection status

## Notes
- Status is based on WebSocket connections, not page visibility
- Users with multiple tabs open remain "online" until all tabs close
- Last seen is updated when users come online, not continuously
- System is designed for real-time communication efficiency

