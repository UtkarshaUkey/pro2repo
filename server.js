const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const cors = require('cors');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const { buffer } = require('stream/consumers');
const multer = require('multer');
const storage = multer.memoryStorage(); // or configure diskStorage if you prefer
const upload = multer({ storage: storage });
const router = express.Router();
const app = express();
const port = process.env.PORT || 2000;

const jwt = require('jsonwebtoken');
const RequestModel = require('./models/request');
 // Adjust path if needed


// ✅ CORS Middleware (No Duplicates)
app.use(cors({
  origin: 'http://localhost:2000', // Updated to match the server port
  credentials: true,
}));

// ✅ Middleware (Ensure Proper Order)
app.use(express.json()); // Important for JSON parsing
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname));

// ✅ Session Middleware (Fixed)
app.use(
  session({
    secret: 'your-secret-key',
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: 'mongodb://localhost:27017/register',
      collectionName: 'sessions',
    }),
    cookie: { secure: false, httpOnly: true },
  })
);

// ✅ MongoDB Connection
mongoose.connect('mongodb://localhost:27017/register')
  .then(() => console.log('✅ MongoDB connected successfully'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// ✅ Define Schemas
const dataSchema = new mongoose.Schema({
  first: String,
  last: String,
  email: String,
  password: String,
  mobile: Number,
  gender: String,
  bikename:String,
  numberplate:String,
  image:Buffer,
});

const locationSchema = new mongoose.Schema({
  from: String,
  to: String,
  date: String,
  price: Number,
  time: String,
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'data' }
});

const userSchema = new mongoose.Schema({
  image:Buffer,
  first: String,
  last: String,
  email: String,
  password: String,
  mobile: Number,
  gender:Buffer,
 photo:Buffer,
  
});

const profileSchema = new mongoose.Schema({
  photo:Buffer,
  first: String,
  last: String,
  email: String,

  mobile: Number,
  gender: String,
  bikename:String,
  numberplate:String,
  image:Buffer,
  
});


// ✅ Define Models
const Data = mongoose.model('data', dataSchema); // Admin Collection
const Das = mongoose.model('user', userSchema); // User Collection
const Location = mongoose.model('add', locationSchema); // Location Collection
const Profile = mongoose.model('profile', profileSchema);//profile schema

// ✅ Serve Home Page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'home.html'));
});

// ✅ Register Admin


app.post('/post', upload.single('image'), async (req, res) => {
  try {
    const { first, last, email, password, mobile, gender, bikename, numberplate } = req.body;
    const image = req.file ? req.file.buffer : null;

    const admin = new Data({
      first,
      last,
      email,
      password,
      mobile,
      gender,
      bikename,
      numberplate,
      image,
    });

    await admin.save();
    console.log('✅ Admin registered:', admin);
    res.redirect('/login.html');
  } catch (err) {
    console.error('❌ Error registering user:', err);
    res.status(500).send('Error registering user');
  }
});



// ✅ Admin Login

