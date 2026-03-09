// youtube
// require("dotenv").config();
// const connecttoDB = require("./src/config/db");
// const app = require("./src/app");

// connecttoDB();

// const PORT = 3000;

// app.listen(PORT, () => {
//   console.log(`Server running on port ${PORT}`);
// });


//my code
require("dotenv").config();

const connecttoDB = require("./src/config/db");
const app = require("./src/app");



const startServer = async () => {
  try {
   // console.log("ENV VALUE:", process.env.MONGO_URI); // debug

    await connecttoDB();

    app.listen(3000, () => {
      console.log("🚀 Server running on port 3000");
    });

  } catch (error) {
    console.error("Startup error:", error.message);
  }
};

startServer();


