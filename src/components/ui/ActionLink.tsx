import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Download,
  ExternalLink,
  FileText,
  Globe,
  GraduationCap,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  type LucideIcon,
} from "lucide-react";
import type { buttonIcons, buttonStyles } from "@/content/site-content";
import { buttonClasses } from "./ButtonLink";

type IconName = (typeof buttonIcons)[number];

// lucide-react dropped brand logos, so these are drawn in the same 24px stroke style.
const brand = (paths: string[]) =>
  function BrandIcon({ size = 18 }: { size?: number }) {
    return (
      <svg
        aria-hidden="true"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {paths.map((d) => (
          <path key={d} d={d} />
        ))}
      </svg>
    );
  };

const icons: Record<Exclude<IconName, "none">, LucideIcon | ReturnType<typeof brand>> = {
  "arrow-right": ArrowRight,
  download: Download,
  "file-text": FileText,
  "book-open": BookOpen,
  calendar: Calendar,
  "graduation-cap": GraduationCap,
  phone: Phone,
  mail: Mail,
  "map-pin": MapPin,
  "message-circle": MessageCircle,
  "external-link": ExternalLink,
  globe: Globe,
  instagram: brand([
    "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5z",
    "M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z",
    "M17.5 6.5h.01",
  ]),
  facebook: brand(["M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"]),
  youtube: brand([
    "M2.5 17a24 24 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.6 49.6 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24 24 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.6 49.6 0 0 1-16.2 0A2 2 0 0 1 2.5 17",
    "m10 15 5-3-5-3z",
  ]),
  whatsapp: brand([
    "M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21",
    "M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1",
  ]),
  "x-twitter": brand(["M4 4l11.7 16H20L8.3 4z", "M4 20l6.8-6.8m2.4-2.4L20 4"]),
};

const looks: Record<(typeof buttonStyles)[number], string> = {
  crimson: buttonClasses("primary"),
  navy: buttonClasses("navy"),
  gold: buttonClasses("onDark"),
  green: buttonClasses("green"),
  outline: buttonClasses("outline"),
  link: "inline-flex min-h-11 items-center gap-1.5 font-semibold underline underline-offset-4 hover:no-underline",
};

export function ActionLinkIcon({ name, size = 18 }: { name: IconName; size?: number }) {
  if (name === "none") return null;
  const Icon = icons[name];
  return <Icon aria-hidden="true" size={size} />;
}

/** A button or link styled in the website editor: icon + colour style. */
export function ActionLink({
  label,
  href,
  icon,
  style,
}: {
  label: string;
  href: string;
  icon: IconName;
  style: (typeof buttonStyles)[number];
}) {
  const Icon = icon === "none" ? null : icons[icon];
  const iconFirst = icon !== "arrow-right" && icon !== "external-link";
  const body = (
    <>
      {Icon && iconFirst && <Icon aria-hidden="true" size={18} />}
      {label}
      {Icon && !iconFirst && <Icon aria-hidden="true" size={18} />}
    </>
  );
  const className = looks[style] ?? looks.crimson;
  return href.startsWith("/") ? (
    <Link href={href} className={className}>
      {body}
    </Link>
  ) : (
    <a
      href={href}
      className={className}
      {...(/^https?:/.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {body}
    </a>
  );
}
