import { TokenInterface } from "../models/Token";
import { UserInterface } from "../models/User";

// Override passport's User type with our UserInterface to resolve type conflicts
declare global {
    namespace Express {
        interface User extends UserInterface {}
        interface Request {
            user?: User;
            token?: TokenInterface; 
        }
    }
}

export {};
