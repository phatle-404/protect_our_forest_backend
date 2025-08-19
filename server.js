import createError from 'http-errors';
import express from 'express';
import path from 'path';
import cookieParser from 'cookie-parser';
import logger from 'morgan';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

import usersRouter from './routes/user.route.js';
import managerRouter from './routes/manager.route.js';
import authUserRouter from './routes/auth.user.route.js';
import authManagerRouter from './routes/auth.manager.route.js';
import farmlandRouter from './routes/farmland.route.js';
import notificationRouter from "./routes/notification.route.js";
import forestRouter from "./routes/forest.route.js";
import requestRouter from "./routes/request.route.js";

var app = express();

// kết nối mongoDB
mongoose.connect(process.env.MONGO_URL, 
  { useNewUrlParser: true, useUnifiedTopology: true }) 
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('Error connecting to MongoDB:', err));

//view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'jade');

// middlewares
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.use(cors({
  origin: "http://localhost:3000", 
  credentials: true
}));

// routes
app.use('/users', usersRouter);
app.use('/auth/users', authUserRouter);
app.use('/auth/managers', authManagerRouter);
app.use('/managers', managerRouter);
app.use('/farmlands', farmlandRouter);
app.use("/notifications", notificationRouter);
app.use("/forests", forestRouter);
app.use('/requests', requestRouter);

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});

app.use((req, res, next) => {
  console.log(`📥 ${req.method} ${req.url}`);
  console.log("Headers:", req.headers);
  console.log("Body:", req.body);
  next();
});


// ...existing code...

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

export default app;
