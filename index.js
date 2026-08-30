// require('dotenv').config();
// const express = require('express');
// const bcrypt = require('bcrypt');
// const cors = require('cors');
// const fs = require('fs');
// const path = require('path');

// const app = express();
// const PORT = process.env.PORT || 3001;

// app.use(express.json());
// app.use(cors());

// const DB_FILE = path.join(__dirname, 'database.json');

// // Initialize local storage file if it does not exist
// if (!fs.existsSync(DB_FILE)) {
//     fs.writeFileSync(DB_FILE, JSON.stringify({ users: [] }, null, 2));
// }

// function readLocalDatabase() {
//     const data = fs.readFileSync(DB_FILE, 'utf8');
//     return JSON.parse(data);
// }

// function writeLocalDatabase(data) {
//     fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
// }

// console.log("Sho't Left API running on http://localhost:3001");
// console.log("🚀 Permanent Local Database Connection Established! (Hard Drive Active)");

// // 1. SignUp Endpoint
// app.post('/api/signup', async (req, res) => {
//     try {
//         const { username, email, password } = req.body;
//         if (!username || !email || !password) {
//             return res.status(400).json({ error: "Bad Request", message: "Missing required fields." });
//         }

//         const db = readLocalDatabase();
//         const existingUser = db.users.find(u => u.username === username);
//         if (existingUser) {
//             return res.status(400).json({ error: "Bad Request", message: "Username already taken." });
//         }

//         const saltRounds = 10;
//         const hashedPassword = await bcrypt.hash(password, saltRounds);

//         const newUser = {
//             _id: Math.random().toString(36).substr(2, 9),
//             username,
//             email,
//             password: hashedPassword,
//             role: 'commuter',
//             createdAt: new Date()
//         };

//         db.users.push(newUser);
//         writeLocalDatabase(db);
        
//         console.log(`👤 User saved permanently to local PC database: ${username}`);
//         res.status(201).json({ success: true, message: "Signup successful! Saved permanently to local computer database." });
//     } catch (error) {
//         res.status(500).json({ error: "Server Error", message: error.message });
//     }
// });

// // 2. SignIn Endpoint
// app.post('/api/signin', async (req, res) => {
//     try {
//         const { username, password } = req.body;
//         if (!username || !password) {
//             return res.status(400).json({ error: "Bad Request", message: "Missing fields." });
//         }

//         const db = readLocalDatabase();
//         const user = db.users.find(u => u.username === username);
//         if (!user) {
//             return res.status(401).json({ error: "Unauthorized", message: "Invalid username or password." });
//         }

//         const isMatch = await bcrypt.compare(password, user.password);
//         if (!isMatch) {
//             return res.status(401).json({ error: "Unauthorized", message: "Invalid username or password." });
//         }

//         console.log(`🔑 User logged in permanently from MongoDB: ${username}`);
//         res.status(200).json({ success: true, message: "Sign-in successful!" });
//     } catch (error) {
//         res.status(500).json({ error: "Server Error", message: error.message });
//     }
// });

// // Structural Placeholder Routes to Satisfy App Requirements
// app.get('/api/routes', (req, res) => res.status(501).json({ error: "501 Not Implemented" }));
// app.post('/api/bookings', (req, res) => res.status(501).json({ error: "501 Not Implemented" }));
// app.get('/api/drivers', (req, res) => res.status(501).json({ error: "501 Not Implemented" }));
// app.post('/api/payments', (req, res) => res.status(501).json({ error: "501 Not Implemented" }));
// app.get('/api/ranks', (req, res) => res.status(501).json({ error: "501 Not Implemented" }));

// app.listen(PORT);




require('dotenv').config();
const express = require('express');
const bcrypt = require('bcrypt');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());
app.use(cors());

const DB_FILE = path.join(__dirname, 'database.json');

if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({ users: [], bookings: [], savedPlaces: [] }, null, 2));
}

function readLocalDatabase() {
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
}

function writeLocalDatabase(data) {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

console.log("Sho't Left API running on http://localhost:3001");
console.log("🚀 Permanent Local Database Connection Established! (Hard Drive Active)");

// 1. SignUp Endpoint
app.post('/api/signup', async (req, res) => {
    try {
        const { username, email, password } = req.body;
        if (!username || !email || !password) {
            return res.status(400).json({ error: "Bad Request", message: "Missing required fields." });
        }
        const db = readLocalDatabase();
        const existingUser = db.users.find(u => u.username === username);
        if (existingUser) {
            return res.status(400).json({ error: "Bad Request", message: "Username already taken." });
        }
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);
        const newUser = {
            _id: Math.random().toString(36).substr(2, 9),
            username,
            email,
            password: hashedPassword,
            role: 'commuter',
            createdAt: new Date()
        };
        db.users.push(newUser);
        writeLocalDatabase(db);
        res.status(201).json({ success: true, message: "Signup successful!" });
    } catch (error) {
        res.status(500).json({ error: "Server Error", message: error.message });
    }
});

