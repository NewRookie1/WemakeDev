"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon, Monitor, TreePine, Leaf, Mountain } from "lucide-react";
import { Card } from "@/components/common";
import { Skeleton } from "@/components/ui/skeleton";

const OPTIONS = [
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "forest", label: "Forest", Icon: TreePine },
  { value: "sage", label: "Sage", Icon: Leaf },
  { value: "clay", label: "Clay", Icon: Mountain },
  { value: "system", label: "System", Icon: Monitor },
] as const;

export function AppearanceCard() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <Card title="Appearance" sub="Dark, forest, sage, clay, or follow your device. Saved automatically on this browser.">
      {!mounted ? (
        <div className="mc-actions" aria-hidden="true">
          <Skeleton style={{ height: 44, width: 120, borderRadius: 9 }} />
          <Skeleton style={{ height: 44, width: 120, borderRadius: 9 }} />
          <Skeleton style={{ height: 44, width: 120, borderRadius: 9 }} />
          <Skeleton style={{ height: 44, width: 120, borderRadius: 9 }} />
          <Skeleton style={{ height: 44, width: 120, borderRadius: 9 }} />
        </div>
      ) : (
        <div className="mc-actions" role="group" aria-label="Color theme">
          {OPTIONS.map(({ value, label, Icon }) => (
            <button
              key={value}
              type="button"
              onClick={() => setTheme(value)}
              aria-pressed={theme === value}
              className={`mc-btn ${theme === value ? "mc-btn-primary" : "mc-btn-outline"}`}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <Icon size={16} aria-hidden="true" />
                {label}
              </span>
            </button>
          ))}
        </div>
      )}
    </Card>
  );
}
