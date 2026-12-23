import {
  Activity, Apple, Award, BarChart3, BatteryCharging, Bot, Brain, Briefcase,
  Building, Building2, ClipboardList, Cloud, Code2, Cog, Compass, Cpu, Dna,
  FileCheck2, Film, FlaskConical, Gamepad2, Gavel, Globe, GraduationCap,
  HeartPulse, Landmark, Layers, Leaf, LineChart, Megaphone, Microchip,
  Newspaper, Palette, PenTool, Pill, Plane, Radio, Receipt, Rocket, Scale,
  Search, ShieldCheck, ShieldPlus, Sigma, Sprout, Stethoscope, Sun, TrendingUp,
  Truck, UserCheck, Users, Wallet, type LucideIcon,
} from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = {
  Activity, Apple, Award, BarChart3, BatteryCharging, Bot, Brain, Briefcase,
  Building, Building2, ClipboardList, Cloud, Code2, Cog, Compass, Cpu, Dna,
  FileCheck2, Film, FlaskConical, Gamepad2, Gavel, Globe, GraduationCap,
  HeartPulse, Landmark, Layers, Leaf, LineChart, Megaphone, Microchip,
  Newspaper, Palette, PenTool, Pill, Plane, Radio, Receipt, Rocket, Scale,
  Search, ShieldCheck, ShieldPlus, Sigma, Sprout, Stethoscope, Sun, TrendingUp,
  Truck, UserCheck, Users, Wallet,
  Figma: Palette,
};

export function CareerIcon({ name, className = "h-5 w-5" }: { name: string; className?: string }) {
  const Icon = ICON_MAP[name] || Compass;
  return <Icon className={className} strokeWidth={1.85} aria-hidden="true" />;
}
