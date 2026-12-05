import TicTacToeGame from '@/components/tic-tac-toe-game';

export default function TicTacToePage() {
  return (
    <div className="container mx-auto py-8 px-4 flex flex-col items-center justify-center flex-grow">
      <div className="text-center space-y-2 mb-8">
        <h1 className="text-3xl md:text-4xl font-headline font-bold">
          Tic-Tac-Toe
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Can you beat the computer?
        </p>
      </div>
      <TicTacToeGame />
    </div>
  );
}
