// ---------------------------
// Load Dependencies
// ---------------------------
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const bodyParser = require('body-parser');

// ---------------------------
// Initialize App
// ---------------------------
const app = express();
app.use(cors());
app.use(bodyParser.json());

// ---------------------------
// Connect to MongoDB
// ---------------------------
const mongoURI = 'mongodb://127.0.0.1:27017/furbabies';
mongoose.connect(mongoURI, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => console.log('✅ MongoDB connected'))
    .catch(err => console.error('❌ MongoDB connection error:', err));

// ---------------------------
// User Schema & Model
// ---------------------------
const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
});

const User = mongoose.model('User', userSchema);

// ---------------------------
// Routes
// ---------------------------

// Home route
app.get('/', (req, res) => {
    res.send('Furbabies API running...');
});

// Register user
app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Check if user exists
        const existingUser = await User.findOne({ email });
        if(existingUser){
            return res.status(400).json({ message: 'Email already registered!' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create new user
        const newUser = new User({ name, email, password: hashedPassword });
        await newUser.save();

        res.status(201).json({ message: 'Registration successful!', user: { name, email } });
    } catch(err){
        console.error(err);
        res.status(500).json({ message: 'Server error. Try again later.' });
    }
});

// Login user
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if(!user){
            return res.status(400).json({ message: 'Invalid email or password!' });
        }

        // Compare password
        const isMatch = await bcrypt.compare(password, user.password);
        if(!isMatch){
            return res.status(400).json({ message: 'Invalid email or password!' });
        }

        res.json({ message: 'Login successful!', user: { name: user.name, email: user.email } });
    } catch(err){
        console.error(err);
        res.status(500).json({ message: 'Server error. Try again later.' });
    }
});

// ---------------------------
// Start Server
// ---------------------------
const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
