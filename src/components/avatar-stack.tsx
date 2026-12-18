import * as React from "react";

import { cn } from "../lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "./avatar";

const TONES = [
  "from-primary-muted to-primary-muted/60 text-primary-muted-foreground",
  "from-success-muted to-success-muted/60 text-success-muted-foreground",
  "from-warning-muted to-warning-muted/60 text-warning-muted-foreground",
  "from-ai-muted to-ai-muted/60 text-ai",
  "from-danger-muted to-danger-muted/60 text-danger-muted-foreground",
];

export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const letters = words.length > 1 ? words[0][0] + words[words.length - 1][0] : (words[0] ?? "").slice(0, 2);
  return letters.toUpperCase();
}

function toneOf(name: string): string {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return TONES[hash % TONES.length];
}

const SIZES = {
  sm: "h-6 w-6 text-2xs",
  default: "h-7 w-7 text-2xs",
  lg: "h-9 w-9 text-label",
} as const;

export interface AvatarPerson {
  name: string;
  src?: string;
}

export interface AvatarStackProps extends React.HTMLAttributes<HTMLUListElement> {
  people: AvatarPerson[];
  max?: number;
  size?: keyof typeof SIZES;
}

function AvatarStack({ people, max = 3, size = "default", className, ...props }: AvatarStackProps) {
  const shown = people.slice(0, max);
  const rest = people.length - shown.length;
  return (
    <ul className={cn("flex items-center -space-x-1.5", className)} {...props}>
      {shown.map((person, index) => (
        <li key={`${person.name}-${index}`} title={person.name}>
          <Avatar className={cn("ring-2 ring-background", SIZES[size])}>
            {person.src && <AvatarImage src={person.src} alt="" />}
            <AvatarFallback className={cn("bg-gradient-to-br font-semibold", toneOf(person.name))}>
              <span aria-hidden>{initials(person.name)}</span>
            </AvatarFallback>
          </Avatar>
          <span className="sr-only">{person.name}</span>
        </li>
      ))}
      {rest > 0 && (
        <li>
          <span
            className={cn(
              "grid place-items-center rounded-full bg-muted font-semibold tabular-nums text-muted-foreground ring-2 ring-background",
              SIZES[size],
            )}
          >
            <span aria-hidden>+{rest}</span>
            <span className="sr-only">i {rest} więcej</span>
          </span>
        </li>
      )}
    </ul>
  );
}

export { AvatarStack };
