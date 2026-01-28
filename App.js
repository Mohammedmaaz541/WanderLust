const express= require('express');
const app= express();
const mongoose=require('mongoose');
const Listing = require('./models/listing.js');
const path=require('path');
const methodOverride = require("method-override");
const { log } = require('console');
const ejsMate = require('ejs-mate');
const {listingSchema}=require('./schema.js');
const wrapAsync = require('./utils/wrapAsync.js');
const ExpressError = require('./utils/ExpressError.js');

// MongoDB Connection
const MONGO_URL="mongodb://127.0.0.1:27017/wanderlust";

// Connect to MongoDB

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

app.set('view engine','ejs');
app.set('views',path.join(__dirname,'views'));
app.use(express.urlencoded({extended:true}));
app.use(methodOverride("_method"));
app.engine('ejs',ejsMate);
app.use(express.static(path.join(__dirname,'public')));

// URL Normalization Middleware
// Converts multiple consecutive slashes to a single slash (e.g., //listings/new -> /listings/new)
// Prevents routing inconsistencies and improves URL handling

app.use((req, res, next) => {
    if (req.url.includes('//')) {
        req.url = req.url.replace(/\/\/+/, '/');
    }
    next();
});


const ValidatedListing=(req,res,next)=>{
    let {error}= listingSchema.validate(req.body);
    if(error){
        let errMsg=error.details.map((el)=>el.message).join(",");
        throw new ExpressError(400,errMsg);
    }else{
        next();
    }
}

// Home Route
// GET / - Displays welcome message for the root URL

app.get('/',wrapAsync((req,res)=>{
    res.send("Hello World: Major Project");
}))

// GET /listings - Index Route
// Fetches all listings from database and displays them
app.get('/listings',wrapAsync(async(req,res)=>{
   const allListings=await Listing.find({});
res.render('listings/index.ejs',{allListings});      
}));

// GET /listings/new - New Listing Form
// Displays the form for creating a new listing
app.get('/listings/new',wrapAsync((req,res)=>{
    res.render("listings/new.ejs");
}));

// GET /listings/:id - Show Listing Details
// Displays detailed information for a specific listing
app.get('/listings/:id',wrapAsync(async(req,res)=>{
    let {id} =req.params;
    const listing = await Listing.findById(id);
    res.render("listings/show.ejs",{listing});
}));

// POST /listings - Create New Listing
// Validates and saves a new listing to the database, then redirects to index

app.post('/listings',ValidatedListing,wrapAsync(async(req,res,next)=>{
    const newListing = new Listing(req.body.listing);
    await newListing.save();
    res.redirect("/listings");
})
);

// GET /listings/:id/edit - Edit Listing Form
// Displays the form to edit an existing listing with pre-filled data
app.get('/listings/:id/edit',wrapAsync(async(req,res)=>{
let {id} =req.params;
const listing = await Listing.findById(id);
res.render("listings/edit.ejs",{listing});
}));

// PUT /listings/:id - Update Listing
// Updates an existing listing in the database and redirects to index
app.put('/listings/:id',ValidatedListing,wrapAsync(async(req,res)=>{
    let {id} =req.params;
    await Listing.findByIdAndUpdate(id,{ ...req.body.listing});
    res.redirect("/listings");
}));

// DELETE /listings/:id - Delete Listing
// Removes a listing from the database and redirects to index
app.delete('/listings/:id',wrapAsync(async(req,res)=>{
    let {id} =req.params;
    let deleteListing = await Listing.findByIdAndDelete(id);
    console.log(deleteListing);
    res.redirect("/listings");
}));

// app.get('/testListing',async(req,res) =>{
//     let sampleListing =new Listing({
//         title:"MY New Villa",
//         description:"By the beach",
//         price:1200,
//         location:"Calangute, Goa",
//         country:"india"

//     })
//     await sampleListing.save();
//     console.log("sample was save");
//     res.send("Succesful testing");
    
// });

// 404 Error Handler - Catch all routes that don't exist
app.use((req,res,next)=>{
    next(new ExpressError("Page Not Found",404));
});

// Error Handler Middleware
// Catches errors thrown by routes and renders error page with status code and message
app.use((err,req,res,next)=>{
    let statusCode = err.statusCode || 500;
    let message = err.message || "Something went wrong";
    res.status(statusCode).render("error.ejs",{err:{message, statusCode}});
});

app.listen(8080,()=>{
    console.log("Server is running on port 8080");
});