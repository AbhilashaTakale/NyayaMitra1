# Connection Request Flow Test

## How to Test the Complete Flow

### 1. **Client Side (Sending Request)**
1. Login as a regular user (not lawyer)
2. Go to `/lawyers` page
3. Click "Connect" button on any lawyer
4. Check browser console for logs:
   - "Sending connection request to lawyer: [lawyer_id]"
   - "Connection request response: [response_data]"

### 2. **Backend Verification**
1. Check backend console for logs:
   - "Connection request from user: [user_id] to lawyer: [lawyer_id]"
   - "Connection created: [connection_object]"

### 3. **Lawyer Side (Receiving Request)**
1. Login as a lawyer
2. Go to `/clients` page (Manage Requests)
3. Check browser console for logs:
   - "Current lawyer ID: [lawyer_id]"
   - "All connections: [all_connections_array]"
   - "Filtered clients for this lawyer: [filtered_connections]"
4. Verify the request appears with:
   - Client name and email
   - Status: "Requested" (yellow)
   - Accept and Reject buttons visible

### 4. **Expected Behavior**
- ✅ Client can send connection request
- ✅ Request appears in lawyer's "Manage Requests" page
- ✅ Lawyer can see Accept/Reject buttons
- ✅ Status updates work properly
- ✅ Real-time updates after actions

## Troubleshooting

If requests don't appear in lawyer's view:
1. Check that both users are properly logged in
2. Verify lawyer ID matches in the connection record
3. Check browser console for error messages
4. Verify backend is running and database is connected
5. Check that the connection was actually created in the database

## API Endpoints Used
- `POST /connections/request` - Client sends request
- `GET /connections/mine` - Lawyer fetches their connections
- `PATCH /connections/:id/status` - Lawyer accepts/rejects request

