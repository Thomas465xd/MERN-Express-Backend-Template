import "./types/express";
import "./services/passport";
import "./services/cache"; 
import express from "express"; 
import bodyParser from "body-parser";
import morgan from "morgan";
import cors from "cors"; 
import dotenv from "dotenv";
import { connectDB } from "./config/db";
import cookieSession from "cookie-session";
import { NotFoundError } from "./errors/not-found";
import { errorHandler } from "./middleware/error";
import authRouter from "./routes/authRouter"; 
import { corsConfig } from "./config/cors";
import { connectRedis } from "./config/redis";
import { testS3Connection } from "./config/aws";
import passport from "./services/passport";

dotenv.config();

if (!process.env.NODE_ENV) {
    process.env.NODE_ENV = "development";
}

// In production requrie env variables to be set 
if (process.env.NODE_ENV === "production") {
    if(!process.env.DATABASE_URL) {
        throw new Error("DATABASE_URL is not defined");
    }

    if(!process.env.GOOGLE_CLIENT_SECRET) {
        throw new Error("GOOGLE_CLIENT_SECRET is not defined");
    }

    if(!process.env.GOOGLE_CLIENT_ID) {
        throw new Error("GOOGLE_CLIENT_ID is not defined");
    }

    if(!process.env.AWS_ACCESS_SECRET) {
        throw new Error("AWS_ACCESS_SECRET is not defined");
    }

    if(!process.env.AWS_ACCESS_ID) {
        throw new Error("AWS_ACCESS_ID is not defined");
    }

    if(!process.env.REDIS_PASSWORD) {
        throw new Error("REDIS_PASSWORD is not defined");
    }

    if(!process.env.REDIS_HOST) {
        throw new Error("REDIS_HOST is not defined");
    }
}

(async() => {
    await connectDB()
    await connectRedis()
    await testS3Connection()
})

const app = express(); 

//? Traffic is being proxied by ingress-nginx to our app | Disabled proxied request blocking
app.set("trust proxy", true);

//? Middleware to parse JSON bodies
app.use(bodyParser.json());

//? Cookies config middleware
app.use(cookieSession({ 
    name: "session", 
    signed: false, 
    httpOnly: true,

    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    secure: process.env.NODE_ENV === "production",

    domain: process.env.NODE_ENV === "production" // Allow cookie to be shared across subdomains
        ? ".mywebsite.com" // sameSite none only allows for api to be on subdomain of the main domain
        : undefined,
}))

//? Setup Passport.js for Google OAuth Strategy
app.use(passport.initialize());
app.use(passport.session());

//? Logs
app.use(morgan("dev"));

//? CORS Setup
app.use(cors(corsConfig));

//? Routes
app.use("/api/auth", authRouter)

//? Trigger not-found error | before Error Handler & after router declarations
app.all("/{*splat}/" , async (req, res, next) => {
    throw new NotFoundError("Resource not Found")
});

//? Error Handler | has to be after all the route handlers
app.use(errorHandler);

export default app;