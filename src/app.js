const express = require("express");
const authRoutes = require("./routes/auth.route");
// the work of main app file like app.js is to create an express server and config the middlewares and routes and export the app to server.js to start the server
const cookieparser = require("cookie-parser");
const app = express();
app.use(express.json()); // Middleware to parse JSON request bodies
app.use(cookieparser());

console.log("Auth routes loaded");
//redirect to auth routes for any request starting with /api/auth
app.use("/api/auth", authRoutes);

module.exports = app;


