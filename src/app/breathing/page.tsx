import BreathingExercise from '@/components/breathing-exercise';

export default function BreathingPage() {
  return (
    <div className="container mx-auto py-8 px-4 flex flex-col items-center justify-center flex-grow">
      <div className="text-center space-y-2 mb-8">
        <h1 className="text-3xl md:text-4xl font-headline font-bold">
          Guided Breathing
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Follow the animation and text to guide your breath. Find a calm rhythm.
        </p>
      </div>
      <BreathingExercise />
    </div>
  );
}
