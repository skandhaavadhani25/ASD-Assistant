import DrawingCanvas from '@/components/drawing-canvas';

export default function DrawingPage() {
  return (
    <div className="container mx-auto py-8 px-4">
      <div className="text-center space-y-2 mb-8">
        <h1 className="text-3xl md:text-4xl font-headline font-bold">
          Drawing Space
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Let your creativity flow! Draw anything you like on the canvas below.
        </p>
      </div>
      <DrawingCanvas />
    </div>
  );
}
