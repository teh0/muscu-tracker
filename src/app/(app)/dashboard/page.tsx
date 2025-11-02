import { createSupabaseServerClient } from "@/vendor/supabase/server";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Dumbbell, Calendar, TrendingUp, Plus } from "lucide-react";

export default async function DashboardPage() {
  const supabase = createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div>
        <h2 className="text-2xl font-bold mb-2">
          Bienvenue, {user.user_metadata.name || "Athlète"} !
        </h2>
        <p className="text-gray-600">
          Prêt pour votre prochain entraînement ?
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <Link href="/session">
            <CardHeader className="pb-3">
              <Plus className="h-8 w-8 text-primary mb-2" />
              <CardTitle className="text-lg">Nouvelle séance</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">
                Commencer un entraînement
              </p>
            </CardContent>
          </Link>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <Link href="/programs">
            <CardHeader className="pb-3">
              <Dumbbell className="h-8 w-8 text-primary mb-2" />
              <CardTitle className="text-lg">Programmes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">
                Gérer vos programmes
              </p>
            </CardContent>
          </Link>
        </Card>
      </div>

      {/* Stats Overview */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Aperçu</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader>
              <CardDescription>Cette semaine</CardDescription>
              <CardTitle className="text-3xl">0</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">séances réalisées</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardDescription>Ce mois</CardDescription>
              <CardTitle className="text-3xl">0</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">heures d&apos;entraînement</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardDescription>Progression</CardDescription>
              <CardTitle className="text-3xl flex items-center gap-2">
                <TrendingUp className="h-6 w-6 text-green-500" />
                --
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">en attente de données</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Recent Sessions */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Séances récentes</h3>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/calendar">
              <Calendar className="h-4 w-4 mr-2" />
              Voir tout
            </Link>
          </Button>
        </div>

        <Card>
          <CardContent className="pt-6">
            <div className="text-center text-gray-500 py-8">
              <Dumbbell className="h-12 w-12 mx-auto mb-3 text-gray-300" />
              <p className="text-sm">Aucune séance enregistrée</p>
              <p className="text-xs text-gray-400 mt-1">
                Commencez votre premier entraînement !
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Start Exercise Library */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Bibliothèque d&apos;exercices</h3>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/exercises">Voir tous</Link>
          </Button>
        </div>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-600 text-center">
              Découvrez plus de 25 exercices pré-configurés
            </p>
            <Button className="w-full mt-4" asChild>
              <Link href="/exercises">
                <Dumbbell className="h-4 w-4 mr-2" />
                Explorer les exercices
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
