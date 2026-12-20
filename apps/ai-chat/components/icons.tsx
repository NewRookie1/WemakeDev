import type { CSSProperties } from "react";
import {
  AlarmClock,
  Ambulance,
  BatteryLow,
  Bed,
  Bell,
  Brain,
  Building2,
  CalendarDays,
  Check,
  ChevronDown,
  CircleAlert,
  CircleCheck,
  ClipboardList,
  Clock,
  Crown,
  Dices,
  Download,
  Droplets,
  Eye,
  EyeOff,
  FileText,
  HeartPulse,
  History,
  Hospital,
  House,
  KeyRound,
  Laptop,
  LayoutDashboard,
  Lightbulb,
  LocateFixed,
  LockKeyhole,
  LockKeyholeOpen,
  Mailbox,
  Map,
  MapPin,
  MapPinned,
  Menu,
  MessageCircle,
  Microscope,
  Moon,
  Navigation,
  NotebookPen,
  NotepadText,
  PartyPopper,
  Pencil,
  Phone,
  Pill,
  Plus,
  Printer,
  RefreshCw,
  Rocket,
  Route,
  Ruler,
  Save,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Siren,
  Stethoscope,
  Sun,
  Sunrise,
  TestTube,
  Thermometer,
  Timer,
  Upload,
  UserRound,
  UserRoundCog,
  Users,
  X,
  Zap,
} from "lucide-react";

/* Custom stroke icons (Lucide style: 24x24, stroke=currentColor,
 * strokeWidth 2, round caps/joins) for organs neither Lucide
 * (v1.47) nor Phosphor provide. Same props contract as Lucide. */

interface CustomIconProps {
  size?: number | string;
  strokeWidth?: number | string;
  className?: string;
  style?: CSSProperties;
  "aria-hidden"?: boolean | "true" | "false";
}

function baseProps(
  { size = 24, strokeWidth = 2, className, style, "aria-hidden": ariaHidden = true }: CustomIconProps,
  extra?: Record<string, unknown>,
) {
  return {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    style,
    "aria-hidden": ariaHidden,
    ...extra,
  };
}

export function LungsIcon(props: CustomIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M12 2.5v6" />
      <path d="M12 8.5 9.7 10.4" />
      <path d="M12 8.5l2.3 1.9" />
      <path d="M9.5 10.6C7.3 11.3 6 13.7 6 16.6c0 2.3 1.1 3.9 2.4 3.9 1.5 0 2-1.4 2-3.6v-5.3c0-.6-.4-1-.9-1Z" />
      <path d="M14.5 10.6c2.2.7 3.5 3.1 3.5 6 0 2.3-1.1 3.9-2.4 3.9-1.5 0-2-1.4-2-3.6v-5.3c0-.6.4-1 .9-1Z" />
    </svg>
  );
}

export function StomachIcon(props: CustomIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M12.5 2.5v3.2c0 1.6-.5 2.6-.5 4.2 0 4.6 2.6 8.1 6.1 8.1 2.3 0 3.4-1.5 3.4-3" />
      <path d="M12.5 5.8C9 5.8 6.5 8.1 6.5 11.2c0 3.7 3 6.7 7 7" />
    </svg>
  );
}

/* Pointing-hand icon (replaces the former Phosphor HandPointing dependency).
 * Lucide stroke style: 24 viewBox, stroke=currentColor, round caps/joins.
 * Same props contract as Lucide (size, strokeWidth, className, style). */

export function HandIcon(props: CustomIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M8 12V5.5a1.5 1.5 0 0 1 3 0V11" />
      <path d="M11 11V4.5a1.5 1.5 0 0 1 3 0V11" />
      <path d="M14 11V6.5a1.5 1.5 0 0 1 3 0v6.8c0 3.3-2.3 5.7-5.5 5.7-1.7 0-3.2-1.1-4-2.4l-3.1-4.6a1.4 1.4 0 0 1 2.2-1.7L8 12" />
    </svg>
  );
}

/* Central Swasthara icon mapping: Lucide first, custom HandIcon for
 * the specialized pointing-hand, custom SVGs for lungs/stomach. */

export const SwastharaIcons = {
  chat: MessageCircle,
  map: Map,
  location: MapPin,
  place: MapPinned,
  home: House,
  login: LockKeyhole,
  appointments: CalendarDays,
  hospital: Hospital,
  clinic: Building2,
  doctor: Stethoscope,
  pharmacy: Pill,
  lab: Microscope,
  ambulance: Ambulance,
  admin: KeyRound,
  dashboard: LayoutDashboard,
  terminal: Laptop,
  search: Search,
  settings: Settings,
  emergency: Siren,
  warning: CircleAlert,
  success: CircleCheck,
  retry: RefreshCw,
  call: Phone,
  send: Send,
  save: Save,
  print: Printer,
  modify: Pencil,
  random: Dices,
  show: Eye,
  hide: EyeOff,
  clipboard: ClipboardList,
  notes: NotebookPen,
  registration: NotepadText,
  facility: Building2,
  passwordReset: ShieldCheck,
  user: UserRound,
  users: Users,
  staff: UserRoundCog,
  bed: Bed,
  mailbox: Mailbox,
  bell: Bell,
  test: TestTube,
  autoAssign: Zap,
  party: PartyPopper,
  rocket: Rocket,
  pick: HandIcon,
  history: History,
  morning: Sunrise,
  afternoon: Sun,
  night: Moon,
  blood: Droplets,
  shifts: AlarmClock,
  tips: Lightbulb,
  locked: LockKeyhole,
  unlocked: LockKeyholeOpen,
  route: Route,
  distance: Ruler,
  eta: Timer,
  locate: LocateFixed,
  heart: HeartPulse,
  brain: Brain,
  fever: Thermometer,
  weakness: BatteryLow,
  lungs: LungsIcon,
  stomach: StomachIcon,
  file: FileText,
  upload: Upload,
  download: Download,
  check: Check,
  x: X,
  plus: Plus,
  menu: Menu,
  chevronDown: ChevronDown,
  clock: Clock,
  navigation: Navigation,
  crown: Crown,
};

export type SwastharaIconName = keyof typeof SwastharaIcons;
