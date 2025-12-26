const express = require('express');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.post('/api/submit', async (req, res) => {
  try {
    const { full_name, email, phone, gender, interests, agreed_terms } = req.body;
    
    const interestsStr = Array.isArray(interests) ? interests.join(', ') : interests || '';
    
    const [result] = await db.query(
      'INSERT INTO form_submissions (full_name, email, phone, gender, interests, agreed_terms) VALUES (?, ?, ?, ?, ?, ?)',
      [full_name, email, phone, gender, interestsStr, agreed_terms ? 1 : 0]
    );
    
    res.json({ success: true, message: 'Form submitted successfully!', id: result.insertId });
  } catch (error) {
    console.error('Error submitting form:', error);
    res.status(500).json({ success: false, message: 'Error submitting form' });
  }
});


app.get('/admin', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM form_submissions ORDER BY submitted_at DESC');
    res.json(rows);
  } catch (error) {
    console.error('Error fetching submissions:', error);
    res.status(500).json({ success: false, message: 'Error fetching submissions' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
