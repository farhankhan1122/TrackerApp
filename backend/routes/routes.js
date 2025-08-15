const { Router } = require("express")

const bcrypt = require("bcryptjs")

const jwt = require("jsonwebtoken")

const User = require('../models/user')

const router = Router()

// app.use((req, res, next) => {
//     console.log(req.method, req.url, req.headers);
//     next();
// });



// register route--------------------------------------
router.post('/register', async (req, res) => {
    try {

        // code to insert data inside the db
        let name = req.body.name
        let email = req.body.email
        let password = req.body.password

        const salt = await bcrypt.genSalt(10)

        const hashedPassword = await bcrypt.hash(password, salt)

        const record = await User.findOne({ email: email })

        let user;
        if (record) {
            return res.status(400).send({
                message: "Email is already registered"
            })
        } else {
            user = new User({
                name: name,
                email: email,
                password: hashedPassword
            })
        }


        const result = await user.save()

        // JWT Token
        const { _id } = await result.toJSON()

        const token = jwt.sign({ _id: _id }, "secret")
        // Above line is creating a JWT (JSON Web Token) that can be sent to the client 
        // so they can prove who they are in future requests.

        /**
         *  1️⃣ jwt.sign()
               This method comes from the jsonwebtoken library.
               Purpose: To create a signed token that can’t be changed without the secret key.
         * 
         */

        res.cookie("jwt", token, {
            // httpOnly: true,
            // maxAge: 24 * 60 * 60 * 1000 // 1 day
            httpOnly: true,
            sameSite: 'Lax',  // works for same-LAN dev
            secure: false,    // because it's plain HTTP on local network
        })

        res.send({
            message: "success"
        })
    } catch (err) {
        console.error("Register error:", err);
        res.status(500).json({ message: "Internal server error" });
    }
})

// login route-------------------------------------
router.post('/login', async (req, res) => {
    const user = await User.findOne({ email: req.body.email })
    /**
     * User.findOne() never directly returns a boolean.
     * Here’s the breakdown:
       If a match is found → it resolves to a Mongoose Document object (the user data).
      If no match is found → it resolves to null.
     * 
     */

    if (!user) {
        return res.status(404).send({
            message: "User not Found"
        })
    }

    if (!(await bcrypt.compare(req.body.password, user.password))) {
        res.status(400).send({
            message: "Password is Incorrect"
        })
    }

    const token = jwt.sign({ _id: user._id }, "secret")

    res.cookie("jwt", token, {
        // httpOnly: true,
        // maxAge: 24 * 60 * 60 *1000
        httpOnly: true,
        sameSite: 'Lax',  // works for same-LAN dev
        secure: false,    // because it's plain HTTP on local network
    })

    res.send({
        message: "success"
    })
})

// user route--------------------------------------
router.get('/user', async (req, res) => {
    try {
        const cookie = req.cookies['jwt']
        const claims = jwt.verify(cookie, 'secret')

        if (!claims) {
            return res.status(401).send({
                message: "Unauthenticated"
            })
        }

        const user = await User.findOne({ _id: claims._id })

        const { password, ...data } = await user.toJSON()

        res.send(data)

    } catch (error) {
        return res.status(401).send({
            message: "Authenticated"
        })
    }
})

// logout route-----------------------------------
router.post('/logout', (req, res) => {
    res.cookie('jwt', "", { maxAge: 0 })
    // middle parameter is expiery
    res.send({
        message: "success"
    })
})

module.exports = router