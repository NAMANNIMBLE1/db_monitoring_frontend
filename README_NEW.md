# InfraDB Monitoring Frontend

React + Vite frontend for the InfraDB Monitoring system with NMS integration.

## Features

- **Real-time Dashboard**: Database health monitoring with live updates
- **Alert Management**: View and resolve database alerts
- **Instance Details**: Deep dive into specific database instances
- **Groups Management**: Create and manage device groups
- **NMS Authentication**: Seamless integration with existing NMS system
- **Permission-Based Access**: Users only see devices they have access to

## NMS Integration

### Authentication Flow
The frontend integrates with your existing NMS (Network Management System) for authentication:

1. **Automatic Login Check**: Verifies NMS session on app load
2. **Seamless Redirect**: Redirects to NMS login if not authenticated
3. **Permission Filtering**: Shows only authorized devices based on NMS group permissions
4. **Session Management**: Handles session expiration and re-authentication

### User Experience
- **Single Sign-On**: Login once to NMS, access monitoring automatically
- **Role-Based Access**: APDCL, DPGCL, MGVCL users see different device sets
- **Error Handling**: Graceful handling of authentication errors with helpful messages
- **Mobile Responsive**: Works on all devices with proper authentication

## Prerequisites

- Node.js 18+ and npm
- Access to NMS system for authentication
- Backend API server running (monitoring-server)

## Installation

```bash
# Install dependencies
npm install

# Copy environment configuration
cp .env.example .env

# Edit .env with your configuration
nano .env
```

## Configuration

Create `.env` file with:

```env
# API Configuration
VITE_API_URL=http://localhost:9000

# NMS Integration  
VITE_NMS_LOGIN_URL=https://your-nms-domain.com/login

# Development Settings
VITE_DEV_MODE=true
```

## Development

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Authentication Components

### AuthGuard (`src/components/auth/AuthGuard.jsx`)
- Protects all routes
- Handles authentication state
- Shows login prompt for unauthorized users
- Manages loading and error states

### Auth Utils (`src/utils/auth.js`)
- Authentication state management
- Session validation
- Permission checking
- Error handling utilities

### API Client (`src/api/client.js`)
- Automatic authentication error handling
- Cookie-based session management
- Request/response interceptors

## User Groups

The system supports multiple user groups with different device access:

- **APDCL**: 32 devices (device_group_id: 18,19,20,21)
- **DPGCL**: 118 devices (device_group_id: 1,3,4,5,6,7,8,9,16)
- **MGVCL**: 98 devices (device_group_id: 2,10,11,12,13,15,14,17)

## Adding New User Groups

To add a new user group like "NEWGROUP":

1. **Update Backend** (`monitoring-server/services/auth_service.py`):
```python
USER_GROUP_MAPPING = {
    "APDCL": [18, 19, 20, 21],
    "DPGCL": [1, 3, 4, 5, 6, 7, 8, 9, 16],
    "MGVCL": [2, 10, 11, 12, 13, 15, 14, 17],
    "NEWGROUP": [22, 23, 24],  # Add new group
}
```

2. **Update Test Endpoints** (`monitoring-server/routes/test_auth.py`):
```python
group_mappings = {
    "APDCL": [18, 19, 20, 21],
    "DPGCL": [1, 3, 4, 5, 6, 7, 8, 9, 16],
    "MGVCL": [2, 10, 11, 12, 13, 15, 14, 17],
    "NEWGROUP": [22, 23, 24],  # Add new group
}
```

3. **Test the New Group**:
```bash
curl "http://localhost:9000/api/v1/test-auth/setup-test-user/NEWGROUP"
```

## Troubleshooting

### 401 Unauthorized Errors
- **Expected**: Users without NMS session get 401 errors
- **Solution**: User needs to login to NMS first
- **Frontend**: Shows login prompt and redirects to NMS

### Session Expired
- **Symptom**: Suddenly getting 401 errors after using app
- **Solution**: Automatic redirect to NMS for re-login
- **Frontend**: Handles gracefully with user-friendly message

### No Devices Shown
- **Cause**: User has no device group permissions in NMS
- **Check**: Verify user has permissions in NMS database
- **Test**: Use `/api/v1/auth/me` to check user permissions

### CORS Issues
- **Symptom**: Network errors in browser console
- **Solution**: Ensure backend CORS allows frontend domain
- **Config**: Update `allow_origins` in backend

## Production Deployment

1. **Environment Variables**:
   - Set `VITE_API_URL` to production backend URL
   - Set `VITE_NMS_LOGIN_URL` to production NMS URL

2. **Build Application**:
   ```bash
   npm run build
   ```

3. **Serve Static Files**:
   - Serve `dist/` folder with Nginx or Apache
   - Ensure proper SSL/TLS configuration
   - Configure reverse proxy for API calls

4. **Security Considerations**:
   - Use HTTPS for all connections
   - Secure cookie configuration
   - Proper CORS settings
   - Rate limiting on API endpoints

## File Structure

```
src/
├── components/
│   ├── auth/
│   │   ├── AuthGuard.jsx          # Route protection
│   │   └── AuthGuard.css          # Auth styles
│   ├── layout/
│   ├── common/
│   └── ...
├── pages/
│   ├── Dashboard.jsx
│   ├── AlertsPage.jsx
│   └── ...
├── utils/
│   └── auth.js                    # Authentication utilities
├── api/
│   └── client.js                  # API client with auth
└── App.jsx                        # Main app with AuthGuard
```

## Support

For issues with:
- **Authentication**: Check NMS database connection and sessions
- **Permissions**: Verify user group assignments in NMS
- **API Errors**: Check backend logs and network connectivity
- **Frontend**: Check browser console for detailed error messages

## License

Internal project. Add your organization license policy here if required.
