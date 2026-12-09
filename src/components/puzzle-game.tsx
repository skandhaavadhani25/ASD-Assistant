'use client';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { PlaceHolderImages, type ImagePlaceholder } from '@/lib/placeholder-images';
import { cn } from '@/lib/utils';
import { CheckCircle, RotateCcw } from 'lucide-react';

const GRID_SIZE = 3;
const TILE_COUNT = GRID_SIZE * GRID_SIZE;

// Checks if the puzzle is solvable
const isSolvable = (tiles: number[]) => {
  let inversions = 0;
  // The last tile is the blank space, so we don't need to check it.
  const tilesWithoutBlank = tiles.filter(t => t < TILE_COUNT - 1);
  for (let i = 0; i < tilesWithoutBlank.length - 1; i++) {
    for (let j = i + 1; j < tilesWithoutBlank.length; j++) {
        if (tilesWithoutBlank[i] > tilesWithoutBlank[j]) {
            inversions++;
        }
    }
  }
  return inversions % 2 === 0;
};


// Checks if the puzzle is solved
const isSolved = (tiles: number[]) => {
  for (let i = 0; i < TILE_COUNT; i++) {
    if (tiles[i] !== i) return false;
  }
  return true;
};

// Creates a shuffled array that is guaranteed to be solvable.
const createSolvablePuzzle = () => {
  let tiles: number[];
  do {
    // Create a shuffled array from 0 to TILE_COUNT - 1
    tiles = Array.from({ length: TILE_COUNT }, (_, i) => i)
                 .sort(() => Math.random() - 0.5);
  } while (!isSolvable(tiles) || isSolved(tiles)); // Ensure it's solvable and not already solved
  return tiles;
};


const puzzleImages = PlaceHolderImages.filter(img => img.id.startsWith('puzzle-'));

const getRandomPuzzleImage = (currentImage: ImagePlaceholder | null): ImagePlaceholder => {
    if (puzzleImages.length <= 1) return puzzleImages[0];
    let newImage: ImagePlaceholder;
    do {
      const randomIndex = Math.floor(Math.random() * puzzleImages.length);
      newImage = puzzleImages[randomIndex];
    } while (currentImage && newImage.id === currentImage.id);
    return newImage;
}

export default function PuzzleGame() {
  const [puzzleImage, setPuzzleImage] = useState<ImagePlaceholder | null>(null);
  const { toast } = useToast();
  
  const [tiles, setTiles] = useState<number[]>([]);
  const [selectedTile, setSelectedTile] = useState<number | null>(null);
  const [isGameSolved, setIsGameSolved] = useState(false);

  useEffect(() => {
    // Initialize tiles and image on client-side to avoid hydration mismatch
    setPuzzleImage(getRandomPuzzleImage(null));
    setTiles(createSolvablePuzzle());
  }, []);

  useEffect(() => {
    if (tiles.length > 0 && isSolved(tiles)) {
      setIsGameSolved(true);
      toast({
        title: "Congratulations!",
        description: "You solved the puzzle!",
        className: 'bg-green-500 text-white',
      });
    }
  }, [tiles, toast]);

  const handleTileClick = (index: number) => {
    if (isGameSolved) return;
    if (selectedTile === null) {
      setSelectedTile(index);
    } else {
      if (selectedTile === index) {
        setSelectedTile(null); // Deselect if clicking the same tile
        return;
      }
      const newTiles = [...tiles];
      [newTiles[selectedTile], newTiles[index]] = [newTiles[index], newTiles[selectedTile]];
      setTiles(newTiles);
      setSelectedTile(null);
    }
  };

  const resetGame = () => {
    setPuzzleImage(prevImage => getRandomPuzzleImage(prevImage));
    setTiles(createSolvablePuzzle());
    setSelectedTile(null);
    setIsGameSolved(false);
  };
  
  if (!puzzleImage) return <div>Loading puzzle...</div>;

  const tileSize = 100; // Size of each tile in pixels

  return (
    <div className="flex flex-col md:flex-row items-center justify-center gap-8">
      <Card className="w-full max-w-md mx-auto">
        <CardHeader>
          <CardTitle>Image Puzzle</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center space-y-4">
          <div 
            className="relative grid gap-1 bg-muted p-1 rounded-lg w-fit"
            style={{ 
              gridTemplateColumns: `repeat(${GRID_SIZE}, ${tileSize}px)`,
            }}
          >
            {tiles.map((tileIndex, displayIndex) => {
              const row = Math.floor(tileIndex / GRID_SIZE);
              const col = tileIndex % GRID_SIZE;
              return (
                <div
                  key={displayIndex}
                  onClick={() => handleTileClick(displayIndex)}
                  className={cn(
                    "relative overflow-hidden cursor-pointer transition-all duration-300",
                    "hover:opacity-80 hover:scale-105",
                    {
                      'ring-4 ring-accent ring-offset-2 rounded-md': selectedTile === displayIndex,
                      'opacity-50': isGameSolved
                    }
                  )}
                  style={{ width: tileSize, height: tileSize }}
                >
                  <Image
                    src={puzzleImage.imageUrl}
                    alt={`Puzzle piece ${tileIndex}`}
                    width={GRID_SIZE * tileSize}
                    height={GRID_SIZE * tileSize}
                    className="absolute max-w-none object-cover"
                    style={{
                      width: GRID_SIZE * tileSize,
                      height: GRID_SIZE * tileSize,
                      top: -row * tileSize,
                      left: -col * tileSize,
                    }}
                    priority
                  />
                </div>
              );
            })}
             {isGameSolved && (
              <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white rounded-lg">
                <CheckCircle className="w-16 h-16 text-green-400" />
                <p className="text-2xl font-bold mt-2">Solved!</p>
              </div>
            )}
          </div>
        </CardContent>
        <CardFooter className="flex justify-center">
          <Button onClick={resetGame}>
            <RotateCcw className="mr-2" />
            New Game
          </Button>
        </CardFooter>
      </Card>
      <div className="w-full max-w-xs p-4 space-y-4">
        <h3 className="text-lg font-semibold text-center">Hint Image</h3>
        <div className="relative aspect-square w-full rounded-lg overflow-hidden border-2 border-dashed">
           <Image
              src={puzzleImage.imageUrl}
              alt="Puzzle Hint"
              fill
              className="object-cover"
            />
        </div>
      </div>
    </div>
  );
}
