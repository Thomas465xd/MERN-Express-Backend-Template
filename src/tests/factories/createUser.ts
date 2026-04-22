import User, { Roles, UserInterface } from "../../models/User";

export const createUser = async (confirmed: boolean, admin?: boolean, email?: string, name?: string): Promise<UserInterface> => {
    const username = name ? name : "Thomas"
    const surname = "Schrödinger"
    const uniqueEmail = email ? email : "test@test.com"
    const password = "password"

    const user = User.build({
        name: username, 
        surname, 
        email: uniqueEmail, 
        password, 
    })

    if(confirmed) {
        user.confirmed = true; 
    }

    if(admin) {
        user.role = Roles.Admin; 
    }

    await user.save(); 

    return user; 
};