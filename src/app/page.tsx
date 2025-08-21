import { QRCodeGenerator } from '@/components/qr-code-generator';
import { Toaster } from "@/components/ui/toaster"
import { ModeToggle } from "@/components/mode-toggle";

export default function Home() {
  return (
    <div className="relative">
       <div className="absolute top-4 right-4 z-10">
          <ModeToggle />
        </div>
      <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 sm:p-8">
        <div className="w-full max-w-6xl">
          <header className="mb-8 text-center md:mb-12">
            <h1 className="font-headline text-4xl font-bold sm:text-5xl md:text-6xl text-gradient">
              QR COAD SWIFT
            </h1>
            <p className="mt-2 text-lg text-muted-foreground sm:mt-3 sm:text-xl">
              Generate and Scan QR Codes Effortlessly. Created by Jaid Bukhari.
            </p>
          </header>
          <QRCodeGenerator />
        </div>
        <Toaster />
      </main>
    </div>
  );
}
