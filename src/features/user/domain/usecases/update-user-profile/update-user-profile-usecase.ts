import { UserRepository, UpdateUserDto } from '../../repositories/user-repository';

export class UpdateUserProfileUsecase {
  constructor(private userRepository: UserRepository) {}

  async handle(params: {
    userId: string;
    name?: string;
    email?: string;
  }): Promise<void> {
    const dto = new UpdateUserDto({
      name: params.name,
      email: params.email,
    });

    await this.userRepository.updateOrFail(params.userId, dto);
  }
}
