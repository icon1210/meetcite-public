import { Cloud, Cpu } from "lucide-react";

import { cn } from "@/lib/utils";

export type Provider = "local" | "cloud";

const OPTIONS: { value: Provider; title: string; text: string; Icon: typeof Cpu }[] = [
  {
    value: "local",
    title: "On this computer (GPU)",
    text: "Whisper, pyannote and Llama 3.1 run here. The recording never leaves this machine, but it is slower.",
    Icon: Cpu,
  },
  {
    value: "cloud",
    title: "In the cloud (AssemblyAI + Claude)",
    text: "Much faster. The recording is sent to AssemblyAI and the transcript to Anthropic's Claude.",
    Icon: Cloud,
  },
];

/** Lets the user pick where a meeting is processed. Shown only when the server offers both options. */
export function ProviderChoice({
  providers,
  value,
  onChange,
  disabled,
  name = "provider",
}: {
  providers: string[];
  value: Provider;
  onChange: (p: Provider) => void;
  disabled?: boolean;
  name?: string;
}) {
  if (providers.length < 2) return null;
  return (
    <fieldset className="space-y-1.5" disabled={disabled}>
      <legend className="mb-1.5 text-sm font-medium">Process this meeting</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {OPTIONS.map(({ value: v, title, text, Icon }) => (
          <label
            key={v}
            className={cn(
              "flex cursor-pointer gap-3 rounded-lg border bg-card p-3 transition-colors",
              value === v ? "border-primary ring-1 ring-primary" : "border-input hover:bg-accent/40",
              disabled && "cursor-not-allowed opacity-60",
            )}
          >
            <input
              type="radio"
              name={name}
              value={v}
              checked={value === v}
              onChange={() => onChange(v)}
              className="mt-1 accent-[hsl(var(--primary))]"
            />
            <span className="space-y-0.5">
              <span className="flex items-center gap-1.5 text-sm font-medium">
                <Icon className="size-4 text-primary" aria-hidden /> {title}
              </span>
              <span className="block text-xs text-muted-foreground">{text}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
