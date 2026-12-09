'use client';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { RotateCcw, X, Circle, Trophy } from 'lucide-react';
import { cn } from '@/lib/utils';

type Player = 'X' | 'O' | null;

const calculateWinner = (squares: Player[]): Player | null => {
    const lines = [
        [0, 1, 2],
        [3, 4, 5],
        [6, 7, 8],
        [0, 3, 6],
        [1, 4, 7],
        [2, 5, 8],
        [0, 4, 8],
        [2, 4, 6],
    ];
    for (let i = 0; i < lines.length; i++) {
        const [a, b, c] = lines[i];
        if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
            return squares[a];
        }
    }
    return null;
};

const getBestMove = (squares: Player[]): number => {
    // Find empty squares
    const availableSquares = squares.map((sq, i) => sq === null ? i : null).filter(i => i !== null) as number[];

    // 1. Win if possible
    for (const i of availableSquares) {
        const tempSquares = [...squares];
        tempSquares[i] = 'O';
        if (calculateWinner(tempSquares) === 'O') {
            return i;
        }
    }

    // 2. Block opponent's win
    for (const i of availableSquares) {
        const tempSquares = [...squares];
        tempSquares[i] = 'X';
        if (calculateWinner(tempSquares) === 'X') {
            return i;
        }
    }

    // 3. Take center if available
    if (availableSquares.includes(4)) {
        return 4;
    }

    // 4. Take a random corner
    const corners = [0, 2, 6, 8].filter(i => availableSquares.includes(i));
    if (corners.length > 0) {
        return corners[Math.floor(Math.random() * corners.length)];
    }
    
    // 5. Take a random available square
    return availableSquares[Math.floor(Math.random() * availableSquares.length)];
};


export default function TicTacToeGame() {
    const [squares, setSquares] = useState<Player[]>(Array(9).fill(null));
    const [isXNext, setIsXNext] = useState(true);
    const { toast } = useToast();

    const winner = calculateWinner(squares);
    const isBoardFull = squares.every(square => square !== null);

    useEffect(() => {
        if (!isXNext && !winner && !isBoardFull) {
            const timeout = setTimeout(() => {
                const bestMove = getBestMove(squares);
                const newSquares = [...squares];
                newSquares[bestMove] = 'O';
                setSquares(newSquares);
                setIsXNext(true);
            }, 500); // AI "thinks" for a moment
            return () => clearTimeout(timeout);
        }
    }, [isXNext, squares, winner, isBoardFull]);
    
    useEffect(() => {
        if (winner) {
            toast({
                title: winner === 'X' ? 'You Win!' : 'Computer Wins!',
                description: 'Great game!',
                className: winner === 'X' ? 'bg-green-500 text-white' : 'bg-destructive text-white',
            });
        } else if (isBoardFull) {
             toast({
                title: "It's a Draw!",
                description: "Well played by both sides.",
            });
        }
    }, [winner, isBoardFull, toast]);


    const handleClick = (i: number) => {
        if (squares[i] || winner || !isXNext) {
            return;
        }
        const newSquares = [...squares];
        newSquares[i] = 'X';
        setSquares(newSquares);
        setIsXNext(false);
    };

    const resetGame = () => {
        setSquares(Array(9).fill(null));
        setIsXNext(true);
    };
    
    let status;
    if (winner) {
      status = (
        <span className="inline-flex items-center gap-2">
            <Trophy className={cn("h-6 w-6", winner === 'X' ? 'text-yellow-400' : 'text-red-400')} />
            {winner === 'X' ? 'You are the winner!' : 'Computer wins!'}
        </span>
      );
    } else if (isBoardFull) {
      status = "It's a draw!";
    } else {
      status = `Your turn (${isXNext ? 'X' : 'O'})`;
    }

    return (
        <Card className="w-full max-w-sm mx-auto shadow-lg">
            <CardHeader>
                <CardTitle>Tic-Tac-Toe</CardTitle>
                <CardDescription className="text-lg font-semibold h-6">{status}</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-3 gap-2">
                    {squares.map((value, i) => (
                        <button
                            key={i}
                            className="w-24 h-24 bg-secondary rounded-lg flex items-center justify-center hover:bg-secondary/80 disabled:cursor-not-allowed"
                            onClick={() => handleClick(i)}
                            disabled={!!value || !!winner || !isXNext}
                        >
                            {value === 'X' && <X className="w-16 h-16 text-blue-500" strokeWidth={3}/>}
                            {value === 'O' && <Circle className="w-14 h-14 text-pink-500" strokeWidth={3}/>}
                        </button>
                    ))}
                </div>
            </CardContent>
            <CardFooter className="flex justify-center">
                <Button onClick={resetGame} variant="outline">
                    <RotateCcw className="mr-2" /> New Game
                </Button>
            </CardFooter>
        </Card>
    );
}
