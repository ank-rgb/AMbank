console.log("Server file running");
console.log("Loading app module");

const app = require("./src/app");


const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
