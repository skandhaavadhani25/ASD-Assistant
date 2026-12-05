import MemoryGame from '@/components/memory-game';

export default function MemoryGamePage() {
  return (
    <div className="container mx-auto py-8 px-4 flex flex-col items-center justify-center flex-grow">
      <div className="text-center space-y-2 mb-8">
        <h1 className="text-3xl md:text-4xl font-headline font-bold">
          Memory Game
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Find all the matching pairs!
        </p>
      </div>
      <MemoryGame />
    </div>
  );
}
