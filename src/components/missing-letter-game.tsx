'use client';

import { useState, useEffect, ChangeEvent, KeyboardEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Eye, RotateCcw, Lightbulb } from 'lucide-react';

type WordItem = {
  word: string;
  hint: string;
};

const WORD_LIST: WordItem[] = [
  { word: 'SUN', hint: 'Bright star that shines in the daytime sky' },
  { word: 'CAT', hint: 'A furry pet that says meow' },
  { word: 'DOG', hint: 'A friendly pet that barks and wags its tail' },
  { word: 'RUN', hint: 'Moving fast on your feet' },
  { word: 'JOY', hint: 'A feeling of great happiness' },
  { word: 'HUG', hint: 'Wrapping your arms around someone you care about' },
  { word: 'SKY', hint: 'The blue space above us with clouds' },
  { word: 'CAR', hint: 'A vehicle with four wheels that drives on roads' },
  { word: 'HAT', hint: 'Something you wear on your head' },
  { word: 'CUP', hint: 'You drink water or milk from it' },
];

type PuzzleState = {
  wordWithMissing: string;
  missingLetters: string[];
};

const createPuzzle = (word: string): PuzzleState => {
  // Keep 1 missing letter so each question has a single clear blank alongside the hint.
  const missingIndex = Math.floor(Math.random() * word.length);
  const missingLetters = [word[missingIndex]];
  const wordWithMissing = word
    .split('')
    .map((char, i) => (i === missingIndex ? '_' : char))
    .join('');

  return { wordWithMissing, missingLetters };
};

export default function MissingLetterGame() {
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [puzzle, setPuzzle] = useState<PuzzleState | null>(null);
  const [guesses, setGuesses] = useState<string[]>(['']);
  const [isRevealed, setIsRevealed] = useState(false);
  const { toast } = useToast();

  const currentItem = WORD_LIST[currentWordIndex];

  useEffect(() => {
    const nextPuzzle = createPuzzle(currentItem.word);
    setPuzzle(nextPuzzle);
    setGuesses(Array(nextPuzzle.missingLetters.length).fill(''));
    setIsRevealed(false);
  }, [currentItem.word]);

  const handleGuessChange = (e: ChangeEvent<HTMLInputElement>, index: number) => {
    if (isRevealed || !puzzle) return;
    const newGuesses = [...guesses];
    newGuesses[index] = e.target.value.toUpperCase().slice(-1);
    setGuesses(newGuesses);

    if (e.target.value && index < puzzle.missingLetters.length - 1) {
      const nextInput = document.getElementById(`guess-input-${index + 1}`);
      nextInput?.focus();
    }
  };

  const nextWord = () => {
    setCurrentWordIndex((prev) => (prev < WORD_LIST.length - 1 ? prev + 1 : 0));
  };

  const handleGuess = () => {
    if (!puzzle || isRevealed) return;
    if (guesses.join('') === puzzle.missingLetters.join('')) {
      toast({
        title: 'Correct!',
        description: `The word was ${currentItem.word}.`,
        className: 'bg-green-500 text-white',
      });
      nextWord();
    } else {
      toast({
        title: 'Not quite',
        description: 'Keep trying, or click Reveal Answer to see the word.',
        variant: 'destructive',
      });
    }
  };

  const handleRevealAnswer = () => {
    if (!puzzle) return;
    setGuesses([...puzzle.missingLetters]);
    setIsRevealed(true);
    toast({
      title: 'Answer Revealed',
      description: `The word is ${currentItem.word}.`,
    });
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleGuess();
    }
  };

  if (!puzzle) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader>
          <CardTitle>Find the Missing Letter</CardTitle>
          <CardDescription>Loading word...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const parts = puzzle.wordWithMissing.split('_');

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle>Find the Missing Letter</CardTitle>
        <CardDescription>Use the hint and fill in the blank to complete the word.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center space-y-6">
        <div className="flex items-center gap-2 rounded-lg bg-secondary/70 px-4 py-2 text-sm text-secondary-foreground">
          <Lightbulb className="h-4 w-4 shrink-0 text-amber-500" />
          <span>Hint: {currentItem.hint}</span>
        </div>

        <div className="text-4xl font-bold tracking-widest flex items-center justify-center">
          {parts.map((part, index) => (
            <span key={index} className="inline-flex items-center">
              <span>{part}</span>
              {index < parts.length - 1 && (
                <Input
                  id={`guess-input-${index}`}
                  value={guesses[index] || ''}
                  onChange={(e) => handleGuessChange(e, index)}
                  onKeyDown={handleKeyDown}
                  readOnly={isRevealed}
                  maxLength={1}
                  aria-label="Missing letter"
                  className={
                    isRevealed
                      ? 'w-12 h-12 text-center text-3xl inline-block mx-1 border-primary bg-secondary font-bold'
                      : 'w-12 h-12 text-center text-3xl inline-block mx-1'
                  }
                  placeholder=""
                />
              )}
            </span>
          ))}
        </div>

        {isRevealed && (
          <p className="text-sm font-medium text-primary">
            Answer: <span className="font-bold">{currentItem.word}</span>
          </p>
        )}
      </CardContent>
      <CardFooter className="flex flex-wrap justify-center gap-3">
        <Button onClick={handleGuess} size="lg" disabled={isRevealed}>
          Check Answer
        </Button>
        <Button onClick={handleRevealAnswer} variant="secondary" size="lg" disabled={isRevealed}>
          <Eye className="mr-2 h-4 w-4" /> Reveal Answer
        </Button>
        <Button onClick={nextWord} variant="outline" size="lg">
          <RotateCcw className="mr-2 h-4 w-4" /> Next
        </Button>
      </CardFooter>
    </Card>
  );
}
