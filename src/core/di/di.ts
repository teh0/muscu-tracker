import { UserRepository } from '@/features/user/domain/repositories/user-repository';
import { SupabaseUserRepository } from '@/features/user/infra/repositories/supabase-user-repository';
import { MuscleGroupRepository } from '@/features/muscle-group/domain/repositories/muscle-group-repository';
import { SupabaseMuscleGroupRepository } from '@/features/muscle-group/infra/repositories/supabase-muscle-group-repository';
import { EquipmentTypeRepository } from '@/features/equipment-type/domain/repositories/equipment-type-repository';
import { SupabaseEquipmentTypeRepository } from '@/features/equipment-type/infra/repositories/supabase-equipment-type-repository';
import { ExerciseRepository } from '@/features/exercise/domain/repositories/exercise-repository';
import { SupabaseExerciseRepository } from '@/features/exercise/infra/repositories/supabase-exercise-repository';
import { ProgramRepository } from '@/features/program/domain/repositories/program-repository';
import { SupabaseProgramRepository } from '@/features/program/infra/repositories/supabase-program-repository';
import { WorkoutTemplateRepository } from '@/features/workout/domain/repositories/workout-template-repository';
import { SupabaseWorkoutTemplateRepository } from '@/features/workout/infra/repositories/supabase-workout-template-repository';
import { WorkoutExerciseRepository } from '@/features/workout/domain/repositories/workout-exercise-repository';
import { SupabaseWorkoutExerciseRepository } from '@/features/workout/infra/repositories/supabase-workout-exercise-repository';
import { WorkoutSessionRepository } from '@/features/session/domain/repositories/workout-session-repository';
import { SupabaseWorkoutSessionRepository } from '@/features/session/infra/repositories/supabase-workout-session-repository';
import { ExerciseResultRepository } from '@/features/session/domain/repositories/exercise-result-repository';
import { SupabaseExerciseResultRepository } from '@/features/session/infra/repositories/supabase-exercise-result-repository';

/**
 * Dependency Injection Container
 * Point central pour toutes les dépendances de l'application
 */
export class Di {
  // USER
  static userRepository(): UserRepository {
    return new SupabaseUserRepository();
  }

  // MUSCLE GROUP
  static muscleGroupRepository(): MuscleGroupRepository {
    return new SupabaseMuscleGroupRepository();
  }

  // EQUIPMENT TYPE
  static equipmentTypeRepository(): EquipmentTypeRepository {
    return new SupabaseEquipmentTypeRepository();
  }

  // EXERCISE
  static exerciseRepository(): ExerciseRepository {
    return new SupabaseExerciseRepository();
  }

  // PROGRAM
  static programRepository(): ProgramRepository {
    return new SupabaseProgramRepository();
  }

  // WORKOUT
  static workoutTemplateRepository(): WorkoutTemplateRepository {
    return new SupabaseWorkoutTemplateRepository();
  }

  static workoutExerciseRepository(): WorkoutExerciseRepository {
    return new SupabaseWorkoutExerciseRepository();
  }

  // SESSION
  static workoutSessionRepository(): WorkoutSessionRepository {
    return new SupabaseWorkoutSessionRepository();
  }

  static exerciseResultRepository(): ExerciseResultRepository {
    return new SupabaseExerciseResultRepository();
  }
}
