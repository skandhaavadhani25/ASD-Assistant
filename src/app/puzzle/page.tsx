import PuzzleGame from '@/components/puzzle-game';

export default function PuzzlePage() {
  return (
    <div className="container mx-auto py-8 px-4 flex flex-col items-center justify-center flex-grow">
      <div className="text-center space-y-2 mb-8">
        <h1 className="text-3xl md:text-4xl font-headline font-bold">
          Puzzle Game
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Solve the puzzle!
        </p>
      </div>
      <PuzzleGame />
    </div>
  );
}
