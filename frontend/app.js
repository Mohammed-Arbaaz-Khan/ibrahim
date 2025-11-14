const API_URL = 'http://localhost:3000/api';
let currentUser = null;
let currentRecommendation = null;

// Check if user is logged in
window.onload = function () {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showApp();
    }
};

// Tab switching
function showTab(tab) {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const tabs = document.querySelectorAll('.tab');

    tabs.forEach(t => t.classList.remove('active'));

    if (tab === 'login') {
        loginForm.style.display = 'block';
        registerForm.style.display = 'none';
        tabs[0].classList.add('active');
    } else {
        loginForm.style.display = 'none';
        registerForm.style.display = 'block';
        tabs[1].classList.add('active');
    }
}

// Login
async function login() {
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;

    if (!username || !password) {
        alert('Please enter username and password');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        if (data.success) {
            currentUser = data.user;
            localStorage.setItem('user', JSON.stringify(currentUser));
            showApp();
        } else {
            alert('Login failed: ' + data.error);
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// Register
async function register() {
    const username = document.getElementById('regUsername').value;
    const password = document.getElementById('regPassword').value;
    const location = document.getElementById('regLocation').value;
    const area = document.getElementById('regArea').value;

    if (!username || !password || !location || !area) {
        alert('Please fill all fields');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password, location, area })
        });

        const data = await response.json();

        if (data.success) {
            alert('Registration successful! Please login.');
            showTab('login');
        } else {
            alert('Registration failed: ' + data.error);
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// Logout
function logout() {
    currentUser = null;
    localStorage.removeItem('user');
    document.getElementById('authSection').style.display = 'block';
    document.getElementById('appSection').style.display = 'none';
    document.getElementById('userInfo').style.display = 'none';
}

// Show app after login
async function showApp() {
    document.getElementById('authSection').style.display = 'none';
    document.getElementById('appSection').style.display = 'block';
    document.getElementById('userInfo').style.display = 'flex';
    document.getElementById('welcomeMsg').textContent = `Welcome, ${currentUser.username}!`;

    // Show admin section if admin
    if (currentUser.role === 'admin') {
        document.getElementById('adminSection').style.display = 'block';
    }

    // Load crops
    await loadCrops();

    // Setup form handlers
    setupFormHandlers();
}

// Load crops
async function loadCrops() {
    try {
        const response = await fetch(`${API_URL}/crops`);
        const data = await response.json();

        if (data.success) {
            const select = document.getElementById('cropSelect');
            select.innerHTML = '<option value="">-- Select Crop --</option>';
            data.crops.forEach(crop => {
                const option = document.createElement('option');
                option.value = crop.name;
                option.textContent = crop.name;
                select.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Error loading crops:', error);
    }
}

// Setup form handlers
function setupFormHandlers() {
    document.getElementById('recommendationForm').onsubmit = async function (e) {
        e.preventDefault();

        const cropName = document.getElementById('cropSelect').value;
        const soilPh = document.getElementById('soilPh').value;
        const soilN = document.getElementById('soilN').value;
        const soilP = document.getElementById('soilP').value;
        const soilK = document.getElementById('soilK').value;
        const growthStage = document.getElementById('growthStage').value;

        try {
            const response = await fetch(`${API_URL}/recommendations/request`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: currentUser.id,
                    cropName,
                    soilPh,
                    soilN,
                    soilP,
                    soilK,
                    growthStage
                })
            });

            const data = await response.json();

            if (data.success) {
                currentRecommendation = data.recommendation;
                displayRecommendation(data.recommendation);
            } else {
                alert('Error: ' + data.error);
            }
        } catch (error) {
            alert('Error: ' + error.message);
        }
    };

    document.getElementById('cropForm').onsubmit = async function (e) {
        e.preventDefault();

        const name = document.getElementById('cropName').value;
        const nRequirement = document.getElementById('cropN').value;
        const pRequirement = document.getElementById('cropP').value;
        const kRequirement = document.getElementById('cropK').value;

        try {
            const response = await fetch(`${API_URL}/admin/crops`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, nRequirement, pRequirement, kRequirement })
            });

            const data = await response.json();

            if (data.success) {
                alert('Crop added/updated successfully!');
                loadCrops();
                document.getElementById('cropForm').reset();
            } else {
                alert('Error: ' + data.error);
            }
        } catch (error) {
            alert('Error: ' + error.message);
        }
    };
}

// Display recommendation
function displayRecommendation(rec) {
    const resultDiv = document.getElementById('recommendationResult');
    resultDiv.innerHTML = `
        <div class="result-item">
            <strong>Fertilizer Type:</strong> ${rec.fertilizerType}
        </div>
        <div class="result-item">
            <strong>Recommended Quantity:</strong> ${rec.quantity} kg/ha
        </div>
        <div class="result-item">
            <strong>Application Timing:</strong> ${rec.timing}
        </div>
        <div class="result-item">
            <strong>Nitrogen Deficit:</strong> ${rec.nDeficit.toFixed(2)} kg/ha
        </div>
        <div class="result-item">
            <strong>Phosphorus Deficit:</strong> ${rec.pDeficit.toFixed(2)} kg/ha
        </div>
        <div class="result-item">
            <strong>Potassium Deficit:</strong> ${rec.kDeficit.toFixed(2)} kg/ha
        </div>
    `;
    document.getElementById('resultSection').style.display = 'block';
    document.getElementById('feedbackText').value = '';
}

