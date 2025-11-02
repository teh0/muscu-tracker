"use server";

import { createSupabaseServerClient } from "@/vendor/supabase/server";
import { Di } from "@/core/di/di";
import { revalidatePath } from "next/cache";
import { CreateProgramDto } from "@/features/program/domain/repositories/program-repository";

interface CreateProgramInput {
  name: string;
  description: string;
}

interface CreateProgramResult {
  success?: boolean;
  programId?: number;
  error?: string;
}

export async function createProgram(
  input: CreateProgramInput
): Promise<CreateProgramResult> {
  try {
    const supabase = createSupabaseServerClient();

    // Get authenticated user
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Non authentifié" };
    }

    // Validate input
    if (!input.name || input.name.trim().length === 0) {
      return { error: "Le nom du programme est requis" };
    }

    if (input.name.trim().length > 100) {
      return { error: "Le nom du programme est trop long (max 100 caractères)" };
    }

    // Create program via repository
    const dto = new CreateProgramDto(
      user.id,
      input.name.trim(),
      input.description.trim() || null
    );
    const program = await Di.programRepository().createOrFail(dto);

    // Revalidate the programs page to show the new program
    revalidatePath("/programs");

    return {
      success: true,
      programId: program.id,
    };
  } catch (error) {
    console.error("Error creating program:", error);
    return {
      error: "Une erreur est survenue lors de la création du programme",
    };
  }
}
