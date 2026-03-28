# Authentication Module (MediMitra)

This folder contains all the necessary components to implement a robust Authentication system (Login, Signup, OTP, Password Reset) for both the Backend and Frontend.

## 📁 Directory Structure

```text
Authentication_Module/
├── backend/
│   ├── controllers/ auth.controller.js   # Logical functions for login/signup
│   ├── models/ User.js                    # MongoDB User schema
│   ├── routes/ auth.routes.js             # API route definitions
│   ├── middleware/ auth.middleware.js     # JWT protection & role guards
│   └── services/ email.service.js         # OTP email service (Nodemailer)
└── frontend/
    ├── screens/                           # React Native (Expo) Auth Screens
    └── services/ auth.service.ts          # API calling logic for frontend
```

## 🚀 Backend Integration

### 1. Install Dependencies
Ensure you have the following packages installed in your backend:
```bash
npm install express mongoose jsonwebtoken bcryptjs nodemailer
```

### 2. Configure Environment Variables
Add these to your `.env` file:
```env
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=7d
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```

### 3. Usage in App
In your `app.js` or `server.js`:
```javascript
const authRoutes = require('./Authentication_Module/backend/routes/auth.routes');
// ...
app.use('/api/auth', authRoutes);
```

## 📱 Frontend Integration

### 1. Requirements
The frontend screens are built using:
- **React Native / Expo**
- **Axios** (for API calls)
- **React Navigation** (for screen transitions)

### 2. Base API URL
Ensure your `auth.service.ts` points to the correct backend URL.

## 🔒 Security Features
- **Password Hashing**: Uses `bcryptjs` with 12 salt rounds.
- **JWT Authentication**: Secure token-based access.
- **OTP Verification**: Secure 6-digit email OTP for signup and password reset.
- **Role Guards**: Middleware to restrict access based on user roles (Patient, Guardian, Pharmacist).

---
Created by Antigravity for MediMitra.