// Save recommendation
async function saveRecommendation() {
    if (!currentRecommendation) {
        alert('No recommendation to save');
        return;
    }

    alert('Recommendation saved successfully!');
}

// Download recommendation
function downloadRecommendation() {
    if (!currentRecommendation) {
        alert('No recommendation to download');
        return;
    }

    const cropName = document.getElementById('cropSelect').value;
    const soilPh = document.getElementById('soilPh').value;
    const soilN = document.getElementById('soilN').value;
    const soilP = document.getElementById('soilP').value;
    const soilK = document.getElementById('soilK').value;
    const growthStage = document.getElementById('growthStage').value;

    const content = `
FERTILIZER RECOMMENDATION SUMMARY
================================

Date: ${new Date().toLocaleString()}
Farmer: ${currentUser.username}
Location: ${currentUser.location || 'N/A'}
Farm Area: ${currentUser.area || 'N/A'} hectares

CROP INFORMATION
----------------
Crop: ${cropName}
Growth Stage: ${growthStage}

SOIL PARAMETERS
---------------
pH Level: ${soilPh}
Nitrogen (N): ${soilN} kg/ha
Phosphorus (P): ${soilP} kg/ha
Potassium (K): ${soilK} kg/ha

RECOMMENDATION
--------------
Fertilizer Type: ${currentRecommendation.fertilizerType}
Recommended Quantity: ${currentRecommendation.quantity} kg/ha
Application Timing: ${currentRecommendation.timing}

NUTRIENT DEFICITS
-----------------
Nitrogen Deficit: ${currentRecommendation.nDeficit.toFixed(2)} kg/ha
Phosphorus Deficit: ${currentRecommendation.pDeficit.toFixed(2)} kg/ha
Potassium Deficit: ${currentRecommendation.kDeficit.toFixed(2)} kg/ha

================================
Generated by Fertilizer Recommendation System
    `;

    const blob = new Blob([content], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fertilizer_recommendation_${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
}

// Submit feedback
async function submitFeedback() {
    const feedbackText = document.getElementById('feedbackText').value;

    if (!feedbackText.trim()) {
        alert('Please enter your feedback');
        return;
    }

    if (!currentRecommendation) {
        alert('No recommendation to provide feedback for');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/feedback`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userId: currentUser.id,
                recommendationId: currentRecommendation.id,
                feedback: feedbackText
            })
        });

        const data = await response.json();

        if (data.success) {
            alert('Thank you for your feedback!');
            document.getElementById('feedbackText').value = '';
        } else {
            alert('Error submitting feedback: ' + data.error);
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// Load history
async function loadHistory() {
    try {
        const response = await fetch(`${API_URL}/recommendations/user/${currentUser.id}`);
        const data = await response.json();

        if (data.success) {
            const historyDiv = document.getElementById('historyList');

            if (data.recommendations.length === 0) {
                historyDiv.innerHTML = '<p>No recommendations yet.</p>';
                return;
            }

            historyDiv.innerHTML = data.recommendations.map(rec => `
                <div class="history-item">
                    <p><strong>Crop:</strong> ${rec.crop_name}</p>
                    <p><strong>Fertilizer:</strong> ${rec.fertilizer_type} - ${rec.quantity} kg/ha</p>
                    <p><strong>Growth Stage:</strong> ${rec.growth_stage}</p>
                    <p><strong>Soil:</strong> pH ${rec.soil_ph}, N:${rec.soil_n}, P:${rec.soil_p}, K:${rec.soil_k}</p>
                    <small>${new Date(rec.created_at).toLocaleString()}</small>
                </div>
            `).join('');
        }
    } catch (error) {
        alert('Error loading history: ' + error.message);
    }
}

// Load feedback (admin)
async function loadFeedback() {
    try {
        const response = await fetch(`${API_URL}/admin/feedback`);
        const data = await response.json();

        if (data.success) {
            const feedbackDiv = document.getElementById('feedbackList');

            if (data.feedback.length === 0) {
                feedbackDiv.innerHTML = '<p>No feedback yet.</p>';
                return;
            }

            feedbackDiv.innerHTML = data.feedback.map(fb => `
                <div class="history-item">
                    <p><strong>User:</strong> ${fb.username}</p>
                    <p><strong>Recommendation ID:</strong> ${fb.recommendation_id}</p>
                    <p><strong>Feedback:</strong> ${fb.feedback}</p>
                    <small>${new Date(fb.created_at).toLocaleString()}</small>
                </div>
            `).join('');
        }
    } catch (error) {
        alert('Error loading feedback: ' + error.message);
    }
}
