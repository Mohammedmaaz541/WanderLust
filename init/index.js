const mongoose = require('mongoose');
const initData= require('./data.js')
const Listing = require('../models/listing.js');

const MONGO_URL="mongodb://127.0.0.1:27017/wanderlust";

main()
.then(()=>{
    console.log("Connected to MongoDB");
})
.catch((err)=>{
    console.log("Error connecting to MongoDB", err);
})
async function main(){
    await mongoose.connect(MONGO_URL);
}

// Initialize Database with Sample Data
// Clears existing listings and populates database with sample data
// WARNING: This deletes all existing listings - use only for development/testing
// Call initDB() to run initialization

const initDB = async () => {
    await Listing.deleteMany({});
    await Listing.insertMany(initData.data);
    console.log("Database Initialized with sample data");

};
initDB();
