exports.getindex = (req, res, next) => {
    console.log("Session Data:", req.session);
    res.render("store/index", {isAuthenticated: req.isAuthenticated});
}