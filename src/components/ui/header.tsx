import Link from 'next/link';
import { Smile } from 'lucide-react';

export default function Header() {
  return (
    <header className="bg-card border-b shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold font-headline text-primary">
            <Smile className="h-7 w-7 text-accent" />
            <span>ASD-Assistant</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <Link href="/" className="text-foreground/80 hover:text-foreground transition-colors">
              Analyze
            </Link>
            <Link href="/drawing" className="text-foreground/80 hover:text-foreground transition-colors">
              Drawing
            </Link>
            <Link href="/breathing" className="text-foreground/80 hover:text-foreground transition-colors">
              Breathing
            </Link>
             <Link href="/puzzle" className="text-foreground/80 hover:text-foreground transition-colors">
              Puzzle
            </Link>
             <Link href="/missing-letter" className="text-foreground/80 hover:text-foreground transition-colors">
              Missing Letter
            </Link>
            <Link href="/tic-tac-toe" className="text-foreground/80 hover:text-foreground transition-colors">
              Tic-Tac-Toe
            </Link>
            <Link href="/memory-game" className="text-foreground/80 hover:text-foreground transition-colors">
              Memory Game
            </Link>
            <Link href="/matching-shapes" className="text-foreground/80 hover:text-foreground transition-colors">
              Matching Shapes
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
