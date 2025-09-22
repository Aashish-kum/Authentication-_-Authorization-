const express = require('express');
require("@dotenvx/dotenvx").config();
const Session = require('express-session');
const MongoDBStore = require('connect-mongodb-session')(Session);
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;
const DB_URI = process.env.DB_PORT; 
// Add your MongoDB connection string here

const authRouter = require("./router/authRouter");
const storeRouter = require("./router/storeRouter");
const rootDir = require('./utils/pathUtil');
const { default: mongoose } = require('mongoose');

app.set('view engine', 'ejs');
app.set('views', 'views');

const store = new MongoDBStore({
  uri: DB_URI,
  collection: 'sessions'
});

app.use(express.urlencoded());
app.use(Session({
  // Secret for signing the session ID cookie
  secret: 'get for code',
  // Forces the session to be saved back to the session store, even if it was never modified during the request
  resave: false,
  // Forces a session that is "uninitialized" to be saved to the store
  saveUninitialized: true,
  // store Sessions
  store: store
}));



app.use((req, res, next) => {
  req.isAuthenticated = req.session.isAuthenticated;
  next();
    
});

app.use(express.static(path.join(rootDir, 'public')));
app.use(storeRouter);
app.use(authRouter);

mongoose.connect(DB_URI).then(() => {
  console.log("Connected to MongoDB using Mongoose");
  app.listen(PORT, () => {
    console.log(`Server running on address http://localhost:${PORT}`);
  });
}).catch((err) => {
  console.log("Error connecting to MongoDB using Mongoose:", err);
});