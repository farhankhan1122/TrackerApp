require("dotenv").config(); // Load .env variables
const express = require('express')

const mongoose = require('mongoose')

const cors = require('cors')

const cookieParser = require('cookie-parser')

// pass it as a middleware (router)
const routes = require('./routes/routes')

const app = express()









// parse all the middleware to the app
// cors need an object
app.use(cors({
    credentials: true,
    // origin: ['*'] // pass all origin
    origin: ['http://localhost:4200','http://10.39.25.140:4200']
    // origin: true
    // origin: "*"
}))

app.use(cookieParser())

// middleware
app.use(express.json())
// this makes it easy in order to get json data that you pass from frontend

app.use("/api",routes)
// "/api". each and every route has this endpoint

// we need to start the application at particular port number for this we use mongoose library

// Connect to MongoDB Atlas
// mongoose.connect('mongodb://localhost:27017/jwtroject')
mongoose.connect(process.env.MONGO_URI)
.then(() => {
    console.log("connected to database");
    app.listen(process.env.PORT, () => {
        console.log("App is Listening on port 4000");
        
    })
    
})
.catch(err => console.error('MongoDB connection error:', err));
// localhost:27017  default port number of mongodb
// full-stack-app. database name


// , () => {
//     console.log("connected to database")
//     app.listen(5000, () => {
//         console.log("App is Listening on port 5000");
        
//     })
// }