// 2. SignIn Endpoint
app.post('/api/signin', async (req, res) => {
    try {
        const { username, password } = req.body;
        const db = readLocalDatabase();
        const user = db.users.find(u => u.username === username);
        if (!user) return res.status(401).json({ message: "Invalid credentials." });
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ message: "Invalid credentials." });
        res.status(200).json({ success: true, message: "Sign-in successful!" });
    } catch (error) {
        res.status(500).json({ error: "Server Error", message: error.message });
    }
});

// 3. Bookings Endpoints (Save trip transactions from Checkout screen)
app.get('/api/bookings', (req, res) => {
    const db = readLocalDatabase();
    res.status(200).json(db.bookings || []);
});

app.post('/api/bookings', (req, res) => {
    const { origin, destination, seats, totalCost, reference, ticketCode, date } = req.body;
    const db = readLocalDatabase();
    if (!db.bookings) db.bookings = [];
    
    const newBooking = { origin, destination, seats, totalCost, reference, ticketCode, date };
    db.bookings.push(newBooking);
    writeLocalDatabase(db);
    res.status(201).json({ success: true, booking: newBooking });
});

// 4. Saved Places Endpoints
app.get('/api/saved-places', (req, res) => {
    const db = readLocalDatabase();
    res.status(200).json(db.savedPlaces || []);
});

app.post('/api/saved-places', (req, res) => {
    const { label, address } = req.body;
    const db = readLocalDatabase();
    if (!db.savedPlaces) db.savedPlaces = [];
    
    const newPlace = { id: Math.random().toString(36).substr(2, 5), label, address };
    db.savedPlaces.push(newPlace);
    writeLocalDatabase(db);
    res.status(201).json({ success: true, place: newPlace });
});

app.get('/api/routes', (req, res) => res.status(501).json({ error: "501 Not Implemented" }));
app.get('/api/drivers', (req, res) => res.status(501).json({ error: "501 Not Implemented" }));
app.get('/api/ranks', (req, res) => res.status(501).json({ error: "501 Not Implemented" }));

app.listen(PORT);





// require('dotenv').config();
// const express = require('express');
// const bcrypt = require('bcrypt');
// const mongoose = require('mongoose');
// const cors = require('cors');

// const app = express();
// const PORT = process.env.PORT || 3001;

// app.use(express.json());
// app.use(cors());

// const MONGO_URI = 'mongodb://127.0.0.1:27017/shot_left_db';

// mongoose.connect(MONGO_URI)
//     .then(() => console.log("🚀 Permanent Local Database Connection Established!"))
//     .catch(err => console.error("❌ MongoDB Local Connection Error:", err));

// const userSchema = new mongoose.Schema({
//     username: { type: String, required: true, unique: true },
//     email: { type: String, required: true },
//     password: { type: String, required: true },
//     role: { type: String, default: 'commuter' },
//     createdAt: { type: Date, default: Date.now }
// });

// const User = mongoose.model('User', userSchema);

// app.post('/api/signup', async (req, res) => {
//     try {
//         const { username, email, password } = req.body;
//         if (!username || !email || !password) {
//             return res.status(400).json({ error: "Bad Request", message: "Missing required fields." });
//         }

//         const existingUser = await User.findOne({ username });
//         if (existingUser) {
//             return res.status(400).json({ error: "Bad Request", message: "Username already taken." });
//         }

//         const saltRounds = 10;
//         const hashedPassword = await bcrypt.hash(password, saltRounds);

//         const newUser = new User({ username, email, password: hashedPassword });  
//         await newUser.save();
        
//         console.log(`👤 User saved permanently to local PC database: ${username}`);
//         res.status(201).json({ success: true, message: "Signup successful! Saved permanently to local computer database." });
//     } catch (error) {
//         res.status(500).json({ error: "Server Error", message: error.message });
//     }
// });

// app.post('/api/signin', async (req, res) => {
//     try {
//         const { username, password } = req.body;
//         if (!username || !password) {
//             return res.status(400).json({ error: "Bad Request", message: "Missing fields." });
//         }

//         const user = await User.findOne({ username });
//         if (!user) {
//             return res.status(401).json({ error: "Unauthorized", message: "Invalid username or password." });
//         }

