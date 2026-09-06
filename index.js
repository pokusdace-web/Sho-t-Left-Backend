require('dotenv').config();

const express = require('express');
const bcrypt = require('bcrypt');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();

const PORT = process.env.PORT || 3001;

const DB_FILE = path.join(__dirname, 'database.json');

// =====================================================
// MIDDLEWARE
// =====================================================

app.use(cors());
app.use(express.json());

// =====================================================
// DATABASE
// =====================================================

function initializeDatabase() {
    try {
        if (!fs.existsSync(DB_FILE)) {
            const newDatabase = {
                users: [],
                bookings: [],
                savedPlaces: []
            };

            fs.writeFileSync(
                DB_FILE,
                JSON.stringify(newDatabase, null, 2),
                'utf8'
            );

            console.log('database.json created.');
            return;
        }

        const data = fs.readFileSync(DB_FILE, 'utf8');

        let db;

        try {
            db = JSON.parse(data);
        } catch (error) {
            console.error('database.json is corrupted.');

            db = {
                users: [],
                bookings: [],
                savedPlaces: []
            };

            fs.writeFileSync(
                DB_FILE,
                JSON.stringify(db, null, 2),
                'utf8'
            );

            return;
        }

        let changed = false;

        if (!Array.isArray(db.users)) {
            db.users = [];
            changed = true;
        }

        if (!Array.isArray(db.bookings)) {
            db.bookings = [];
            changed = true;
        }

        if (!Array.isArray(db.savedPlaces)) {
            db.savedPlaces = [];
            changed = true;
        }

        if (changed) {
            fs.writeFileSync(
                DB_FILE,
                JSON.stringify(db, null, 2),
                'utf8'
            );
        }

        console.log('Database initialized successfully.');

    } catch (error) {
        console.error('Database initialization error:', error);
        process.exit(1);
    }
}

function readLocalDatabase() {
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
}

function writeLocalDatabase(data) {
    fs.writeFileSync(
        DB_FILE,
        JSON.stringify(data, null, 2),
        'utf8'
    );
}

initializeDatabase();

// =====================================================
// HOME / HEALTH CHECK
// =====================================================

app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: "Sho't Left API is running!",
        status: 'online'
    });
});

app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Backend connection successful.',
        timestamp: new Date().toISOString()
    });
});

// =====================================================
// SIGN UP
// =====================================================

app.post('/api/signup', async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // Check required fields
        if (!username || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Username, email and password are required.'
            });
        }

        const cleanUsername = String(username).trim();
        const cleanEmail = String(email).trim().toLowerCase();

        // Password length
        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 6 characters long.'
            });
        }

        const db = readLocalDatabase();

        // Check existing account
        const existingUser = db.users.find(user =>
            String(user.username).toLowerCase() === cleanUsername.toLowerCase() ||
            String(user.email).toLowerCase() === cleanEmail
        );

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'Username or email is already registered.'
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const newUser = {
            _id: Date.now().toString(),
            username: cleanUsername,
            email: cleanEmail,
            password: hashedPassword,
            role: 'commuter',
            createdAt: new Date().toISOString()
        };

        db.users.push(newUser);

        writeLocalDatabase(db);

        console.log(`New account created: ${cleanUsername}`);

        return res.status(201).json({
            success: true,
            message: 'User registered successfully!',
            user: {
                id: newUser._id,
                username: newUser.username,
                email: newUser.email,
                role: newUser.role
            }
        });

    } catch (error) {
        console.error('Signup error:', error);

        return res.status(500).json({
            success: false,
            message: 'Server error while creating account.'
        });
    }
});

// =====================================================
// SIGN IN
// =====================================================

app.post('/api/signin', async (req, res) => {
    try {
        const { email, username, password } = req.body;

        if ((!email && !username) || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email/username and password are required.'
            });
        }

        const loginValue = String(email || username)
            .trim()
            .toLowerCase();

        const db = readLocalDatabase();

        // Find by email OR username
        const user = db.users.find(currentUser =>
            String(currentUser.email).toLowerCase() === loginValue ||
            String(currentUser.username).toLowerCase() === loginValue
        );

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email/username or password.'
            });
        }

        // Check password
        const passwordIsCorrect = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordIsCorrect) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email/username or password.'
            });
        }

        console.log(`User signed in: ${user.username}`);

        return res.status(200).json({
            success: true,
            message: 'Sign in successful!',
            user: {
                id: user._id || user.id,
                username: user.username,
                email: user.email,
                role: user.role || 'commuter'
            }
        });

    } catch (error) {
        console.error('Signin error:', error);

        return res.status(500).json({
            success: false,
            message: 'Server error while signing in.'
        });
    }
});

// =====================================================
// START SERVER
// =====================================================

app.listen(PORT, '0.0.0.0', () => {
    console.log('========================================');
    console.log("       SHO'T LEFT TRANSPORTS API");
    console.log('========================================');
    console.log(`Server running on port ${PORT}`);
    console.log(`Local: http://localhost:${PORT}`);
    console.log(`Health: http://localhost:${PORT}/api/health`);
    console.log('========================================');
});