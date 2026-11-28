import * as bcrypt from 'bcryptjs';

export class Usuario {
  constructor(
    public readonly email: string,
    public readonly password: string,
  ) {}

  getEncryptedPassword(): string {
    return bcrypt.hashSync(this.password, 10);
  }

  comparePassword(plainPassword: string): boolean {
    return bcrypt.compareSync(plainPassword, this.password);
  }
}