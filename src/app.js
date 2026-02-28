// the work of main app file like app.js is to create an express server and config the middlewares and routes and export the app to server.js to start the server
const express = require("express");
//import routes
const authRoutes = require("./routes/auth.route");
const accountRoutes = require("./routes/account.route");
const cookieparser = require("cookie-parser");// cookie-parser is a middleware that parses cookies and makes them available in req.cookies, it is used to parse the token stored in cookie for authentication
const app = express();
app.use(express.json()); // Middleware to parse JSON request bodies
app.use(cookieparser());

console.log("Auth routes loaded");
console.log("account routes loaded");

//use routes
app.use("/api/auth", authRoutes);
app.use("/api/account", accountRoutes);

module.exports = app;


