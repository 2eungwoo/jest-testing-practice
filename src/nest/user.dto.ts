export class CreateUserDto {
  readonly name: string;
  readonly email: string;

  constructor(name: string, email: string) {
    this.name = name;
    this.email = email;
  }
}

export class UpdateUserDto {
  readonly name?: string;
  readonly email?: string;

  constructor(name?: string, email?: string) {
    this.name = name;
    this.email = email;
  }
}
