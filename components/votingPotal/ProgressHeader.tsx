import { Music, Trophy } from "lucide-react";

interface ProgressHeaderProps {
  progress: {
    percentage: number;
    voted: number;
    total: number;
  };
  title: string;
  subtitle: string;
}

export function ProgressHeader({
  progress,
  title,
  subtitle,
}: ProgressHeaderProps) {
  return (
    <header className="relative overflow-hidden border-b border-border bg-gradient-to-b from-muted/50 to-background py-12">
      <div className="absolute inset-0 opacity-30">
        <div className="absolute -left-20 top-0 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-secondary/20 blur-3xl" />
      </div>

      <div className="container relative">
        <div className="flex items-center justify-center gap-3 text-primary">
          <Music className="h-8 w-8" />
          <Trophy className="h-10 w-10" />
          <Music className="h-8 w-8" />
        </div>
        <h1 className="mt-4 text-center font-display text-5xl tracking-wide text-foreground md:text-6xl">
          {title}
          <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Awards 2024
          </span>
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-center text-muted-foreground">
          {subtitle}
        </p>

        <div className="mx-auto mt-8 max-w-md">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Voting Progress</span>
            <span className="font-semibold text-foreground">
              {progress.voted} / {progress.total} Categories
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-all duration-500"
              style={{ width: `${progress.percentage}%` }}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
