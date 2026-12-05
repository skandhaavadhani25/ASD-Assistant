'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { RotateCcw, Award, Star } from 'lucide-react';

type MemoryCard = {
  id: string;
  uniqueId: number;
  text: string;
  isFlipped: boolean;
  isMatched: boolean;
};

const words = ["Cat", "Dog", "Bird", "Fox", "Bear", "Lion"];

const createShuffledDeck = (): MemoryCard[] => {
  const cardDeck = words.flatMap((word, index) => [
    { id: word, uniqueId: index * 2, text: word, isFlipped: false, isMatched: false },
    { id: word, uniqueId: index * 2 + 1, text: word, isFlipped: false, isMatched: false },
  ]);

  // Fisher-Yates shuffle algorithm
  for (let i = cardDeck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cardDeck[i], cardDeck[j]] = [cardDeck[j], cardDeck[i]];
  }

  return cardDeck;
};

export default function MemoryGame() {
  const [cards, setCards] = useState<MemoryCard[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [isGameWon, setIsGameWon] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const { toast } = useToast();

  const initializeGame = () => {
    setCards(createShuffledDeck());
    setFlippedCards([]);
    setMoves(0);
    setIsGameWon(false);
    setIsChecking(false);
  };
  
  useEffect(() => {
    initializeGame();
  }, []);

  useEffect(() => {
    if (cards.length > 0 && cards.every(card => card.isMatched)) {
      setIsGameWon(true);
      toast({
        title: "You Won!",
        description: `You found all pairs in ${moves} moves!`,
        className: "bg-green-500 text-white",
      });
    }
  }, [cards, moves, toast]);

  useEffect(() => {
    if (flippedCards.length === 2) {
      setIsChecking(true);
      const [firstIndex, secondIndex] = flippedCards;
      const firstCard = cards[firstIndex];
      const secondCard = cards[secondIndex];

      if (firstCard.id === secondCard.id) {
        // Matched
        setCards(prev =>
          prev.map(card =>
            card.id === firstCard.id ? { ...card, isMatched: true, isFlipped: true } : card
          )
        );
        setFlippedCards([]);
        setIsChecking(false);
      } else {
        // Not a match, flip back after a delay
        setTimeout(() => {
          setCards(prev =>
            prev.map((card, index) =>
              index === firstIndex || index === secondIndex ? { ...card, isFlipped: false } : card
            )
          );
          setFlippedCards([]);
          setIsChecking(false);
        }, 1000);
      }
      setMoves(moves + 1);
    }
  }, [flippedCards, cards]);

  const handleCardClick = (index: number) => {
    if (isChecking || isGameWon || cards[index].isFlipped || flippedCards.length >= 2) {
      return;
    }

    setCards(prev =>
      prev.map((card, i) => (i === index ? { ...card, isFlipped: true } : card))
    );
    setFlippedCards([...flippedCards, index]);
  };

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-lg">
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle>Memory Game</CardTitle>
        <div className="text-lg font-bold flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-400" />
            Moves: {moves}
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-4 gap-4">
          {cards.map((card, index) => (
            <div key={card.uniqueId} className="aspect-[3/4]" onClick={() => handleCardClick(index)}>
              <div
                className={cn(
                  "w-full h-full rounded-lg shadow-md transition-transform duration-500 preserve-3d",
                  { "rotate-y-180": card.isFlipped || card.isMatched }
                )}
              >
                {/* Card Back */}
                <div className="absolute w-full h-full bg-secondary rounded-lg backface-hidden flex items-center justify-center cursor-pointer">
                   <Star className="w-1/2 h-1/2 text-secondary-foreground/20" />
                </div>
                {/* Card Front */}
                <div className="absolute w-full h-full bg-card rounded-lg backface-hidden rotate-y-180 flex items-center justify-center p-2">
                   <span className="text-2xl font-bold text-card-foreground">{card.text}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        {isGameWon && (
            <div className="mt-6 text-center">
                <Award className="w-16 h-16 text-yellow-500 mx-auto" />
                <h2 className="text-2xl font-bold mt-2">Congratulations!</h2>
                <p>You are a memory master!</p>
            </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-center">
        <Button onClick={initializeGame}>
          <RotateCcw className="mr-2" />
          New Game
        </Button>
      </CardFooter>
    </Card>
  );
}
