import User, { IUser } from '../models/User';


// Earlier versions saved addresses without normalizing case. Prefer an exact match
// if historical accounts differ only by case, and never merge those accounts.
export async function resolveEmail(input: string): Promise<string> {
    const matches = await User.find({ email: input })
        .collation({ locale: 'en', strength: 2 })
        .select('email').limit(2).lean();
    if (matches.length === 1) return matches[0].email;
    return matches.find(user => user.email === input)?.email ?? input.toLowerCase();
}

export const findUserByEmail = async (email: string): Promise<IUser | null> => {
    return User.findOne({ email: await resolveEmail(email) });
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
