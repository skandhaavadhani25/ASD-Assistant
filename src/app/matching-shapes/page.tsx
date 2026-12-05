import MatchingShapesGame from '@/components/matching-shapes-game';

export default function MatchingShapesPage() {
  return (
    <div className="container mx-auto py-8 px-4 flex flex-col items-center justify-center flex-grow">
      <div className="text-center space-y-2 mb-8">
        <h1 className="text-3xl md:text-4xl font-headline font-bold">
          Matching Shapes
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Find the shape that matches the one at the top!
        </p>
      </div>
      <MatchingShapesGame />
    </div>
  );
}
