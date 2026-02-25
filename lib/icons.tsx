import {
  AlertTriangle,
  CalendarClock,
  FileBarChart2,
  Hammer,
  MessageCircleHeart,
  PhoneCall,
  Route,
  ScrollText,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Truck,
  type LucideProps
} from "lucide-react";
import { ComponentType } from "react";

type IconComponent = ComponentType<LucideProps>;

const ICONS: Record<string, IconComponent> = {
  Hammer,
  ShieldCheck,
  Truck,
  ScrollText,
  ShieldAlert,
  Route,
  FileBarChart2,
  PhoneCall,
  MessageCircleHeart,
  CalendarClock,
  Settings,
  AlertTriangle
};

export function resolveIcon(name: string): IconComponent {
  return ICONS[name] ?? AlertTriangle;
}
