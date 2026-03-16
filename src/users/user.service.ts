import { User, UserDocument } from "./user.model";
import { UserInput, UserUpdate, UserLogin } from "./user.interface";
import bcrypt from "bcrypt";

class UserService {
  public async getAll(): Promise<UserDocument[]> {
    return await User.find();
  }

  public async findById(id: string): Promise<UserDocument | null> {
    return await User.findById(id);
  }

  public async create(input: UserInput): Promise<UserDocument> {
    const existingUser = await User.findOne({ email: input.email });
    if (existingUser) throw new ReferenceError("User already exists");

    const hashedPassword = await bcrypt.hash(input.password, 10);

    return await User.create({ ...input, password: hashedPassword });
  }

  public async update(
    id: string,
    input: UserUpdate,
  ): Promise<UserDocument | null> {
    return await User.findByIdAndUpdate(id, input, { new: true });
  }

  public async delete(id: string): Promise<UserDocument | null> {
    return await User.findByIdAndDelete(id);
  }

  public async findByEmail(email: string): Promise<UserDocument | null> {
    return await User.findOne({ email });
  }
}

export const userService = new UserService();
