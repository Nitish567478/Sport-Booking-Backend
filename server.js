require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { connect } = require('./config/db');

const bookingsRouter = require('./routes/bookings');
const publicRouter = require('./routes/public');
const adminRouter = require('./routes/admin');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// routes
app.use('/api/public', publicRouter);
app.use('/api/bookings', bookingsRouter);
app.use('/api/admin', adminRouter);

app.get('/', (req, res) => {
  res.send('Badminton Court Booking API');
});

// error handler
app.use(errorHandler);

const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/acornglobus';

connect(MONGO_URI)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Backend listening on port ${PORT}`);
    });
  })
  .catch(err => {
    console.error('Mongo connection error', err);
    process.exit(1);
  });
