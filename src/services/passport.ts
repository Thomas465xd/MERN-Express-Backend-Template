import passport from "passport"; 
import { Strategy as GoogleStrategy, Profile } from "passport-google-oauth20"
import User, { UserInterface } from "../models/User";

const clientID = process.env.GOOGLE_CLIENT_ID!; 
const clientSecret = process.env.GOOGLE_CLIENT_SECRET!; 
const callbackURL = process.env.GOOGLE_CALLBACK_URL!; 

passport.serializeUser((user: UserInterface, done) => {
    done(null, user.id); 
})

passport.deserializeUser(async (id: string, done) => {
    try {
        const user = await User.findById(id).exec();

        done(null, user); 
    } catch (error) {
        done(error as Error, undefined); 
    }
})

passport.use(
    new GoogleStrategy(
        { 
            clientID, 
            clientSecret, 
            callbackURL
        }, 
        async (accessToken: string, refreshToken: string, profile: Profile, done: any) =>{
            try {
                const googleId  = profile.id;  
                const email = profile.emails?.[0]?.value;

                const userByGoogleId = await User.findOne({ googleId }).exec();
                if (userByGoogleId) {
                    return done(null, userByGoogleId);
                }

                let userByEmail = null;
                if (email) {
                    userByEmail = await User.findOne({ email }).exec();
                }

                // If user email exists, then set googleId property
                if (userByEmail && !userByEmail.googleId) {
                    userByEmail.googleId = googleId;

                    if (!userByEmail.picture && profile.photos?.[0]?.value) {
                        userByEmail.picture = profile.photos[0].value;
                    }

                    userByEmail.confirmed = true;
                    await userByEmail.save();

                    return done(null, userByEmail);
                }

                if (userByEmail) {
                    return done(null, userByEmail);
                }

                const user = User.build({
                    name: profile.displayName, 
                    surname: profile._json.given_name,
                    email: profile.emails?.[0]?.value, 
                    picture: profile.photos?.[0]?.value
                });

                //? For google authenticated users, bypass confirmation flow
                user.confirmed = true; 

                await user.save(); 

                done(null, user); 
            } catch (error) {
                done(error  as Error, undefined);
            }
        }
    )
);  

export default passport; 