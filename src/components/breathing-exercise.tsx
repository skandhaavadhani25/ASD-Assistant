'use client';

import { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { cn } from '@/lib/utils';

type Phase = 'Inhale' | 'Hold' | 'Exhale' | 'Wait';

const sequence: { phase: Phase; duration: number }[] = [
  { phase: 'Inhale', duration: 4 },
  { phase: 'Hold', duration: 4 },
  { phase: 'Exhale', duration: 6 },
  { phase: 'Wait', duration: 2 },
];
const totalCycleTime = sequence.reduce((sum, s) => sum + s.duration, 0);

export default function BreathingExercise() {
  const [isRunning, setIsRunning] = useState(false);
  const [phase, setPhase] = useState<Phase>('Inhale');
  const [timer, setTimer] = useState(sequence[0].duration);
  const [totalTime, setTotalTime] = useState(0);

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    const interval = setInterval(() => {
      setTotalTime(prev => (prev + 1) % totalCycleTime);
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning]);

  useEffect(() => {
    let elapsed = 0;
    for (const step of sequence) {
      if (totalTime < elapsed + step.duration) {
        setPhase(step.phase);
        setTimer(step.duration - (totalTime - elapsed));
        break;
      }
      elapsed += step.duration;
    }
  }, [totalTime, isRunning]);

  const handleToggle = () => {
    if (!isRunning) {
      setTotalTime(0); // Reset on start
    }
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTotalTime(0);
    setPhase('Inhale');
    setTimer(sequence[0].duration);
  };
  
  return (
    <Card className="w-full max-w-md mx-auto shadow-lg overflow-hidden">
      <CardContent className="p-8 aspect-square flex flex-col items-center justify-center bg-secondary">
        <div className="relative flex items-center justify-center w-64 h-64">
          <div
            className={cn(
              "absolute w-full h-full bg-primary/30 rounded-full transition-transform duration-1000 ease-in-out breathing-circle",
              { 'running': isRunning }
            )}
            style={{ animationName: 'breathing-cycle', animationDuration: `${totalCycleTime}s`}}
          />
          <div className="z-10 text-center">
            <p className="text-5xl font-bold font-mono text-secondary-foreground">{timer}</p>
            <p className="text-xl font-headline text-secondary-foreground/80 tracking-widest">{phase}</p>
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex justify-center gap-4 p-4 border-t">
        <Button onClick={handleToggle} size="lg" className="w-36">
          {isRunning ? <Pause className="mr-2" /> : <Play className="mr-2" />}
          {isRunning ? 'Pause' : 'Start'}
        </Button>
        <Button onClick={handleReset} variant="outline" size="lg">
          <RotateCcw className="mr-2" /> Reset
        </Button>
      </CardFooter>
    </Card>
  );
}
