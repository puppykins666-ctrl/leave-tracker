import {
  Palmtree, Sun, ShieldExclamationPoint, Siren, ShieldPlus, CalendarCheck, Plane, HeartPulse, Baby,
  GraduationCap, Briefcase, ClipboardMinus, Stethoscope, Thermometer, Coffee, Gift, Flower2, Star, Bed, Cake,
} from "lucide-react";

export const ICON_CHOICES = {
  palmtree: Palmtree, sun: Sun, shieldexclamationpoint: ShieldExclamationPoint, siren: Siren, shieldplus: ShieldPlus,
  calendarcheck: CalendarCheck, plane: Plane, heartpulse: HeartPulse, baby: Baby,
  graduationcap: GraduationCap, briefcase: Briefcase, clipboardminus: ClipboardMinus, stethoscope: Stethoscope,
  thermometer: Thermometer, coffee: Coffee, gift: Gift, flower: Flower2, star: Star,
  bed: Bed, cake: Cake,
};

const DEFAULT_ICON = { vacation: "palmtree", sick: "shieldplus", casual: "sun", emergency: "shieldexclamationpoint" };

export const iconName = (type, icons) => icons?.[type] || DEFAULT_ICON[type] || "calendarcheck";

export function TypeIcon({ type, icons, size = 16 }) {
  const C = ICON_CHOICES[iconName(type, icons)] || CalendarCheck;
  return <C className="ticon" size={size} strokeWidth={1.8} />;
}