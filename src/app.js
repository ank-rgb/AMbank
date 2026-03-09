// // the work of main app file like app.js is to create an express server and config the middlewares and routes and export the app to server.js to start the server
// const express = require("express");
// const cors = require("cors");
// //import routes
// const authRoutes = require("./routes/auth.route");
// const accountRoutes = require("./routes/account.route");
// const transactionRoutes = require("./routes/transaction.route");
// const cookieparser = require("cookie-parser");// cookie-parser is a middleware that parses cookies and makes them available in req.cookies, it is used to parse the token stored in cookie for authentication
// const app = express();
// app.use(express.json()); // Middleware to parse JSON request bodies
// app.use(cookieparser());
// app.use(cors({
//   origin: "*",  // Vite dev server
//   credentials: false
// }));
// // note that when we get stuck in route not found , then add the console.log with msg before that route
// console.log("Auth routes loaded");
// console.log("account routes loaded");
// console.log("transaction routes loaded");

// //use routes
// app.use("/api/auth", authRoutes);
// app.use("/api/account", accountRoutes);
// app.use("/api/transactions", transactionRoutes);
// module.exports = app;


const express = require("express");
const cors = require("cors");
const cookieparser = require("cookie-parser");
const authRoutes = require("./routes/auth.route");
const accountRoutes = require("./routes/account.route");
const transactionRoutes = require("./routes/transaction.route");

const app = express();

app.use(express.json());
app.use(cookieparser());
app.use(cors({
    origin: "*",
    credentials: false
}));

app.use("/api/auth", authRoutes);
app.use("/api/account", accountRoutes);
app.use("/api/transactions", transactionRoutes);

module.exports = app;