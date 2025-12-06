import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { CreateUserDto, UpdateUserDto } from "./user.dto";
import { User } from "./user.entity";
import { UserRepository } from "./user.repository";
import { UserValidator } from "./user.validator";

@Injectable()
export class UserService {
  constructor(
    private readonly repo: UserRepository,
    private readonly validator: UserValidator
  ) { }

  async createUser(dto: CreateUserDto): Promise<User> {
    await this.validator.validateCreate(dto);
    const created = await this.repo.create(dto);

    return {
      id: created.id,
      name: created.name,
      email: created.email
    }
  }

  async findOne(id: string): Promise<User> {
    const user = await this.repo.findById(id);
    if (!user) {
      throw new NotFoundException(`User ${id} not found`);
    }
    return {
      id: user.id,
      name: user.name,
      email: user.email,
    }
  }

  async update(id: string, dto: UpdateUserDto): Promise<User> {
    await this.validator.validateUpdate(id, dto);
    await this.validator.ensureExists(id);
    const updated = await this.repo.update(id, dto);

    return {
      id: updated.id,
      name: updated.name,
      email: updated.email
    }

  }

  async remove(id: string): Promise<string> {
    await this.validator.ensureExists(id);
    const deleted = await this.repo.delete(id);

    return deleted.id;
  }
}
