require('dotenv').config();
const mongoose = require('mongoose');

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    try {
      await mongoose.connection.collection('users').dropIndex('phone_1');
      console.log('✅ Dropped phone_1 index from users collection.');
    } catch (err) {
      console.log('⚠️ Index might not exist or already dropped: ' + err.message);
    }
    process.exit(0);
  })
  .catch(err => {
    console.error('Failed to connect to MongoDB', err);
    process.exit(1);
  });
