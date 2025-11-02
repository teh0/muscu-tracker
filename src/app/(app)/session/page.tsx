import { Card, CardContent } from "@/components/ui/card";
import { ActivityIcon } from "lucide-react";

export default function SessionPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Séance d&apos;entraînement</h2>
        <p className="text-gray-600">
          Enregistrez vos performances en temps réel
        </p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="text-center text-gray-500 py-12">
            <ActivityIcon className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium mb-2">Saisie de séance en développement</h3>
            <p className="text-sm text-gray-400 max-w-sm mx-auto">
              L&apos;interface de saisie des résultats sera bientôt disponible
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
