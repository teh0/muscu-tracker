import { UserRepository, CreateUserDto } from '../../repositories/user-repository';
import { User } from '../../entities/user';

export class CreateUserUsecase {
  constructor(private userRepository: UserRepository) {}

  async handle(params: {
    id: string;
    email: string;
    name?: string;
  }): Promise<User> {
    const dto = new CreateUserDto(params.id, params.email, params.name || null);
    return this.userRepository.createOrFail(dto);
  }
}
