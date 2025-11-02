import { UserRepository } from '../../repositories/user-repository';
import { User } from '../../entities/user';

export class GetCurrentUserUsecase {
  constructor(private userRepository: UserRepository) {}

  async handle(userId: string): Promise<User> {
    return this.userRepository.findByIdOrFail(userId);
  }
}
