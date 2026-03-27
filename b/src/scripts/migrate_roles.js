const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const User = require('../models/User');

const migrate = async () => {
  try {
    console.log('Connecting to:', process.env.MONGO_URI);
    await mongoose.connect(process.env.MONGO_URI);
    console.log('[Migration] Connected to MongoDB');

    const users = await User.find({});
    console.log(`[Migration] Found ${users.length} users to migrate`);

    let migratedCount = 0;
    for (const user of users) {
      // Use toObject() to check for the old 'role' field directly if Mongoose schema hid it
      const userObj = user.toObject();
      
      if (userObj.role && (!user.roles || user.roles.length === 0)) {
        user.roles = [userObj.role];
        user.currentRole = userObj.role;
        
        // We can't easily remove the field via Mongoose if it's not in the schema anymore,
        // but we can use update() with $unset if we really wanted to.
        // For now, setting roles and currentRole is most important.
        await user.save();
        migratedCount++;
      }
    }

    console.log(`[Migration] Successfully migrated ${migratedCount} users.`);
    
    // Optional: Clean up the old 'role' field using direct MongoDB driver via Mongoose
    if (migratedCount > 0) {
      console.log('[Migration] Unsetting old "role" field...');
      await User.updateMany({}, { $unset: { role: 1 } });
      console.log('[Migration] Cleanup complete.');
    }

    process.exit(0);
  } catch (err) {
    console.error('[Migration] Error:', err);
    process.exit(1);
  }
};

migrate();
