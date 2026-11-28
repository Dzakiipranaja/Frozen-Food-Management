const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/api', (req, res) => {
  json({ message: 'Halo dari Node.js backend!' });
});

app.listen(PORT, () => {
  console.log(`Server berjalan di port ${PORT}`);
});