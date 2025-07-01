import { QRCodeGenerator } from '@/components/qr-code-generator';
import { Toaster } from "@/components/ui/toaster"

export default function Home() {
  return (
    <div className="dark">
      <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 sm:p-8">
        <div className="w-full max-w-6xl">
          <header className="mb-8 text-center md:mb-12">
            <h1 className="font-headline text-4xl font-bold text-primary sm:text-5xl md:text-6xl">
              QRCode Swift
            </h1>
            <p className="mt-2 text-lg text-muted-foreground sm:mt-3 sm:text-xl">
              Generate, customize, and share QR codes instantly.
            </p>
          </header>
          <QRCodeGenerator />
        </div>
        <Toaster />
      </main>
    </div>
  );
}
