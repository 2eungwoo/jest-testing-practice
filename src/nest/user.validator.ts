import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { CreateUserDto, UpdateUserDto } from "./user.dto";
import { UserRepository } from "./user.repository";

export const USER_VALIDATOR = Symbol.for("USER_VALIDATOR");

export interface UserValidator {
  validateCreate(user: CreateUserDto): Promise<void>;
  validateUpdate(id: string, user: UpdateUserDto): Promise<void>;
  ensureExists(id: string): Promise<void>;
}

@Injectable()
export class DefaultUserValidator implements UserValidator {
  constructor(private readonly repo: UserRepository) { }

  async validateCreate(user: CreateUserDto): Promise<void> {
    if (!user.name?.trim()) {
      throw new Error("name is required");
    }
    if (!user.email?.includes("@")) {
      throw new Error("email is invalid");
    }
  }

  async validateUpdate(id: string, user: UpdateUserDto): Promise<void> {
    if (!id) {
      throw new Error("id is required");
    }
    if (user.email !== undefined && !user.email.includes("@")) {
      throw new Error("email is invalid");
    }
  }

  async ensureExists(id: string): Promise<void> {
    const found = await this.repo.findById(id);
    if (!found) {
      throw new NotFoundException(`User ${id} not found`);
    }
  }
}
