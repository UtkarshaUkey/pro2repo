# Bike Rider Profile Application

## Project Overview
This is a web application for bike riders to register, login, and manage their profiles. The application allows users to store their personal information, bike details, and view/add trip locations.

## Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm (v6 or higher)

## Installation Steps

### 1. Clone the Repository
If you haven't already, clone the repository to your local machine.

### 2. Install Dependencies
Navigate to the project directory and install the required dependencies:

```bash
cd mongodb2
npm install
```

### 3. Set Up MongoDB
- Make sure MongoDB is installed and running on your system
- The application will connect to a MongoDB database named 'register' at localhost:27017
- No additional setup is required as the application will create the necessary collections automatically

### 4. Configure Environment Variables
The project uses a .env file for configuration. Make sure it contains the following variables:

```
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=your_twilio_phone_number
```

### 5. Start the Server
Start the application server:

```bash
node server.js
```

The server will start on port 2000 by default.

## Accessing the Application
- Open your web browser and navigate to `http://localhost:2000`
- The home page will be displayed

## Application Features
- User Registration and Login
- Admin Registration and Login
- User Profile Management
- Bike Details Management
- Location/Trip Management

## Known Issues and Fixes

### Token-based Authentication
The frontend code references token-based authentication, but the server uses session-based authentication. This mismatch may cause authentication issues in some parts of the application.

### Image Display
The application stores images as Buffer objects in MongoDB and converts them to base64 strings when sending to the frontend. Make sure your images are properly encoded and decoded.

## Troubleshooting

### MongoDB Connection Issues
If you encounter MongoDB connection issues, make sure:
- MongoDB service is running
- The connection string in server.js is correct
- Your MongoDB version is compatible

### Image Upload Issues
If image uploads are not working:
- Check that the form has the correct enctype attribute (`enctype="multipart/form-data"`)
- Verify that the multer middleware is properly configured

### Session Issues
If you're experiencing session-related issues:
- Clear your browser cookies
- Make sure the session secret in server.js is properly set
- Check that the MongoStore is correctly configured
//app post location
app.post('/addlocation', async (req, res) => {
  console.log("📩 Received data:", req.body);

  if (!req.session.user || !req.session.user.id) {
    console.log("❌ Unauthorized request: No session user ID found");
    return res.status(401).json({ error: 'Unauthorized, please log in' });
  }

  const { from, to, date, price, time } = req.body;
  const userId = req.session.user.id; // This should be an admin ID from Data

  console.log("🆔 User ID (Admin):", userId); // Log user ID

  try {
    // Ensure user exists in `Data` collection
    const user = await Data.findById(userId).select('first last email mobile image gender bikename numberplate');
    if (!user) {
      console.log("❌ Admin not found for ID:", userId);
      return res.status(404).json({ error: 'Admin not found' });
    }

    console.log("👤 Admin Details:", user); // Log admin details

    const newLocation = new Location({ from, to, date, price, time, userId });
    await newLocation.save();

    console.log("✅ Location saved:", newLocation);
    res.status(201).json({ message: 'Location added successfully', newLocation, user });
  } catch (error) {
    console.error("❌ Database error:", error);
    res.status(500).json({ error: error.message });
  }
});