//         const isMatch = await bcrypt.compare(password, user.password);
//         if (!isMatch) {
//             return res.status(401).json({ error: "Unauthorized", message: "Invalid username or password." });
//         }

//         console.log(`🔑 User logged in permanently from MongoDB: ${username}`);
//         res.status(200).json({ success: true, message: "Sign-in successful!" });
//     } catch (error) {
//         res.status(500).json({ error: "Server Error", message: error.message });
//     }
// });

// app.get('/api/routes', (req, res) => res.status(501).json({ error: "501 Not Implemented" }));
// app.post('/api/bookings', (req, res) => res.status(501).json({ error: "501 Not Implemented" }));
// app.get('/api/drivers', (req, res) => res.status(501).json({ error: "501 Not Implemented" }));
// app.post('/api/payments', (req, res) => res.status(501).json({ error: "501 Not Implemented" }));
// app.get('/api/ranks', (req, res) => res.status(501).json({ error: "501 Not Implemented" }));

// app.listen(PORT, () => console.log(`Sho't Left API running on http://localhost:${PORT}`));

// require('dotenv').config();
// const express = require('express');
// const bcrypt = require('bcrypt');
// const mongoose = require('mongoose');
// const cors = require('cors');
// const { MongoMemoryServer } = require('mongodb-memory-server');

// const app = express();
// const PORT = process.env.PORT || 3001;

// app.use(express.json());
// app.use(cors());

// async function startLocalStorageDatabase() {
//     try {
//         const localInstance = await MongoMemoryServer.create({
//             instance: {
//                 dbPath: './db_files',
//                 storageEngine: 'wiredTiger'
//             }
//         });
//         const localDatabaseUri = localInstance.getUri();
        
//         await mongoose.connect(localDatabaseUri);
//         console.log("Sho't Left API running on http://localhost:3001");
//         console.log("🚀 Permanent Local Database Connection Established! (Hard Drive Active)");
//     } catch (err) {
//         console.error("❌ Local hard-drive database failed to start:", err);
//     }
// }
// startLocalStorageDatabase();

// const userSchema = new mongoose.Schema({
//     username: { type: String, required: true, unique: true },
//     email: { type: String, required: true },
//     password: { type: String, required: true },
//     role: { type: String, default: 'commuter' },
//     createdAt: { type: Date, default: Date.now }
// });

// const User = mongoose.model('User', userSchema);

// app.post('/api/signup', async (req, res) => {
//     try {
//         const { username, email, password } = req.body;
//         if (!username || !email || !password) {
//             return res.status(400).json({ error: "Bad Request", message: "Missing required fields." });
//         }

//         const existingUser = await User.findOne({ username });
//         if (existingUser) {
//             return res.status(400).json({ error: "Bad Request", message: "Username already taken." });
//         }

//         const saltRounds = 10;
//         const hashedPassword = await bcrypt.hash(password, saltRounds);

//         const newUser = new User({ username, email, password: hashedPassword });  
//         await newUser.save();
        
//         console.log(`👤 User saved permanently to local PC files: ${username}`);
//         res.status(201).json({ success: true, message: "Signup successful! Saved permanently to local computer database files." });
//     } catch (error) {
//         res.status(500).json({ error: "Server Error", message: error.message });
//     }
// });

// app.post('/api/signin', async (req, res) => {
//     try {
//         const { username, password } = req.body;
//         if (!username || !password) {
//             return res.status(400).json({ error: "Bad Request", message: "Missing fields." });
//         }

//         const user = await User.findOne({ username });
//         if (!user) {
//             return res.status(401).json({ error: "Unauthorized", message: "Invalid username or password." });
//         }

//         const isMatch = await bcrypt.compare(password, user.password);
//         if (!isMatch) {
//             return res.status(401).json({ error: "Unauthorized", message: "Invalid username or password." });
//         }

//         console.log(`🔑 User logged in permanently from local database files: ${username}`);
//         res.status(200).json({ success: true, message: "Sign-in successful!" });
//     } catch (error) {
//         res.status(500).json({ error: "Server Error", message: error.message });
//     }
// });

// app.get('/api/routes', (req, res) => res.status(501).json({ error: "501 Not Implemented" }));
// app.post('/api/bookings', (req, res) => res.status(501).json({ error: "501 Not Implemented" }));
// app.get('/api/drivers', (req, res) => res.status(501).json({ error: "501 Not Implemented" }));
// app.post('/api/payments', (req, res) => res.status(501).json({ error: "501 Not Implemented" }));
// app.get('/api/ranks', (req, res) => res.status(501).json({ error: "501 Not Implemented" }));

// app.listen(PORT, () => console.log(`Sho't Left API running on http://localhost:${PORT}`));
