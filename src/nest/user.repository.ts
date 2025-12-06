import { CreateUserDto, UpdateUserDto } from "./user.dto";
import { User } from "./user.entity";

export interface UserRepository {
  create(user: CreateUserDto): Promise<User>;
  findById(id: string): Promise<User | null>;
  update(id: string, user: UpdateUserDto): Promise<User>;
  delete(id: string): Promise<User>;
}
