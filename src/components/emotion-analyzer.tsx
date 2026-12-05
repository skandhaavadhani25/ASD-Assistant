'use client';

import { useState, useRef, ChangeEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Upload, X, BrainCircuit, Activity, BarChart, Smile, User, Gamepad2, Pen, Wind, Puzzle, Brain, Shapes } from 'lucide-react';
import {
  analyzeImageAndPredictEmotion,
  type AnalyzeImageAndPredictEmotionOutput,
} from '@/ai/flows/analyze-image-predict-emotion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';

type ActivityInfo = {
  name: string;
  url: string;
  icon: React.ElementType;
};

const activityMap: Record<string, Omit<ActivityInfo, 'name'>> = {
  'puzzle game': { url: '/puzzle', icon: Puzzle },
  'missing letter game': { url: '/missing-letter', icon: Gamepad2 },
  'drawing': { url: '/drawing', icon: Pen },
  'breathing exercise': { url: '/breathing', icon: Wind },
  'tic-tac-toe game': { url: '/tic-tac-toe', icon: Gamepad2 },
  'memory game': { url: '/memory-game', icon: Brain },
  'matching shapes game': { url: '/matching-shapes', icon: Shapes },
};

const getActivityInfo = (activityName: string): ActivityInfo | null => {
  const lowerCaseActivity = activityName.toLowerCase();
  const info = activityMap[lowerCaseActivity];
  if (info) {
    return { name: activityName, ...info };
  }
  return null;
};


export default function EmotionAnalyzer() {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageDataUri, setImageDataUri] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalyzeImageAndPredictEmotionOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please select an image file (e.g., JPG, PNG, WEBP).');
        return;
      }
      
      resetState();

      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);

      const reader = new FileReader();
      reader.onload = (e) => {
        setImageDataUri(e.target?.result as string);
      };
      reader.onerror = () => {
        setError('Failed to read the image file.');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!imageDataUri) {
      setError('No image data to analyze.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);

    try {
      const result = await analyzeImageAndPredictEmotion({ photoDataUri: imageDataUri });
      setAnalysisResult(result);
    } catch (e: any) {
      console.error(e);
      setError(e.message || 'An error occurred during analysis. The AI model might be unavailable. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  const resetState = () => {
    setImagePreview(null);
    setImageDataUri(null);
    setAnalysisResult(null);
    setIsLoading(false);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };
  
  const recommendedActivities = analysisResult?.recommendedActivities
    .map(getActivityInfo)
    .filter((a): a is ActivityInfo => a !== null) || [];

  return (
    <Card className="w-full shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-2xl font-headline">
          <BrainCircuit className="h-8 w-8 text-primary" />
          Emotion Analysis
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {error && (
          <Alert variant="destructive">
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {!imagePreview && (
          <div
            className="relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer hover:border-primary transition-colors"
            onClick={triggerFileInput}
          >
            <div className="text-center">
              <Upload className="mx-auto h-12 w-12 text-gray-400" />
              <p className="mt-2 text-sm text-muted-foreground">
                <span className="font-semibold text-primary">Click to upload</span> or drag and drop
              </p>
              <p className="text-xs text-muted-foreground">PNG, JPG, WEBP</p>
            </div>
            <Input
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept="image/*"
              onChange={handleFileChange}
            />
          </div>
        )}

        {imagePreview && !analysisResult && !isLoading && (
          <div className="space-y-4">
            <div className="relative w-full max-w-sm mx-auto aspect-square rounded-lg overflow-hidden border">
              <Image src={imagePreview} alt="Image preview" fill objectFit="cover" />
            </div>
            <div className="flex justify-center gap-4">
              <Button onClick={handleAnalyze} size="lg">
                <BrainCircuit className="mr-2" /> Analyze Image
              </Button>
              <Button onClick={resetState} variant="outline" size="lg">
                <X className="mr-2" /> Change Image
              </Button>
            </div>
          </div>
        )}

        {isLoading && <AnalysisSkeleton />}
        
        {analysisResult && (
           <div className="grid md:grid-cols-2 gap-6 items-center">
            <div className="relative w-full max-w-sm mx-auto aspect-square rounded-lg overflow-hidden border">
              {imagePreview && <Image src={imagePreview} alt="Analyzed image" fill objectFit="cover" />}
            </div>
            <div className="space-y-6">
               <div>
                  <h3 className="text-xl font-headline font-semibold">Analysis Results</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                    <ResultCard icon={User} title="Estimated Age" value={analysisResult.age.toString()} />
                    <ResultCard icon={Smile} title="Emotion" value={analysisResult.emotion} />
                    <ResultCard icon={BarChart} title="Confidence" value={`${(analysisResult.confidence * 100).toFixed(1)}%`} />
                  </div>
               </div>
              
              <div>
                <h3 className="text-xl font-headline font-semibold">Recommended Activities</h3>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                    {recommendedActivities.map(activity => (
                      <Button asChild key={activity.url} variant="outline" size="lg" className="justify-start h-auto py-3">
                        <Link href={activity.url}>
                          <activity.icon className="mr-3 h-5 w-5 text-accent" />
                          <span className="text-base">{activity.name}</span>
                        </Link>
                      </Button>
                    ))}
                 </div>
              </div>

              <div className="flex justify-center pt-4">
                 <Button onClick={resetState} variant="outline" size="lg">
                  <Upload className="mr-2" /> Analyze Another
                </Button>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

const AnalysisSkeleton = () => (
  <div className="grid md:grid-cols-2 gap-6 items-center">
    <Skeleton className="w-full max-w-sm mx-auto aspect-square rounded-lg" />
    <div className="space-y-6">
       <div>
        <Skeleton className="h-8 w-48 mb-4" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
       <div>
        <Skeleton className="h-8 w-56 mb-4" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      </div>
      <div className="flex justify-center pt-4">
        <Skeleton className="h-12 w-48" />
      </div>
    </div>
  </div>
);


const ResultCard = ({ icon: Icon, title, value }: { icon: React.ElementType, title: string, value: string }) => (
  <div className="p-4 bg-secondary rounded-lg flex flex-col justify-between">
    <div className="flex items-center gap-2 text-sm font-medium text-secondary-foreground">
      <Icon className="h-4 w-4" />
      <span>{title}</span>
    </div>
    <p className="text-2xl font-bold text-secondary-foreground/90 mt-2 truncate">{value}</p>
  </div>
);
