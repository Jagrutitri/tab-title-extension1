const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const sequelize = require('./config/db');
const Profile = require('./models/profile');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Create table if not exists
sequelize.sync();

app.post('/api/profiles', async (req, res) => {
  try {
    console.log("📥 Received data:", req.body); 
    const profile = await Profile.create(req.body);
    res.status(201).json(profile);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.listen(4000, () => console.log('✅ Server running on http://localhost:4000'));
