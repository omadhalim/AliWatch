import cors from "cors";
import express from "express";
import path from "path";
import router from "./router";
import routerAdmin from "./router-admin";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { MORGAN_FORMAT } from "./libs/types/config";

import session from "express-session";
import ConnectMongoDB from "connect-mongodb-session";
import { T } from "./libs/types/common";

const MongoDBStore = ConnectMongoDB(session);
const store = new MongoDBStore({
  uri: String(process.env.MONGO_URL),
  collection: "sessions",
});

/** 1-entrance **/
const app = express();
console.log("__dirname:", __dirname);
app.use(
  cors({
    origin: true,
    credentials: true
  })
);
app.use(express.static(path.join(__dirname,"public")));
// Watch and member photos: new uploads get new file names, so the browser may keep them for a week
app.use("/uploads", express.static(path.join(process.cwd(), "uploads"), { maxAge: "7d" }));
app.use(express.urlencoded({extended: true}));
app.use(express.json());
app.use(cookieParser());
app.use(morgan(MORGAN_FORMAT));

/** 2-SESSIONS (admin panel only) */
// The shop signs members in with the JWT accessToken cookie, so only /admin needs a session.
// Mounted globally, every shop request created and saved a session in MongoDB Atlas.
 app.use(
   "/admin",
   session({
    secret: String(process.env.SESSION_SECRET),
    cookie: {
       maxAge: 1000 * 3600 * 6, // 6h
    },
    store: store,
    resave: true,
    saveUninitialized: true
   })
 ); 

 app.use("/admin", function(req, res, next) {
  const sessionInstance = req.session as T;
  res.locals.member = sessionInstance.member;
  next();
 });




/** 3-VIEWS */
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

/** 4-ROUTERS */
app.use("/admin", routerAdmin); // SSR
app.use("/", router);           // SPA


export default app; 