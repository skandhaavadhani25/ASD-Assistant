'use client';

import { useState, useEffect } from 'react';
import { Circle, Square, Triangle, Star, Heart, Hexagon, RotateCcw, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

type Shape = {
  name: string;
  icon: React.ElementType;
};

const allShapes: Shape[] = [
  { name: 'Circle', icon: Circle },
  { name: 'Square', icon: Square },
  { name: 'Triangle', icon: Triangle },
  { name: 'Star', icon: Star },
  { name: 'Heart', icon: Heart },
  { name: 'Hexagon', icon: Hexagon },
];

const shuffleArray = <T,>(array: T[]): T[] => {
  return array
    .map(value => ({ value, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ value }) => value);
};

const generatePuzzle = (numOptions = 4) => {
  const shuffled = shuffleArray(allShapes);
  const targetShape = shuffled[0];
  const otherOptions = shuffled.slice(1, numOptions);
  const options = shuffleArray([targetShape, ...otherOptions]);
  return { targetShape, options };
};

export default function MatchingShapesGame() {
  const [targetShape, setTargetShape] = useState<Shape | null>(null);
  const [options, setOptions] = useState<Shape[]>([]);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const { toast } = useToast();

  const newPuzzle = () => {
    const { targetShape, options } = generatePuzzle();
    setTargetShape(targetShape);
    setOptions(options);
    setFeedback(null);
    setIsChecking(false);
  };

  useEffect(() => {
    newPuzzle();
  }, []);

  const handleOptionClick = (selectedShape: Shape) => {
    if (isChecking) return;
    setIsChecking(true);

    if (selectedShape.name === targetShape?.name) {
      setFeedback('correct');
      toast({
        title: 'Correct!',
        description: 'You found the matching shape!',
        className: 'bg-green-500 text-white',
      });
      setTimeout(() => newPuzzle(), 1000);
    } else {
      setFeedback('incorrect');
      toast({
        title: 'Not quite!',
        description: 'That was not the right shape. Try again!',
        variant: 'destructive',
      });
      setTimeout(() => {
        setIsChecking(false);
        setFeedback(null);
      }, 1000);
    }
  };

  if (!targetShape) {
    return <div>Loading...</div>;
  }

  const TargetIcon = targetShape.icon;

  return (
    <Card className="w-full max-w-xl mx-auto shadow-lg">
      <CardHeader>
        <CardTitle className="text-center">Find the Matching Shape</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center space-y-8">
        <div className="bg-secondary p-8 rounded-full">
          <TargetIcon className="w-24 h-24 text-secondary-foreground" strokeWidth={2} />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {options.map((shape) => {
            return (
              <Button
                key={shape.name}
                variant="outline"
                className={cn(
                  'h-24 w-32 flex items-center justify-center text-lg transition-all duration-300 transform hover:scale-105',
                  isChecking &&
                    shape.name === targetShape.name &&
                    feedback === 'correct' &&
                    'bg-green-200 border-green-500',
                  isChecking &&
                    shape.name !== targetShape.name &&
                    feedback === 'incorrect' &&
                    'bg-red-200 border-red-500'
                )}
                onClick={() => handleOptionClick(shape)}
                disabled={isChecking}
              >
                {shape.name}
              </Button>
            );
          })}
        </div>
      </CardContent>
      <CardFooter className="flex justify-center">
        <Button onClick={newPuzzle}>
          <RotateCcw className="mr-2" />
          New Game
        </Button>
      </CardFooter>
    </Card>
  );
}
