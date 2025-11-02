"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { createProgram } from "./actions";

export default function NewProgramPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const result = await createProgram({ name, description });

      if (result.error) {
        setError(result.error);
        return;
      }

      if (result.programId) {
        router.push(`/programs/${result.programId}`);
      } else {
        router.push("/programs");
      }
    } catch (err) {
      setError("Une erreur est survenue lors de la création du programme");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/programs"
          className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Retour aux programmes
        </Link>
        <h2 className="text-2xl font-bold">Nouveau programme</h2>
        <p className="text-gray-600 mt-1">
          Créez un programme d&apos;entraînement personnalisé
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Informations du programme</CardTitle>
          <CardDescription>
            Donnez un nom et une description à votre programme
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-3 text-sm text-red-500 bg-red-50 border border-red-200 rounded-md">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="name">
                Nom du programme <span className="text-red-500">*</span>
              </Label>
              <Input
                id="name"
                type="text"
                placeholder="Ex: Programme Full Body Débutant"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={loading}
              />
              <p className="text-xs text-gray-500">
                Choisissez un nom clair et descriptif
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description (optionnel)</Label>
              <Textarea
                id="description"
                placeholder="Décrivez l'objectif de ce programme, à qui il s'adresse, etc."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={loading}
                rows={4}
              />
              <p className="text-xs text-gray-500">
                Ajoutez des détails pour vous aider à retrouver ce programme
              </p>
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => router.push("/programs")}
                disabled={loading}
              >
                Annuler
              </Button>
              <Button type="submit" className="flex-1" disabled={loading}>
                {loading ? "Création..." : "Créer le programme"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
