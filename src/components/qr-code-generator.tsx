"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Download, Palette, Share2, Wand2 } from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import * as React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const qrFormSchema = z.object({
  content: z.string().min(1, { message: "Content cannot be empty." }).url({ message: "Please enter a valid URL." }),
});

export function QRCodeGenerator() {
  const { toast } = useToast();
  const qrCodeRef = React.useRef<HTMLDivElement>(null);

  const [size, setSize] = React.useState(256);
  const [fgColor, setFgColor] = React.useState("#0d2447");
  const [bgColor, setBgColor] = React.useState("#f2f8ff");
  
  const [generatedContent, setGeneratedContent] = React.useState("https://firebase.google.com/");
  const [showQr, setShowQr] = React.useState(true);

  const form = useForm<z.infer<typeof qrFormSchema>>({
    resolver: zodResolver(qrFormSchema),
    defaultValues: {
      content: "https://firebase.google.com/",
    },
  });

  function onSubmit(values: z.infer<typeof qrFormSchema>) {
    setGeneratedContent(values.content);
    if (!showQr) {
      setShowQr(true);
    }
    toast({
      title: "QR Code Generated!",
      description: "Your new QR code is ready.",
    });
  }

  const handleDownload = React.useCallback(() => {
    const canvas = qrCodeRef.current?.querySelector("canvas");
    if (canvas) {
      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = "qrcode.png";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast({ title: "Success", description: "QR Code downloaded." });
    } else {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not download QR Code.",
      });
    }
  }, []);
  
  const handleShare = React.useCallback(async () => {
    const canvas = qrCodeRef.current?.querySelector("canvas");
    if (canvas && navigator.share) {
      canvas.toBlob(async (blob) => {
        if (blob) {
          const file = new File([blob], "qrcode.png", { type: "image/png" });
          try {
            await navigator.share({
              title: "QRCode Swift",
              text: `Check out this QR code for: ${generatedContent}`,
              files: [file],
            });
            toast({ title: "Success", description: "QR Code shared." });
          } catch (error) {
             if ((error as Error).name !== 'AbortError') {
                toast({
                    variant: "destructive",
                    title: "Error Sharing",
                    description: "There was an error trying to share your QR Code.",
                });
            }
          }
        }
      }, "image/png");
    } else {
       toast({
        variant: "destructive",
        title: "Unsupported",
        description: "Web Share API is not supported in your browser.",
      });
    }
  }, [generatedContent, toast]);

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
      <Card className="lg:col-span-3">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wand2 className="text-primary" />
                Create Your QR Code
              </CardTitle>
              <CardDescription>
                Enter your content and customize the design.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Content (URL, text, etc.)</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., https://example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="space-y-4">
                 <Label className="flex items-center gap-2"><Palette/> Customization</Label>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <FormItem>
                        <FormLabel>Size ({size}px)</FormLabel>
                        <Slider
                        defaultValue={[size]}
                        max={1024}
                        min={64}
                        step={8}
                        onValueChange={(value) => setSize(value[0])}
                        />
                    </FormItem>
                    <FormItem>
                        <FormLabel>Color</FormLabel>
                         <div className="relative flex items-center">
                            <Input type="color" value={fgColor} onChange={(e) => setFgColor(e.target.value)} className="w-full p-0 h-10 border-none" />
                        </div>
                    </FormItem>
                    <FormItem>
                        <FormLabel>Background</FormLabel>
                        <div className="relative flex items-center">
                            <Input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-full p-0 h-10 border-none" />
                        </div>
                    </FormItem>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full">
                Generate QR Code
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      <div className={cn("lg:col-span-2 transition-all duration-500", showQr ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none")}>
        <Card className="sticky top-8">
            <CardHeader>
              <CardTitle>Your QR Code</CardTitle>
              <CardDescription>
                Ready to be scanned, downloaded, or shared.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-center p-6">
              <div ref={qrCodeRef} className="p-4 bg-white rounded-lg shadow-inner border" data-ai-hint="qr code">
                  <QRCodeCanvas
                    value={generatedContent}
                    size={size}
                    bgColor={bgColor}
                    fgColor={fgColor}
                    level={"H"}
                    includeMargin={true}
                  />
              </div>
            </CardContent>
            <CardFooter className="flex-col sm:flex-row gap-2">
              <Button onClick={handleDownload} variant="secondary" className="w-full">
                <Download/>
                Download
              </Button>
              <Button onClick={handleShare} variant="secondary" className="w-full">
                <Share2/>
                Share
              </Button>
            </CardFooter>
        </Card>
      </div>
    </div>
  );
}
