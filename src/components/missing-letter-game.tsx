'use client';
import { useState, useMemo, ChangeEvent, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { RotateCcw } from 'lucide-react';

const words = ["SUN", "CAT", "DOG", "RUN", "JOY", "HUG", "SKY"];

const createPuzzle = (word: string) => {
    let missingIndices: number[] = [];
    const numMissing = Math.random() > 0.6 ? 2 : 1; // 1 or 2 missing letters

    while (missingIndices.length < numMissing && missingIndices.length < word.length) {
        const randomIndex = Math.floor(Math.random() * word.length);
        if (!missingIndices.includes(randomIndex)) {
            missingIndices.push(randomIndex);
        }
    }
    missingIndices.sort((a,b) => a-b);

    const missingLetters = missingIndices.map(i => word[i]);
    const wordWithMissing = word.split('').map((char, i) => missingIndices.includes(i) ? '_' : char).join('');
    
    return { wordWithMissing, missingLetters };
}

export default function MissingLetterGame() {
    const [currentWordIndex, setCurrentWordIndex] = useState(0);
    const [guesses, setGuesses] = useState<string[]>([]);
    const { toast } = useToast();

    const { wordWithMissing, missingLetters } = useMemo(() => {
        const word = words[currentWordIndex];
        return createPuzzle(word);
    }, [currentWordIndex]);

    useEffect(() => {
        setGuesses(Array(missingLetters.length).fill(''));
    }, [missingLetters]);

    const handleGuessChange = (e: ChangeEvent<HTMLInputElement>, index: number) => {
        const newGuesses = [...guesses];
        newGuesses[index] = e.target.value.toUpperCase();
        setGuesses(newGuesses);

        // Move to next input
        if (e.target.value && index < missingLetters.length - 1) {
            const nextInput = document.getElementById(`guess-input-${index + 1}`);
            nextInput?.focus();
        }
    };

    const handleGuess = () => {
        if (guesses.join('') === missingLetters.join('')) {
            toast({
                title: "Correct!",
                description: `The word was ${words[currentWordIndex]}.`,
                className: 'bg-green-500 text-white',
            });
            nextWord();
        } else {
            toast({
                title: "Not quite",
                description: "Keep trying!",
                variant: "destructive",
            });
        }
    };
    
    const nextWord = () => {
        if (currentWordIndex < words.length - 1) {
            setCurrentWordIndex(currentWordIndex + 1);
        } else {
            setCurrentWordIndex(0); // Restart
        }
    }

    const displayedWordWithInputs = useMemo(() => {
        const parts = wordWithMissing.split('_');
        const result: (string | JSX.Element)[] = [];
        parts.forEach((part, index) => {
            result.push(part);
            if (index < parts.length - 1) {
                result.push(
                    <Input
                        key={index}
                        id={`guess-input-${index}`}
                        value={guesses[index] || ''}
                        onChange={(e) => handleGuessChange(e, index)}
                        maxLength={1}
                        className="w-12 h-12 text-center text-3xl inline-block mx-1"
                        placeholder=""
                    />
                );
            }
        });
        return result;
    }, [wordWithMissing, guesses]);

    return (
        <Card className="w-full max-w-md mx-auto">
            <CardHeader>
                <CardTitle>Find the Missing Letters</CardTitle>
                <CardDescription>Fill in the blanks to complete the word.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center space-y-6">
                <div className="text-4xl font-bold tracking-widest flex items-center justify-center">
                    {displayedWordWithInputs.map((item, index) => <span key={index}>{item}</span>)}
                </div>
            </CardContent>
            <CardFooter className="flex justify-center gap-4">
                <Button onClick={handleGuess} size="lg">Check Answer</Button>
                <Button onClick={nextWord} variant="outline" size="lg">
                  <RotateCcw className="mr-2"/> Next
                </Button>
            </CardFooter>
        </Card>
    );
}
