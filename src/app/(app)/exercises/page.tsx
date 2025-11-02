import { Di } from "@/core/di/di";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function ExercisesPage() {
  const exercises = await Di.exerciseRepository().all();
  const muscleGroups = await Di.muscleGroupRepository().all();
  const equipmentTypes = await Di.equipmentTypeRepository().all();

  // Créer des maps pour lookup rapide
  const muscleGroupMap = new Map(muscleGroups.map(mg => [mg.id, mg]));
  const equipmentTypeMap = new Map(equipmentTypes.map(et => [et.id, et]));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Bibliothèque d&apos;exercices</h2>
        <p className="text-gray-600">
          Découvrez tous les exercices disponibles
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total</CardDescription>
            <CardTitle className="text-2xl">{exercises.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-gray-600">exercices</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Groupes</CardDescription>
            <CardTitle className="text-2xl">{muscleGroups.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-gray-600">musculaires</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Types</CardDescription>
            <CardTitle className="text-2xl">{equipmentTypes.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-gray-600">d&apos;équipement</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Variété</CardDescription>
            <CardTitle className="text-2xl">100%</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-gray-600">de couverture</p>
          </CardContent>
        </Card>
      </div>

      {/* Exercise List */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Tous les exercices</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {exercises.map((exercise) => {
            const muscleGroup = muscleGroupMap.get(exercise.muscleGroupId);
            const equipmentType = equipmentTypeMap.get(exercise.equipmentTypeId);

            return (
              <Card key={exercise.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-lg line-clamp-2">
                      {exercise.name}
                    </CardTitle>
                  </div>
                  {exercise.description && (
                    <CardDescription className="line-clamp-2">
                      {exercise.description}
                    </CardDescription>
                  )}
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {muscleGroup && (
                      <Badge variant="secondary">
                        {muscleGroup.name}
                      </Badge>
                    )}
                    {equipmentType && (
                      <Badge variant="outline">
                        {equipmentType.name}
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {exercises.length === 0 && (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center text-gray-500 py-8">
                <p className="text-sm">Aucun exercice disponible</p>
                <p className="text-xs text-gray-400 mt-1">
                  Veuillez exécuter le script SQL pour importer les exercices
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
