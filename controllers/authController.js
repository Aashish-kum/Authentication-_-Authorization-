const {check, validationResult} = require("express-validator");
const User = require("../model/user");
const bcrypt = require("bcryptjs");


exports.getLogin = (req, res, next) => {
    res.render("auth/login", 
        {
        isAuthenticated: false, 
        errors: [], 
        oldInput: {email: ""}
    });
}

exports.postLogin = async (req, res, next) => {
    console.log(req.body);
    const {email, password} = req.body;
    // Find user by email
    const user = await User.findOne({email: email});
    if(!user) {
        return res.status(422).render("auth/login", {
            isAuthenticated: false,
            errors: ["User does not exist"],
            oldInput: {email}
        });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if(!isMatch) {
        return res.status(422).render("auth/login", {
            isAuthenticated: false,
            errors: ["Invalid password"],
            oldInput: {email}
        });
    }
    req.session.isAuthenticated = true;
    req.session.user = user;
    await req.session.save();
    console.log("User logged in successfully");
    res.redirect("/");
}

exports.getLogout = (req, res, next) => {
    res.render("auth/logout");
}

exports.postLogout = (req, res, next) => {
    req.session.destroy(() => {
        res.redirect("/login");
    });
}

exports.getSignup = (req, res, next) => {
    res.render("auth/signup", {
        isAuthenticated: false,
        errors: [],
        oldInput: {
            name: "",
            email: "",
            password: "",
        }
    });
}

exports.postSignup = [
    // name, email, password, confirmPassword validation logic here
    //name should be at least 3 characters long
    check("name")
    .notEmpty()
    .withMessage("Name is required")
    .trim()
    .isLength({min: 3})
    .withMessage("Name should be at least 3 characters long")
    .matches(/^[A-Za-z\s]+$/)
    .withMessage("Name should contain only alphabets and spaces"),

    //email should be valid
    check("email")
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please enter a valid email address")
    .normalizeEmail(),

    //password should be at least 6 characters long and contain at least one number and one special character
    check("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({min: 6})
    .withMessage("Password should be at least 6 characters long")
    .matches(/[a-z]/)
    .withMessage("Password should contain at least one lowercase letter")
    .matches(/[A-Z]/)
    .withMessage("Password should contain at least one uppercase letter")
    .matches(/[0-9]/)
    .withMessage("Password should contain at least one number")
    .matches(/[!@#$%^&*]/)
    .withMessage("Password should contain at least one special character")
    .trim(),

    //confirmPassword should match password
    check("confirmPassword")
    .notEmpty()
    .withMessage("Confirm Password is required")
    .trim()
    .custom((value, {req}) => {
        if(value !== req.body.password) {
            throw new Error("Passwords do not match");
        }
        return true;
    }),


    
    (req, res, next) => {
    const {name, email, password, confirmPassword} = req.body;
    const errors = validationResult(req);
    if(!errors.isEmpty()) {
        return res.status(422).render("auth/signup", {
            isAuthenticated: false,
            errors: errors.array().map(error => error.msg),
            oldInput: {
                name, 
                email, 
                password, 
                confirmPassword
            }
        });
    }
    // bcrypt password before saving to database

        bcrypt.hash(password, 12).then(hashedPassword => {
            const user = new User({
                name,
                email,
                password: hashedPassword
            });
            return user.save();
        }).then(() => {
            console.log("User registered successfully");
            res.redirect("/login");
        }).catch(err => {
            console.log(err);
            return res.status(500).render("auth/signup", {
                isAuthenticated: false,
                errors: [err.message],
                oldInput: {
                    name, 
                    email, 
                    password,
                    confirmPassword
                }
            });
        });


        // Original code without bcrypt password hashing

    // const user = new User({name, email, password});
    // user.save()
    // .then(() => {
    //     console.log("User registered successfully");
    //     res.redirect("/login");
    // })
    // .catch(err => {
    //     console.log(err);
    //     return res.status(500).render("auth/signup", {
    //         isAuthenticated: false,
    //         errors: [err.message],
    //         oldInput: {
    //             name, 
    //             email, 
    //             password, 
    //             confirmPassword
    //         }
    //     });
    // });
}
]