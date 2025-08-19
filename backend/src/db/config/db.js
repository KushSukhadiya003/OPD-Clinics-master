const mongoose = require("mongoose");
require('dotenv').config();
// mongoose.connect(process.env.MONGODB_URI)
const mongourl = process.env.MONGODB_URI

console.log("mongourl", mongourl);


mongoose.connect(mongourl, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
    .then(() => {
        console.log("Database Connected..")
    })
    .catch((error) => {
        console.log("Database Not Connected", error)
    })
