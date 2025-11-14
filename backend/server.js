const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./db');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());

// Register
app.post('/api/auth/register', async (req, res) => {
    try {
        const { username, password, location, area } = req.body;
        const [result] = await db.query(
            'INSERT INTO users (username, password, location, area) VALUES (?, ?, ?, ?)',
            [username, password, location, area]
        );
        res.json({ success: true, userId: result.insertId });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// Login
app.post('/api/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const [users] = await db.query(
            'SELECT * FROM users WHERE username = ? AND password = ?',
            [username, password]
        );
        if (users.length > 0) {
            res.json({ success: true, user: users[0] });
        } else {
            res.status(401).json({ success: false, error: 'Invalid credentials' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get Crops
app.get('/api/crops', async (req, res) => {
    try {
        const [crops] = await db.query('SELECT * FROM crops');
        res.json({ success: true, crops });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Submit Recommendation Request
app.post('/api/recommendations/request', async (req, res) => {
    try {
        const { userId, cropName, soilPh, soilN, soilP, soilK, growthStage } = req.body;

        // Get crop requirements
        const [crops] = await db.query('SELECT * FROM crops WHERE name = ?', [cropName]);

        if (crops.length === 0) {
            return res.status(404).json({ success: false, error: 'Crop not found' });
        }

        const crop = crops[0];

        // Simple recommendation logic
        const nDeficit = Math.max(0, crop.n_requirement - soilN);
        const pDeficit = Math.max(0, crop.p_requirement - soilP);
        const kDeficit = Math.max(0, crop.k_requirement - soilK);

        let fertilizerType = 'NPK';
        let quantity = ((nDeficit + pDeficit + kDeficit) / 3) * 1.2;
        let timing = `Apply during ${growthStage} stage`;

        // Save recommendation
        const [result] = await db.query(
            'INSERT INTO recommendations (user_id, crop_name, soil_ph, soil_n, soil_p, soil_k, growth_stage, fertilizer_type, quantity, timing) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [userId, cropName, soilPh, soilN, soilP, soilK, growthStage, fertilizerType, quantity, timing]
        );

        res.json({
            success: true,
            recommendation: {
                id: result.insertId,
                fertilizerType,
                quantity: quantity.toFixed(2),
                timing,
                nDeficit,
                pDeficit,
                kDeficit
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get Recommendation by ID
app.get('/api/recommendations/:id', async (req, res) => {
    try {
        const [recommendations] = await db.query(
            'SELECT * FROM recommendations WHERE id = ?',
            [req.params.id]
        );
        if (recommendations.length > 0) {
            res.json({ success: true, recommendation: recommendations[0] });
        } else {
            res.status(404).json({ success: false, error: 'Not found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Save Recommendation
app.post('/api/recommendations/save', async (req, res) => {
    try {
        const { userId, cropName, soilPh, soilN, soilP, soilK, growthStage, fertilizerType, quantity, timing } = req.body;
        const [result] = await db.query(
            'INSERT INTO recommendations (user_id, crop_name, soil_ph, soil_n, soil_p, soil_k, growth_stage, fertilizer_type, quantity, timing) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [userId, cropName, soilPh, soilN, soilP, soilK, growthStage, fertilizerType, quantity, timing]
        );
        res.json({ success: true, id: result.insertId });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get User History
app.get('/api/recommendations/user/:userId', async (req, res) => {
    try {
        const [recommendations] = await db.query(
            'SELECT * FROM recommendations WHERE user_id = ? ORDER BY created_at DESC',
            [req.params.userId]
        );
        res.json({ success: true, recommendations });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Admin: Add/Update Crop
app.post('/api/admin/crops', async (req, res) => {
    try {
        const { name, nRequirement, pRequirement, kRequirement } = req.body;
        const [result] = await db.query(
            'INSERT INTO crops (name, n_requirement, p_requirement, k_requirement) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE n_requirement = ?, p_requirement = ?, k_requirement = ?',
            [name, nRequirement, pRequirement, kRequirement, nRequirement, pRequirement, kRequirement]
        );
        res.json({ success: true, id: result.insertId });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Submit Feedback
app.post('/api/feedback', async (req, res) => {
    try {
        const { userId, recommendationId, feedback } = req.body;
        const [result] = await db.query(
            'INSERT INTO feedback (user_id, recommendation_id, feedback) VALUES (?, ?, ?)',
            [userId, recommendationId, feedback]
        );
        res.json({ success: true, id: result.insertId });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Admin: Get All Feedback
app.get('/api/admin/feedback', async (req, res) => {
    try {
        const [feedback] = await db.query(
            'SELECT f.*, u.username FROM feedback f JOIN users u ON f.user_id = u.id ORDER BY f.created_at DESC'
        );
        res.json({ success: true, feedback });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
