import User, { IUser } from '../models/User';


export const findUserByEmail = async (email: string): Promise<IUser | null> => {
    return User.findOne({ email });
};

export const createUser = async (data: any): Promise<IUser> => {
    return User.create({
        name: data.name,
        email: data.email,
        password: data.password, // Mongoose hashes automatically via pre-save hook
        age: data.age,
        height: data.height,
        weight: data.weight,
        fitness_goal: data.goal,
    });
};
