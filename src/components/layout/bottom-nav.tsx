"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  HomeIcon,
  CalendarIcon,
  Dumbbell,
  FolderIcon,
  ActivityIcon
} from "lucide-react";

const navigation = [
  { name: "Accueil", href: "/dashboard", icon: HomeIcon },
  { name: "Exercices", href: "/exercises", icon: Dumbbell },
  { name: "Programmes", href: "/programs", icon: FolderIcon },
  { name: "Calendrier", href: "/calendar", icon: CalendarIcon },
  { name: "Séance", href: "/session", icon: ActivityIcon },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 md:hidden">
      <div className="flex justify-around">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex flex-col items-center py-2 px-3 text-xs flex-1 transition-colors",
                isActive
                  ? "text-primary"
                  : "text-gray-500 hover:text-gray-700"
              )}
            >
              <Icon className={cn("h-6 w-6 mb-1", isActive && "stroke-[2.5]")} />
              <span className={cn("font-medium", isActive && "font-semibold")}>
                {item.name}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
