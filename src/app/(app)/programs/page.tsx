import { createSupabaseServerClient } from "@/vendor/supabase/server";
import { redirect } from "next/navigation";
import { Di } from "@/core/di/di";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, FolderIcon } from "lucide-react";
import Link from "next/link";

export default async function ProgramsPage() {
  const supabase = createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const programs = await Di.programRepository().findByUserId(user.id);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold mb-2">Mes programmes</h2>
          <p className="text-gray-600">
            Créez et gérez vos programmes d&apos;entraînement
          </p>
        </div>
        <Button size="sm" asChild>
          <Link href="/programs/new">
            <Plus className="h-4 w-4 mr-2" />
            Nouveau
          </Link>
        </Button>
      </div>

      {programs.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center text-gray-500 py-12">
              <FolderIcon className="h-16 w-16 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-medium mb-2">Aucun programme</h3>
              <p className="text-sm text-gray-400 mb-6 max-w-sm mx-auto">
                Créez votre premier programme d&apos;entraînement pour organiser vos
                séances
              </p>
              <Button asChild>
                <Link href="/programs/new">
                  <Plus className="h-4 w-4 mr-2" />
                  Créer mon premier programme
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {programs.map((program) => (
            <Card
              key={program.id}
              className="hover:shadow-md transition-shadow cursor-pointer"
            >
              <Link href={`/programs/${program.id}`}>
                <CardContent className="pt-6">
                  <h3 className="font-semibold text-lg mb-2">{program.name}</h3>
                  {program.description && (
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {program.description}
                    </p>
                  )}
                </CardContent>
              </Link>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
