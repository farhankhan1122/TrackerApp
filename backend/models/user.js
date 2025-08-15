const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    }
})

module.exports = mongoose.model("User", userSchema)
// Compiles the schema into a Model (User).
// That model lets you create, read, update, delete (CRUD) documents in the users collection.
// "User" becomes the model name, but in MongoDB, Mongoose pluralizes it to users (collection name).