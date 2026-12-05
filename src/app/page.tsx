import EmotionAnalyzer from "@/components/emotion-analyzer";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import Image from "next/image";

export default function Home() {
  const heroImage = PlaceHolderImages.find(img => img.id === 'hero-family');

  return (
    <div className="flex flex-col items-center">
      <section className="relative w-full h-80 bg-secondary flex items-center justify-center text-center p-4 overflow-hidden">
        {heroImage && (
           <Image
            src={heroImage.imageUrl}
            alt={heroImage.description}
            fill
            className="object-cover opacity-20"
            data-ai-hint={heroImage.imageHint}
            priority
          />
        )}
        <div className="relative z-10 space-y-4">
          <h1 className="text-4xl md:text-5xl font-headline font-bold text-secondary-foreground">
            Welcome to ASD-Assistant
          </h1>
          <p className="text-lg md:text-xl text-secondary-foreground max-w-2xl mx-auto">
            A gentle guide to understanding feelings. Upload a photo to begin.
          </p>
        </div>
      </section>

      <section className="w-full max-w-4xl p-4 md:p-8">
        <EmotionAnalyzer />
      </section>
    </div>
  );
}
