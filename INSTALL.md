# Installation Guide for Bike Rider Profile Application

## Prerequisites

- Node.js (v14 or higher) - Current version detected: v22.13.0
- npm (v6 or higher) - Current version detected: v10.9.2
- MongoDB (v4.4 or higher) - **Not detected on your system**

## Step 1: Install MongoDB

MongoDB is not currently installed on your system. You need to install it before running this application.

### For Windows:

1. Download MongoDB Community Server from [MongoDB Download Center](https://www.mongodb.com/try/download/community)
2. Run the installer and follow the installation wizard
3. Choose "Complete" setup type
4. Install MongoDB as a service (recommended)
5. After installation, MongoDB should run automatically as a Windows service

### Verify MongoDB Installation

After installing MongoDB, open a new command prompt and run:
```
mongod --version
```

You should see the MongoDB version information.

## Step 2: Set Up the Project

1. Navigate to the project directory:
```
cd "e:\Projects\Vaishnavi Project\mongodb2 (3)\mongodb2 (2)\mongodb2\mongodb2"
```

2. Install the required dependencies:
```
npm install
```

## Step 3: Configure Environment Variables

The project already has a .env file with Twilio credentials. If you need to use Twilio services, make sure these credentials are valid.

## Step 4: Start MongoDB Service

Ensure MongoDB service is running. On Windows, it should start automatically after installation. If not, you can start it manually:

1. Open Services (services.msc)
2. Find "MongoDB Server" in the list
3. Right-click and select "Start"

## Step 5: Run the Application

1. Start the server:
```
node server.js
```

2. Access the application in your web browser:
```
http://localhost:2000
```

## Identified Issues and Fixes

### 1. Duplicate Middleware Declarations (Fixed)

The server.js file had duplicate declarations for express.json() and express.urlencoded(). This has been fixed by commenting out the first occurrence.

### 2. Authentication Mismatch

There's a mismatch between authentication methods:
- Frontend (profile.html and userprofile.html) uses token-based authentication with JWT
- Backend (server.js) uses session-based authentication

This may cause issues when accessing profile pages. The server imports jsonwebtoken but doesn't implement token generation or verification.

### 3. Typo in Error Message (Fixed)

There was a typo in the error message "Server errror" which has been corrected to "Server error".

### 4. CORS Configuration

The CORS configuration is set to allow only requests from http://localhost:2000, which is the same as the server. This might cause issues if you're accessing the application from a different port or domain.

## Troubleshooting

### MongoDB Connection Issues

If you encounter MongoDB connection errors:

1. Ensure MongoDB is running
2. Check if the connection string in server.js is correct (currently set to 'mongodb://localhost:27017/register')
3. Make sure no firewall is blocking the MongoDB port (27017)

### Image Upload Issues

If image uploads are not working:

1. Check that the form has the correct enctype attribute (enctype="multipart/form-data")
2. Verify that the multer middleware is properly configured

### Session Issues

If you're experiencing session-related issues:

1. Clear your browser cookies
2. Make sure the session secret in server.js is properly set
3. Check that the MongoStore is correctly configured