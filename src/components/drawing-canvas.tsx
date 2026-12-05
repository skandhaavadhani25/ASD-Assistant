'use client';

import { useRef, useEffect, useState } from 'react';
import { Brush, Trash2, Save, Eraser, PaintBucket } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';
import { Label } from '@/components/ui/label';

const COLORS = ['#000000', '#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6'];
const ERASER_COLOR = '#FFFFFF'; // This should match the canvas background

type Tool = 'brush' | 'fill';

export default function DrawingCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState(COLORS[0]);
  const [lineWidth, setLineWidth] = useState(5);
  const [tool, setTool] = useState<Tool>('brush');
  const { toast } = useToast();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // For high-DPI displays
    const scale = window.devicePixelRatio;
    canvas.width = canvas.offsetWidth * scale;
    canvas.height = canvas.offsetHeight * scale;

    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) return;
    
    context.scale(scale, scale);
    context.lineCap = 'round';
    
    // Fill background with white
    context.fillStyle = '#FFFFFF';
    context.fillRect(0, 0, canvas.width, canvas.height);

    contextRef.current = context;
  }, []);

  useEffect(() => {
    if (contextRef.current) {
      contextRef.current.strokeStyle = color;
      contextRef.current.lineWidth = lineWidth;
    }
  }, [color, lineWidth]);


  const getEventCoordinates = (event: MouseEvent | TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (event instanceof MouseEvent) {
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    }
    if (event.touches && event.touches.length > 0) {
      return { x: event.touches[0].clientX - rect.left, y: event.touches[0].clientY - rect.top };
    }
    return null;
  };

  const startDrawing = (event: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (tool !== 'brush') return;
    const coords = getEventCoordinates(event.nativeEvent);
    if (!coords || !contextRef.current) return;
    contextRef.current.beginPath();
    contextRef.current.moveTo(coords.x, coords.y);
    setIsDrawing(true);
    event.preventDefault();
  };

  const finishDrawing = () => {
    if (tool !== 'brush') return;
    if (!contextRef.current) return;
    contextRef.current.closePath();
    setIsDrawing(false);
  };

  const draw = (event: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing || tool !== 'brush') return;
    const coords = getEventCoordinates(event.nativeEvent);
    if (!coords || !contextRef.current) return;
    contextRef.current.lineTo(coords.x, coords.y);
    contextRef.current.stroke();
    event.preventDefault();
  };

  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16),
        }
      : null;
  };
  
  const floodFill = (startX: number, startY: number, fillColor: string) => {
    const canvas = canvasRef.current;
    const ctx = contextRef.current;
    if (!canvas || !ctx) return;
  
    const fillColorRgb = hexToRgb(fillColor);
    if (!fillColorRgb) return;

    const pixelRatio = window.devicePixelRatio;
    const scaledX = Math.floor(startX * pixelRatio);
    const scaledY = Math.floor(startY * pixelRatio);
  
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const { data, width, height } = imageData;
  
    const getPixelIndex = (x: number, y: number) => (y * width + x) * 4;
  
    const startIdx = getPixelIndex(scaledX, scaledY);
    const startColor = [data[startIdx], data[startIdx + 1], data[startIdx + 2], data[startIdx + 3]];

    // If the starting color is the same as the fill color, do nothing
    if (
      startColor[0] === fillColorRgb.r &&
      startColor[1] === fillColorRgb.g &&
      startColor[2] === fillColorRgb.b
    ) {
      return;
    }
  
    const pixelStack: [number, number][] = [[scaledX, scaledY]];
  
    while (pixelStack.length > 0) {
      const [x, y] = pixelStack.pop()!;
  
      if (x < 0 || x >= width || y < 0 || y >= height) continue;
  
      const currentIndex = getPixelIndex(x, y);
      
      const currentColor = [data[currentIndex], data[currentIndex + 1], data[currentIndex + 2]];

      if (
        currentColor[0] === startColor[0] &&
        currentColor[1] === startColor[1] &&
        currentColor[2] === startColor[2]
      ) {
        data[currentIndex] = fillColorRgb.r;
        data[currentIndex + 1] = fillColorRgb.g;
        data[currentIndex + 2] = fillColorRgb.b;
        data[currentIndex + 3] = 255;
  
        pixelStack.push([x + 1, y]);
        pixelStack.push([x - 1, y]);
        pixelStack.push([x, y + 1]);
        pixelStack.push([x, y - 1]);
      }
    }
  
    ctx.putImageData(imageData, 0, 0);
  };
  
  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (tool === 'fill') {
      const coords = getEventCoordinates(event.nativeEvent);
      if (!coords) return;
      floodFill(coords.x, coords.y, color);
    }
  };


  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const context = contextRef.current;
    if (canvas && context) {
      context.fillStyle = ERASER_COLOR;
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.fillRect(0, 0, canvas.width / window.devicePixelRatio, canvas.height / window.devicePixelRatio);
      toast({
        title: 'Canvas Cleared',
        description: 'You have a fresh start!',
      });
    }
  };

  const saveDrawing = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const image = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = image;
      link.download = `ASD-Assistant-Drawing-${new Date().toISOString()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast({
        title: 'Drawing Saved!',
        description: 'Your artwork has been downloaded.',
      });
    }
  };
  
  const handleBrushToolClick = () => {
    setTool('brush');
    if (color === ERASER_COLOR) {
      setColor(COLORS[0]); // Switch from eraser to black
    }
  };

  const handleFillToolClick = () => {
    setTool('fill');
    if (color === ERASER_COLOR) {
      setColor(COLORS[0]);
    }
  };
  
  const handleEraserClick = () => {
    setTool('brush');
    setColor(ERASER_COLOR);
  }

  const cursorClass = tool === 'fill' ? 'cursor-copy' : 'cursor-crosshair';

  return (
    <Card className="w-full max-w-4xl mx-auto shadow-lg">
      <CardContent className="p-0">
        <canvas
          ref={canvasRef}
          onMouseDown={(e) => { startDrawing(e); handleCanvasClick(e); }}
          onMouseUp={finishDrawing}
          onMouseMove={draw}
          onMouseLeave={finishDrawing}
          onTouchStart={(e) => { startDrawing(e); handleCanvasClick(e); }}
          onTouchEnd={finishDrawing}
          onTouchMove={draw}
          className={cn("w-full h-[60vh] md:h-[70vh] rounded-t-lg bg-white", cursorClass)}
        />
      </CardContent>
      <CardFooter className="flex flex-col sm:flex-row justify-center items-center gap-6 p-4 border-t bg-muted/50 rounded-b-lg">
        <div className="flex items-center gap-2">
            <Button
              aria-label="Brush Tool"
              variant="outline"
              size="icon"
              className={cn('h-8 w-8', tool === 'brush' && color !== ERASER_COLOR ? 'bg-secondary' : '')}
              onClick={handleBrushToolClick}
            >
              <Brush className="h-5 w-5" />
            </Button>
            <Button
              aria-label="Fill Tool"
              variant="outline"
              size="icon"
              className={cn('h-8 w-8', tool === 'fill' ? 'bg-secondary' : '')}
              onClick={handleFillToolClick}
            >
              <PaintBucket className="h-5 w-5" />
            </Button>
            <Button
              aria-label="Eraser"
              variant="outline"
              size="icon"
              className={cn('h-8 w-8', color === ERASER_COLOR && tool === 'brush' ? 'bg-secondary' : '')}
              onClick={handleEraserClick}
            >
              <Eraser className="h-5 w-5" />
            </Button>
        </div>
        <div className="flex items-center gap-2">
          {COLORS.map((c) => (
            <Button
              key={c}
              aria-label={`Color ${c}`}
              className={cn('h-8 w-8 rounded-full p-0 border-2', color === c ? 'border-primary' : 'border-transparent')}
              style={{ backgroundColor: c }}
              onClick={() => setColor(c)}
            />
          ))}
        </div>
        <div className="flex items-center gap-4 w-full max-w-xs">
          <Brush className="h-5 w-5" />
          <Slider
            value={[lineWidth]}
            onValueChange={(value) => setLineWidth(value[0])}
            min={1}
            max={50}
            step={1}
          />
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={clearCanvas} variant="destructive">
            <Trash2 className="mr-2 h-5 w-5" /> Clear
          </Button>
          <Button onClick={saveDrawing} className="bg-accent hover:bg-accent/90 text-accent-foreground">
            <Save className="mr-2 h-5 w-5" /> Save
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
