const express  = require('express');
const mongoose = require('mongoose');
const dotenv   = require('dotenv');
const cors     = require('cors');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Routes
const authRouter     = require('./routes/auth');
const progressRouter = require('./routes/progress');
const weightRouter   = require('./routes/weight');
const feedbackRouter = require('./routes/feedback');
const usersRouter    = require('./routes/users');

app.use('/auth',     authRouter);
app.use('/progress', progressRouter);
app.use('/weight',   weightRouter);
app.use('/feedback', feedbackRouter);
app.use('/users',    usersRouter);

// MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Συνδέθηκε με MongoDB!'))
  .catch(err => console.log('❌ Σφάλμα σύνδεσης:', err));

app.get('/', (req, res) => {
  res.json({ message: '🚀 Ascendify API τρέχει!' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server στο port ${PORT}`));