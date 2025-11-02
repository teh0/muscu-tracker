import { Card, CardContent } from "@/components/ui/card";
import { Calendar } from "lucide-react";

export default function CalendarPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Calendrier</h2>
        <p className="text-gray-600">
          Planifiez et suivez vos séances d&apos;entraînement
        </p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="text-center text-gray-500 py-12">
            <Calendar className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium mb-2">Calendrier en développement</h3>
            <p className="text-sm text-gray-400 max-w-sm mx-auto">
              Le calendrier sera bientôt disponible pour planifier vos entraînements
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
