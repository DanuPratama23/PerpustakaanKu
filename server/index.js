require('dotenv').config();
const express = require('express');
const cors    = require('cors');

const app = express();

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());

// Routes
app.use('/api/auth',         require('./src/routes/auth'));
app.use('/api/buku',         require('./src/routes/buku'));
app.use('/api/siswa',        require('./src/routes/siswa'));
app.use('/api/peminjaman',   require('./src/routes/peminjaman'));
app.use('/api/pengembalian', require('./src/routes/pengembalian'));

app.get('/', (req, res) => res.json({ message: 'PerpustakaanKu API running' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server berjalan di http://localhost:${PORT}`));
