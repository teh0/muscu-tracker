import { createSupabaseServerClient } from "@/vendor/supabase/server";
import { redirect, notFound } from "next/navigation";
import { Di } from "@/core/di/di";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Plus, Dumbbell, Edit, Trash2 } from "lucide-react";
import Link from "next/link";

interface ProgramDetailPageProps {
  params: {
    id: string;
  };
}

export default async function ProgramDetailPage({ params }: ProgramDetailPageProps) {
  const supabase = createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const programId = parseInt(params.id, 10);

  if (isNaN(programId)) {
    notFound();
  }

  // Fetch program
  let program;
  try {
    program = await Di.programRepository().findByIdOrFail(programId);
  } catch (error) {
    notFound();
  }

  // Check ownership
  if (program.userId !== user.id) {
    notFound();
  }

  // TODO: Fetch workout templates for this program
  const workoutTemplates: any[] = [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link
          href="/programs"
          className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Retour aux programmes
        </Link>
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-2xl font-bold mb-2">{program.name}</h2>
            {program.description && (
              <p className="text-gray-600">{program.description}</p>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Edit className="h-4 w-4 mr-2" />
              Modifier
            </Button>
            <Button variant="outline" size="sm">
              <Trash2 className="h-4 w-4 mr-2" />
              Supprimer
            </Button>
          </div>
        </div>
      </div>

      {/* Workout Templates Section */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Séances d&apos;entraînement</h3>
          <Button size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Ajouter une séance
          </Button>
        </div>

        {workoutTemplates.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center text-gray-500 py-12">
                <Dumbbell className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-medium mb-2">
                  Aucune séance d&apos;entraînement
                </h3>
                <p className="text-sm text-gray-400 mb-6 max-w-sm mx-auto">
                  Ajoutez des séances à votre programme pour organiser vos
                  entraînements
                </p>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter ma première séance
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {workoutTemplates.map((template) => (
              <Card key={template.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle>{template.name}</CardTitle>
                  <CardDescription>
                    {template.dayOfWeek} • {template.exerciseCount || 0} exercices
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Program Stats (placeholder) */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Statistiques</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader>
              <CardDescription>Séances dans ce programme</CardDescription>
              <CardTitle className="text-3xl">{workoutTemplates.length}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>Fois complété</CardDescription>
              <CardTitle className="text-3xl">0</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>Dernière utilisation</CardDescription>
              <CardTitle className="text-lg">Jamais</CardTitle>
            </CardHeader>
          </Card>
        </div>
      </div>
    </div>
  );
}
