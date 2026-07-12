const mongoose = require("mongoose");

mongoose.connect(
  "mongodb+srv://yacineatharkati_db_user:Vw0vppRzMkAVhyS3@syanadz-cluster0.wn0mveb.mongodb.net/?retryWrites=true&w=majority"
)
.then(() => {
  console.log("Connexion OK");
  process.exit(0);
})
.catch(err => {
  console.error(err);
  process.exit(1);
});