// for testing only, not used in production

require('dotenv').config()
const nodemailer = require('nodemailer')

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    type: 'OAuth2',
    user: process.env.EMAIL_USER,          // ← EMAIL_USER
    clientId: process.env.CLIENT_ID,        // ← CLIENT_ID
    clientSecret: process.env.CLIENT_SECRET, // ← CLIENT_SECRET
    refreshToken: process.env.REFRESH_TOKEN, // ← REFRESH_TOKEN
  }
})

transporter.verify((error, success) => {
  if (error) {
    console.log('ERROR:', error)
  } else {
    console.log('Server is ready to send emails ✅')
  }
})