app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await Data.findOne({ email });

    if (!user || user.password !== password) {
      return res.status(401).json({ error: 'Incorrect email or password' });
    }

    req.session.user = { id: user._id, email: user.email };
    console.log('✅ User Logged In:', req.session.user);

    res.redirect('/dashad.html');
  } catch (err) {
    console.error('❌ Error during admin login', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ✅ Register User
app.post('/prom', upload.fields([{ name: 'image' }, { name: 'photo' }]), async (req, res) => {  
  try {
    const { first, last, email, password, mobile, gender } = req.body;

    // ✅ Ensure images are stored as Buffers
    const image = req.files['image'] ? req.files['image'][0].buffer : null;
    const photo = req.files['photo'] ? req.files['photo'][0].buffer : null;

    const user = new Das({ first, last, email, password, mobile, gender, photo, image });
    
    await user.save();
    console.log('✅ User registered:', user);
    res.redirect('/userlogin.html');
  } catch (err) {
    console.error('❌ Error registering user:', err);
    res.status(500).send('Error registering user');
  }
});


// ✅ User Login
app.post('/userlogin', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await Das.findOne({ email });

    if (!user || user.password !== password) {
      return res.status(401).json({ error: 'Incorrect email or password' });
    }

    req.session.user = { id: user._id, email: user.email };
    console.log('✅ User Logged In:', req.session.user);

    res.redirect('/userana.html');
  } catch (err) {
    console.error('❌ Error during user login:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ✅ Post Location

//get request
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

// ✅ Fetch Locations
app.get("/addlocation", async (req, res) => {
  try {
    // Fetch locations and fully populate user details from `Data`
    const locations = await Location.find().populate("userId");

    if (!locations || locations.length === 0) {
      return res.status(404).json({ error: "No locations found" });
    }

    // Convert images to base64 before sending JSON
    const formattedLocations = locations.map((location) => ({
      ...location.toObject(),
      userId: location.userId
        ? {
            ...location.userId.toObject(),
            image: location.userId.image
              ? location.userId.image.toString("base64")
              : null,
          }
        : null,
    }));

    console.log("✅ Full Location Data:", JSON.stringify(formattedLocations, null, 2));
    res.json(formattedLocations);
  } catch (error) {
    console.error("❌ Error fetching locations:", error.message);
    res.status(500).json({ error: error.message });
  }
});


//route








// ✅ admin User Profile  fetch
app.get('/profile', async (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ error: 'Unauthorized, please log in' });
  }
  try {
    const user = await Data.findById(req.session.user.id).lean();
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    delete user.password;
    // Convert the image buffer to a base64 string if it exists
    if (user.image) {
      user.image = user.image.toString('base64');
    }
    res.json(user);
  } catch (err) {
    console.error('❌ Error fetching user profile:', err);
    res.status(500).json({ error: 'Server error' });
  }
});


// ✅ Get User Profile by ID - New endpoint for viewing advisor profiles
app.get('/user/:userId', async (req, res) => {
  try {
    const userId = req.params.userId;
    console.log('🔍 Fetching user profile for ID:', userId);
    
    // First try to find in Data collection (advisors/admins)
    let user = await Data.findById(userId).lean();
    let userType = 'advisor';
    
    // If not found in Data, try Das collection (regular users)
    if (!user) {
      user = await Das.findById(userId).lean();
      userType = 'user';
    }
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Remove sensitive information
    delete user.password;
    
    // Convert image buffer to base64 if it exists
    if (user.image && Buffer.isBuffer(user.image)) {
      user.image = user.image.toString('base64');
    }
    
    // Add user type to response
    user.userType = userType;
    
    console.log(`✅ Found ${userType} profile:`, user.first, user.last);
    res.json(user);
  } catch (err) {
    console.error('❌ Error fetching user profile by ID:', err);
    res.status(500).json({ error: 'Server error' });
  }
});


//
//store profile detail


app.post('/profilepage', upload.fields([{ name: 'photo' }, { name: 'image' }]), async (req, res) => {
  try {
    const { first, last, email, password, mobile, gender, bikename, numberplate } = req.body;
    const photo = req.files['photo'] ? req.files['photo'][0].buffer : null;
    const image = req.files['image'] ? req.files['image'][0].buffer : null;

    const profileData = new Profile({
      first,
      last,
      email,
      mobile,
      gender,
      bikename,
      numberplate,
      photo,
      image,
    });

    await profileData.save();
    console.log('✅ Profile data saved:', profileData);
    res.redirect('/profile');
    // Note: Cannot send multiple responses, removed the redundant res.json() call
  } catch (err) {
    console.error('❌ Error saving profile data:', err);
    res.status(500).send('Error saving profile data');
  }
});

//user profile detail fetch

app.get('/userprofile', async (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ error: 'Unauthorized, please log in' });
  }

  try {
    const user = await Das.findById(req.session.user.id).lean();
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    delete user.password;

    // ✅ Ensure image exists before conversion
    if (user.image && Buffer.isBuffer(user.image)) {
      user.image = user.image.toString('base64');
    } else {
      console.warn("⚠️ No image found for user:", user.email);
    }

    res.json(user);
  } catch (err) {
    console.error('❌ Error fetching user profile:', err);
    res.status(500).json({ error: 'Server error' });
  }
});



// ✅ Post Bike Detail (Fixed)
const BikeDetail = require('./bikeSchema');

app.post('/bikedetail', async (req, res) => {
  try {
    if (!req.session.user || !req.session.user.id) {
      console.log("❌ Unauthorized request: No session user ID found");
      return res.status(401).json({ error: 'Unauthorized, please log in' });
    }

    const { bikename, licence, numberplate, detail } = req.body;
    const userId = req.session.user.id;

    console.log("🔍 Received bike details:", { bikename, licence, numberplate, detail });

    const newBikeDetail = new BikeDetail({
      bikename,
      licence,
      numberplate,
      detail,
      userId
    });

    await newBikeDetail.save();
    console.log("✅ Bike detail saved:", newBikeDetail);
    res.status(201).json({ message: 'Bike detail added successfully', bikeDetail: newBikeDetail });
  } catch (error) {
    console.error("❌ Database error:", error);
    res.status(500).json({ error: error.message });
  }
});

//request receive
app.post('/sendRequest', async (req, res) => {
  try {
      console.log("Received Request Body:", req.body); // Log request data

      const { userId, requestData } = req.body;
      if (!userId || !requestData) {
          return res.status(400).json({ error: "Missing required fields" });
      }

      const newRequest = new RequestModel({ userId, requestData, status: 'pending' });
      await newRequest.save();

      res.status(201).json({ message: "Request sent successfully" });
  } catch (error) {
      console.error("Error saving request:", error);
      res.status(500).json({ error: "Internal Server Error" });
  }
});


//get request
app.get("/fetch-requests/:advisorId", async (req, res) => {
  try {
      const { advisorId } = req.params;
      console.log("🔍 Fetching requests for Advisor ID:", advisorId);

      const requests = await Request.find({ advisorId })
          .populate("locationId")
          .populate("advisorId");

      console.log("✅ Requests found in database:", requests);
      res.json(requests);
  } catch (error) {
      console.error("❌ Error fetching requests:", error);
      res.status(500).json({ error: "Failed to fetch requests" });
  }
});

// ✅ Start Server
app.listen(port, () => {
  console.log(`🚀 Server running on port ${port}`);
});