// youtube
// const mongoose = require("mongoose");

// function connecttoDB() {
//   mongoose.connect(process.env.MONGO_URI)
//   .then(() => {
//     console.log("server is connected to Connected to MongoDB");
//   })
//   .catch((err) => {
//     console.error("Error connecting to MongoDB:", err);
//     process.exit(1); // Exit the process with an error code
//   });
// }
// module.exports= connecttoDB;

//my code
// const mongoose = require("mongoose");

// const connecttoDB = async () => {
//   try {
//     await mongoose.connect(process.env.MONGO_URI);
//     console.log("✅ Connected to MongoDB");
//   } catch (err) {
//     console.error("❌ DB connection error:", err.message);
//     process.exit(1);
//   }
//   console.log("Connected to:", mongoose.connection.name);
// };

// module.exports = connecttoDB;


const mongoose = require("mongoose");

const connectToDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");
    console.log("Connected to:", mongoose.connection.name);
  } catch (error) {
    console.error("DB connection error:", error.message);
    process.exit(1);
  }
};

module.exports = connectToDB;