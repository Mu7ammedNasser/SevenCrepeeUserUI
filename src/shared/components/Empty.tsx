import { PackageOpen } from "lucide-react";

export function Empty({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center text-muted-foreground">
      <div className="h-16 w-16 rounded-full bg-muted grid place-items-center mb-3">
        <PackageOpen className="h-7 w-7" />
      </div>
      <p className="font-semibold text-foreground">{title}</p>
      {hint && <p className="text-sm mt-1">{hint}</p>}
    </div>
  );
}
