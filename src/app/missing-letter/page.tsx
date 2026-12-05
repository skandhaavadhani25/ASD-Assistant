import MissingLetterGame from '@/components/missing-letter-game';

export default function MissingLetterPage() {
  return (
    <div className="container mx-auto py-8 px-4 flex flex-col items-center justify-center flex-grow">
      <div className="text-center space-y-2 mb-8">
        <h1 className="text-3xl md:text-4xl font-headline font-bold">
          Missing Letter Game
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Can you guess the missing letter?
        </p>
      </div>
      <MissingLetterGame />
    </div>
  );
}
