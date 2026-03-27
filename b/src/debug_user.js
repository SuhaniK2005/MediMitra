const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, 'src', '.env') });

const Patient = require('./src/models/Patient.model');
const Shopkeeper = require('./src/models/Shopkeeper.model');

async function checkUser() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to DB');

  const phone = '9334950401';
  
  const patient = await Patient.findOne({ phone });
  if (patient) {
    console.log('Found in Patient collection:', { id: patient._id, name: patient.name, role: patient.role });
  } else {
    console.log('Not found in Patient collection');
  }

  const shopkeeper = await Shopkeeper.findOne({ phone });
  if (shopkeeper) {
    console.log('Found in Shopkeeper collection:', { id: shopkeeper._id, name: shopkeeper.name, role: shopkeeper.role });
  } else {
    console.log('Not found in Shopkeeper collection');
  }

  mongoose.disconnect();
}

checkUser();

