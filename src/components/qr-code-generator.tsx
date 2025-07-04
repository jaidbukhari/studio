
"use client";

import { Camera, Copy, Download, ImageUp, Link, Loader2, Mail, Palette, Phone, RefreshCcw, Share2, Wand2, Wifi } from "lucide-react";
import jsQR from "jsqr";
import { QRCodeCanvas } from "qrcode.react";
import * as React from "react";

import { suggestColors } from "@/ai/flows/suggest-colors-flow";
import { suggestContent } from "@/ai/flows/suggest-content-flow";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

// A small helper component to make color pickers look nicer.
const ColorInput = ({ value, onChange }: { value: string; onChange: (value: string) => void }) => (
    <div className="relative h-10 w-full">
        <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            // Visually hide the input but keep it accessible
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <div 
            className="flex items-center h-full w-full rounded-md border border-input px-3 py-2 text-sm pointer-events-none"
            style={{ backgroundColor: value }}
        >
            <span className="font-mono text-white mix-blend-difference">
                {value.toUpperCase()}
            </span>
        </div>
    </div>
);


export function QRCodeGenerator() {
  const { toast } = useToast();
  const qrCodeRef = React.useRef<HTMLDivElement>(null);

  const [mainTab, setMainTab] = React.useState("create");

  // QR Content State
  const [activeTab, setActiveTab] = React.useState("text");
  const [textContent, setTextContent] = React.useState("https://firebase.google.com/");
  const [emailAddress, setEmailAddress] = React.useState("");
  const [emailSubject, setEmailSubject] = React.useState("");
  const [emailBody, setEmailBody] = React.useState("");
  const [phoneNumber, setPhoneNumber] = React.useState("");
  const [wifiSsid, setWifiSsid] = React.useState("");
  const [wifiPassword, setWifiPassword] = React.useState("");
  const [wifiEncryption, setWifiEncryption] = React.useState("WPA");


  // Customization State
  const [size, setSize] = React.useState(256);
  const [fgColor, setFgColor] = React.useState("#3b0764");
  const [bgColor, setBgColor] = React.useState("#f4effc");
  
  const [bgMode, setBgMode] = React.useState<"solid" | "gradient">("solid");
  const [gradientStart, setGradientStart] = React.useState("#f4effc");
  const [gradientEnd, setGradientEnd] = React.useState("#e2d4f7");
  const [gradientDirection, setGradientDirection] = React.useState("to bottom right");

  const [addText, setAddText] = React.useState(false);
  const [logoText, setLogoText] = React.useState("your QR");
  const [logoTextColor, setLogoTextColor] = React.useState("#ffffff");
  const [logoBgColor, setLogoBgColor] = React.useState("#3b0764");

  // AI State
  const [isAiDialogOpen, setIsAiDialogOpen] = React.useState(false);
  const [aiPrompt, setAiPrompt] = React.useState("");
  const [aiSuggestion, setAiSuggestion] = React.useState("");
  const [isSuggesting, setIsSuggesting] = React.useState(false);

  const [isColorAiDialogOpen, setIsColorAiDialogOpen] = React.useState(false);
  const [colorAiPrompt, setColorAiPrompt] = React.useState("");
  const [aiSuggestedColors, setAiSuggestedColors] = React.useState<{fgColor: string; bgColor: string} | null>(null);
  const [isSuggestingColors, setIsSuggestingColors] = React.useState(false);

  // Scanner State
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [scannedData, setScannedData] = React.useState<string | null>(null);
  const [hasCameraPermission, setHasCameraPermission] = React.useState<boolean | null>(null);

  // QR Code Content Generation
  const generatedContent = React.useMemo(() => {
    switch (activeTab) {
      case 'text':
        return textContent || " ";
      case 'email':
        if (!emailAddress) return " ";
        return `mailto:${emailAddress}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
      case 'phone':
        if (!phoneNumber) return " ";
        return `tel:${phoneNumber}`;
      case 'wifi':
        if (!wifiSsid) return " ";
        return `WIFI:T:${wifiEncryption};S:${wifiSsid};P:${wifiPassword};;`;
      default:
        return " ";
    }
  }, [activeTab, textContent, emailAddress, emailSubject, emailBody, phoneNumber, wifiSsid, wifiPassword, wifiEncryption]);

  const qrKey = React.useMemo(() => {
    return [
      generatedContent, size, fgColor, bgColor, bgMode, gradientStart, gradientEnd, 
      gradientDirection, addText, logoText, logoTextColor, logoBgColor
    ].join('-');
  }, [
    generatedContent, size, fgColor, bgColor, bgMode, gradientStart, gradientEnd, gradientDirection, addText, logoText, logoTextColor, logoBgColor
  ]);
  
  const qrWrapperStyle = React.useMemo(() => {
    if (bgMode === "gradient") {
        return { backgroundImage: `linear-gradient(${gradientDirection}, ${gradientStart}, ${gradientEnd})` };
    }
    return { backgroundColor: bgColor };
  }, [bgMode, gradientDirection, gradientStart, gradientEnd, bgColor]);
  
  const handleAiSuggest = async () => {
    if (!aiPrompt) return;
    setIsSuggesting(true);
    setAiSuggestion("");
    try {
      const suggestion = await suggestContent({ prompt: aiPrompt });
      setAiSuggestion(suggestion);
    } catch (error) {
      console.error("AI suggestion failed:", error);
      toast({
        variant: "destructive",
        title: "AI Suggestion Failed",
        description: "Could not get a suggestion. Please try again.",
      });
    } finally {
      setIsSuggesting(false);
    }
  };

  const handleUseSuggestion = () => {
     switch (activeTab) {
      case 'text':
        setTextContent(aiSuggestion);
        break;
      case 'email':
        setEmailAddress(aiSuggestion);
        break;
      case 'phone':
        setPhoneNumber(aiSuggestion);
        break;
      case 'wifi':
        setWifiSsid(aiSuggestion);
        break;
      default:
        setActiveTab('text');
        setTextContent(aiSuggestion);
    }
    setIsAiDialogOpen(false);
  };

  React.useEffect(() => {
    if (!isAiDialogOpen) {
      setAiPrompt("");
      setAiSuggestion("");
    }
  }, [isAiDialogOpen]);
  
  const handleColorAiSuggest = async () => {
    if (!colorAiPrompt) return;
    setIsSuggestingColors(true);
    setAiSuggestedColors(null);
    try {
      const suggestion = await suggestColors({ prompt: colorAiPrompt });
      setAiSuggestedColors(suggestion);
      setBgMode("solid");
    } catch (error) {
      console.error("AI color suggestion failed:", error);
      toast({
        variant: "destructive",
        title: "AI Suggestion Failed",
        description: "Could not get colors. Please try a different prompt.",
      });
    } finally {
      setIsSuggestingColors(false);
    }
  };

  const handleUseSuggestedColors = () => {
    if (aiSuggestedColors) {
      setFgColor(aiSuggestedColors.fgColor);
      setBgColor(aiSuggestedColors.bgColor);
    }
    setIsColorAiDialogOpen(false);
  };

  React.useEffect(() => {
    if (!isColorAiDialogOpen) {
      setColorAiPrompt("");
      setAiSuggestedColors(null);
    }
  }, [isColorAiDialogOpen]);

  React.useEffect(() => {
    // This effect draws the text overlay on the QR code canvas.
    // It's designed to be smart and avoid making the QR code unscannable.
    const canvas = qrCodeRef.current?.querySelector('canvas');
    if (!addText || !logoText || !canvas) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (ctx) {
      const canvasSize = canvas.width;
      // The logo/text should not cover more than ~30% of the QR code area
      // to ensure scannability with high error correction.
      const maxLogoSize = canvasSize * 0.3;
      
      let fontSize = 20; // Start with a base font size
      ctx.font = `bold ${fontSize}px sans-serif`;
      let textMetrics = ctx.measureText(logoText);

      // Dynamically reduce font size until the text fits within the allowed block.
      while (textMetrics.width > maxLogoSize && fontSize > 8) {
          fontSize--;
          ctx.font = `bold ${fontSize}px sans-serif`;
          textMetrics = ctx.measureText(logoText);
      }

      const padding = 5;
      const textWidth = textMetrics.width;
      const textHeight = fontSize; // Approximate height

      const rectWidth = textWidth + padding * 2;
      const rectHeight = textHeight + padding * 2;
      
      const centerX = canvasSize / 2;
      const centerY = canvasSize / 2;
      
      const rectX = centerX - rectWidth / 2;
      const rectY = centerY - rectHeight / 2;
      
      // Draw a rounded rectangle behind the text for better visibility.
      ctx.fillStyle = logoBgColor;
      ctx.beginPath();
      // The `roundRect` function is well-supported in modern browsers.
      if (ctx.roundRect) {
        ctx.roundRect(rectX, rectY, rectWidth, rectHeight, 4);
      } else {
        // Fallback for older browsers
        ctx.rect(rectX, rectY, rectWidth, rectHeight);
      }
      ctx.fill();
      
      // Draw the text on top.
      ctx.fillStyle = logoTextColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(logoText, centerX, centerY);
    }
  }, [qrKey, addText, logoText, logoTextColor, logoBgColor]);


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
  }, [toast]);
  
  const handleShare = React.useCallback(async () => {
    const canvas = qrCodeRef.current?.querySelector("canvas");
    if (canvas && navigator.share) {
      canvas.toBlob(async (blob) => {
        if (blob) {
          const file = new File([blob], "qrcode.png", { type: "image/png" });
          try {
            await navigator.share({
              title: "your QR",
              text: `Check out this QR code I made!`,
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
  }, [toast]);

  // Scanner Logic
  React.useEffect(() => {
    // This effect manages the camera stream.
    // It starts the camera when the user switches to the 'scan' tab and stops it otherwise.
    if (mainTab === 'scan' && !scannedData) {
      let isCancelled = false;
      const getCameraPermission = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
          if (!isCancelled) {
            setHasCameraPermission(true);
            if (videoRef.current) {
              videoRef.current.srcObject = stream;
            }
          }
        } catch (error) {
          if (!isCancelled) {
            console.error('Error accessing camera:', error);
            setHasCameraPermission(false);
            toast({
              variant: 'destructive',
              title: 'Camera Access Denied',
              description: 'Please enable camera permissions in your browser settings to use this app.',
            });
          }
        }
      };
      getCameraPermission();
      
      return () => {
        isCancelled = true;
        if (videoRef.current?.srcObject) {
          (videoRef.current.srcObject as MediaStream).getTracks().forEach(track => track.stop());
          videoRef.current.srcObject = null;
        }
      };
    } else {
      // Ensure camera is off if not on scan tab or if data is scanned
       if (videoRef.current?.srcObject) {
          (videoRef.current.srcObject as MediaStream).getTracks().forEach(track => track.stop());
          videoRef.current.srcObject = null;
        }
    }
  }, [mainTab, scannedData, toast]);

  React.useEffect(() => {
    // This effect manages the scanning loop.
    // It runs when the camera is active and continuously checks for QR codes.
    if (mainTab !== 'scan' || !hasCameraPermission || scannedData) {
      return;
    }

    let animationFrameId: number;
    const tick = () => {
      if (videoRef.current?.readyState === videoRef.current.HAVE_ENOUGH_DATA && canvasRef.current) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');

        if (ctx) {
          canvas.height = video.videoHeight;
          canvas.width = video.videoWidth;
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          try {
            const code = jsQR(imageData.data, imageData.width, imageData.height, {
              inversionAttempts: "dontInvert",
            });
            if (code?.data) {
              setScannedData(code.data);
            }
          } catch(e) {
            // jsQR can throw errors, we don't want to crash the app
            console.error(e);
          }
        }
      }
      animationFrameId = requestAnimationFrame(tick);
    };

    animationFrameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [mainTab, hasCameraPermission, scannedData]);

  const handleCopyScannedData = React.useCallback(() => {
    if (scannedData) {
        navigator.clipboard.writeText(scannedData);
        toast({ title: "Copied!", description: "Scanned data copied to clipboard." });
    }
  }, [scannedData, toast]);

  const handleRescan = () => {
    setScannedData(null);
  };

  const handleGalleryScanClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const imageUrl = e.target?.result as string;
      if (!imageUrl) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not read file.' });
        return;
      }

      const img = new Image();
      img.onload = () => {
        if (canvasRef.current) {
          const canvas = canvasRef.current;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            canvas.width = img.width;
            canvas.height = img.height;
            ctx.drawImage(img, 0, 0, img.width, img.height);
            const imageData = ctx.getImageData(0, 0, img.width, img.height);
            const code = jsQR(imageData.data, imageData.width, imageData.height, {
              inversionAttempts: 'dontInvert',
            });
            if (code?.data) {
              setScannedData(code.data);
            } else {
              toast({
                variant: 'destructive',
                title: 'No QR Code Found',
                description: 'Could not find a QR code in the selected image.',
              });
            }
          }
        }
      };
      img.onerror = () => {
        toast({ variant: 'destructive', title: 'Error', description: 'The selected file is not a valid image.' });
      };
      img.src = imageUrl;
    };
    reader.onerror = () => {
        toast({ variant: 'destructive', title: 'Error', description: 'Failed to read the file.' });
    }
    reader.readAsDataURL(file);

    if (event.target) {
      event.target.value = '';
    }
  };


  const showQr = generatedContent.trim().length > 0;

  return (
     <Tabs value={mainTab} onValueChange={(tab) => { setMainTab(tab); setScannedData(null); setHasCameraPermission(null); }} className="w-full">
        <div className="flex justify-center mb-6">
            <TabsList className="grid w-full max-w-md grid-cols-2">
              <TabsTrigger value="create"><Wand2/>Create</TabsTrigger>
              <TabsTrigger value="scan"><Camera/>Scan</TabsTrigger>
            </TabsList>
        </div>

        <TabsContent value="create">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
              <Card className="lg:col-span-3">
                    <CardHeader>
                      <CardTitle>Create Your QR Code</CardTitle>
                      <CardDescription>
                        Enter your content and customize the design. Your QR code will update automatically.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4">
                          <TabsTrigger value="text"><Link/>Text/URL</TabsTrigger>
                          <TabsTrigger value="email"><Mail/>Email</TabsTrigger>
                          <TabsTrigger value="phone"><Phone/>Phone</TabsTrigger>
                          <TabsTrigger value="wifi"><Wifi/>Wi-Fi</TabsTrigger>
                        </TabsList>
                        
                        <TabsContent value="text" className="pt-4 space-y-4">
                          <div className="space-y-2">
                              <div className="flex justify-between items-center">
                                  <Label htmlFor="text-content">Content (URL, text, etc.)</Label>
                                  <Dialog open={isAiDialogOpen} onOpenChange={setIsAiDialogOpen}>
                                    <DialogTrigger asChild>
                                      <Button variant="ghost" size="sm" className="text-sm">
                                        <Wand2 />
                                        Suggest with AI
                                      </Button>
                                    </DialogTrigger>
                                    <DialogContent className="sm:max-w-[425px]">
                                      <DialogHeader>
                                        <DialogTitle>Suggest Content with AI</DialogTitle>
                                        <DialogDescription>
                                          Describe what you want your QR code to be for, and we'll suggest some content.
                                        </DialogDescription>
                                      </DialogHeader>
                                      <div className="grid gap-4 py-4">
                                        <Textarea
                                          id="ai-prompt"
                                          placeholder="e.g., A link to my personal portfolio website"
                                          value={aiPrompt}
                                          onChange={(e) => setAiPrompt(e.target.value)}
                                          className="col-span-3"
                                        />
                                      </div>
                                      {aiSuggestion && (
                                        <Card>
                                          <CardHeader className="p-4">
                                            <CardTitle className="text-base">Suggested Content</CardTitle>
                                          </CardHeader>
                                          <CardContent className="p-4 pt-0">
                                            <p className="text-sm bg-muted p-3 rounded-md break-all">{aiSuggestion}</p>
                                          </CardContent>
                                        </Card>
                                      )}
                                      <DialogFooter>
                                        {aiSuggestion ? (
                                          <Button onClick={handleUseSuggestion} className="w-full">Use this suggestion</Button>
                                        ) : (
                                          <Button onClick={handleAiSuggest} disabled={isSuggesting || !aiPrompt} className="w-full">
                                            {isSuggesting && <Loader2 className="animate-spin" />}
                                            Generate Suggestion
                                          </Button>
                                        )}
                                      </DialogFooter>
                                    </DialogContent>
                                  </Dialog>
                              </div>
                              <Input id="text-content" placeholder="e.g., https://example.com" value={textContent} onChange={(e) => setTextContent(e.target.value)} />
                          </div>
                        </TabsContent>

                        <TabsContent value="email" className="pt-4 space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="email-address">Email Address</Label>
                                <Input id="email-address" type="email" placeholder="e.g., you@example.com" value={emailAddress} onChange={(e) => setEmailAddress(e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="email-subject">Subject</Label>
                                <Input id="email-subject" placeholder="e.g., Inquiry from QR Code" value={emailSubject} onChange={(e) => setEmailSubject(e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="email-body">Message</Label>
                                <Textarea id="email-body" placeholder="e.g., Hello, I scanned your QR code and..." value={emailBody} onChange={(e) => setEmailBody(e.target.value)} />
                            </div>
                        </TabsContent>
                        
                        <TabsContent value="phone" className="pt-4 space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="phone-number">Phone Number</Label>
                                <Input id="phone-number" type="tel" placeholder="e.g., +1234567890" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} />
                            </div>
                        </TabsContent>
                        
                        <TabsContent value="wifi" className="pt-4 space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="wifi-ssid">Network Name (SSID)</Label>
                                <Input id="wifi-ssid" placeholder="e.g., MyHomeNetwork" value={wifiSsid} onChange={(e) => setWifiSsid(e.target.value)} />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="wifi-password">Password</Label>
                                    <Input id="wifi-password" type="password" placeholder="e.g., s3cr3tp@ssw0rd" value={wifiPassword} onChange={(e) => setWifiPassword(e.target.value)} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="wifi-encryption">Encryption</Label>
                                    <Select value={wifiEncryption} onValueChange={setWifiEncryption}>
                                        <SelectTrigger id="wifi-encryption">
                                            <SelectValue placeholder="Select encryption" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="WPA">WPA/WPA2</SelectItem>
                                            <SelectItem value="WEP">WEP</SelectItem>
                                            <SelectItem value="nopass">None</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </TabsContent>
                      </Tabs>

                      <Separator />

                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <Label className="flex items-center gap-2"><Palette/> Customization</Label>
                            <Dialog open={isColorAiDialogOpen} onOpenChange={setIsColorAiDialogOpen}>
                                <DialogTrigger asChild>
                                <Button variant="ghost" size="sm" className="text-sm">
                                    <Wand2 />
                                    Suggest Colors
                                </Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-[425px]">
                                <DialogHeader>
                                    <DialogTitle>Suggest Colors with AI</DialogTitle>
                                    <DialogDescription>
                                        Describe a theme, and we'll suggest a color palette for your QR code.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <Textarea
                                    id="color-ai-prompt"
                                    placeholder='e.g., "playful and vibrant" or "elegant dark mode"'
                                    value={colorAiPrompt}
                                    onChange={(e) => setColorAiPrompt(e.target.value)}
                                    className="col-span-3"
                                    />
                                </div>
                                {aiSuggestedColors && (
                                    <Card>
                                    <CardHeader className="p-4">
                                        <CardTitle className="text-base">Suggested Palette</CardTitle>
                                    </CardHeader>
                                    <CardContent className="p-4 pt-0 flex gap-4">
                                        <div className="flex-1 text-center">
                                            <div className="w-full h-16 rounded-md border" style={{ backgroundColor: aiSuggestedColors.fgColor }}></div>
                                            <p className="text-sm mt-2 font-mono">{aiSuggestedColors.fgColor.toUpperCase()}</p>
                                            <p className="text-xs text-muted-foreground">Foreground</p>
                                        </div>
                                        <div className="flex-1 text-center">
                                            <div className="w-full h-16 rounded-md border" style={{ backgroundColor: aiSuggestedColors.bgColor }}></div>
                                            <p className="text-sm mt-2 font-mono">{aiSuggestedColors.bgColor.toUpperCase()}</p>
                                            <p className="text-xs text-muted-foreground">Background</p>
                                        </div>
                                    </CardContent>
                                    </Card>
                                )}
                                <DialogFooter>
                                    {aiSuggestedColors ? (
                                    <Button onClick={handleUseSuggestedColors} className="w-full">Use these colors</Button>
                                    ) : (
                                    <Button onClick={handleColorAiSuggest} disabled={isSuggestingColors || !colorAiPrompt} className="w-full">
                                        {isSuggestingColors && <Loader2 className="animate-spin" />}
                                        Generate Colors
                                    </Button>
                                    )}
                                </DialogFooter>
                                </DialogContent>
                            </Dialog>
                        </div>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label>Size ({size}px)</Label>
                                <Slider
                                defaultValue={[size]}
                                max={1024}
                                min={64}
                                step={8}
                                onValueChange={(value) => setSize(value[0])}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Foreground Color</Label>
                                <ColorInput value={fgColor} onChange={setFgColor} />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>Background</Label>
                            <Tabs value={bgMode} onValueChange={(value) => setBgMode(value as "solid" | "gradient")} className="w-full">
                                <TabsList className="grid w-full grid-cols-2">
                                    <TabsTrigger value="solid">Solid</TabsTrigger>
                                    <TabsTrigger value="gradient">Gradient</TabsTrigger>
                                </TabsList>
                                <TabsContent value="solid" className="pt-4">
                                    <div className="space-y-2">
                                        <Label>Background Color</Label>
                                        <ColorInput value={bgColor} onChange={setBgColor} />
                                    </div>
                                </TabsContent>
                                <TabsContent value="gradient" className="pt-4 space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label>From</Label>
                                            <ColorInput value={gradientStart} onChange={setGradientStart} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>To</Label>
                                            <ColorInput value={gradientEnd} onChange={setGradientEnd} />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Direction</Label>
                                        <Select value={gradientDirection} onValueChange={setGradientDirection}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select a direction" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="to bottom">To Bottom</SelectItem>
                                                <SelectItem value="to top">To Top</SelectItem>
                                                <SelectItem value="to left">To Left</SelectItem>
                                                <SelectItem value="to right">To Right</SelectItem>
                                                <SelectItem value="to bottom right">To Bottom Right</SelectItem>
                                                <SelectItem value="to bottom left">To Bottom Left</SelectItem>
                                                <SelectItem value="to top right">To Top Right</SelectItem>
                                                <SelectItem value="to top left">To Top Left</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </TabsContent>
                            </Tabs>
                        </div>

                        <Separator />

                        <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <Label className="flex items-center gap-2">Logo Text</Label>
                            <Switch checked={addText} onCheckedChange={setAddText} />
                        </div>
                        {addText && (
                            <div className="space-y-4 rounded-md border p-4">
                            <div className="space-y-2">
                                <Label>Text</Label>
                                <Input
                                value={logoText}
                                onChange={(e) => setLogoText(e.target.value)}
                                placeholder="e.g., Your Brand"
                                maxLength={20}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                <Label>Text Color</Label>
                                <ColorInput value={logoTextColor} onChange={setLogoTextColor} />
                                </div>
                                <div className="space-y-2">
                                <Label>Background Color</Label>
                                <ColorInput value={logoBgColor} onChange={setLogoBgColor} />
                                </div>
                            </div>
                            </div>
                        )}
                        </div>
                      </div>
                    </CardContent>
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
                    {showQr ? (
                        <div ref={qrCodeRef} className="p-4 rounded-lg shadow-inner border" style={qrWrapperStyle} data-ai-hint="qr code">
                            <QRCodeCanvas
                            key={qrKey}
                            value={generatedContent}
                            size={size}
                            bgColor={bgMode === 'gradient' ? 'transparent' : bgColor}
                            fgColor={fgColor}
                            level={"H"}
                            includeMargin={true}
                            />
                        </div>
                    ) : (
                        <div className="w-full aspect-square flex items-center justify-center bg-muted/50 rounded-lg">
                            <div className="text-center text-muted-foreground">
                                <p>Enter content to generate</p>
                                <p>your QR code</p>
                            </div>
                        </div>
                    )}
                    </CardContent>
                    <CardFooter className="flex-col sm:flex-row gap-2">
                    <Button onClick={handleDownload} variant="secondary" className="w-full" disabled={!showQr}>
                        <Download/>
                        Download
                    </Button>
                    <Button onClick={handleShare} variant="secondary" className="w-full" disabled={!showQr}>
                        <Share2/>
                        Share
                    </Button>
                    </CardFooter>
                </Card>
              </div>
            </div>
        </TabsContent>

        <TabsContent value="scan">
            <Card className="max-w-3xl mx-auto">
                <CardHeader>
                    <CardTitle>Scan QR Code</CardTitle>
                    <CardDescription>Point your camera at a QR code to scan it, or upload an image.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col items-center gap-4">
                        {hasCameraPermission === false && !scannedData && (
                            <Alert variant="destructive" className="w-full">
                                <AlertTitle>Camera Access Denied</AlertTitle>
                                <AlertDescription>
                                    Please enable camera permissions to use the live scanner, or upload an image.
                                </AlertDescription>
                            </Alert>
                        )}

                        {scannedData ? (
                            <div className="w-full text-center space-y-4">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Scan Successful!</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-lg font-mono break-all bg-muted p-4 rounded-md">{scannedData}</p>
                                    </CardContent>
                                    <CardFooter className="flex-col sm:flex-row gap-2">
                                        <Button onClick={handleCopyScannedData} className="w-full">
                                            <Copy /> Copy
                                        </Button>
                                        <Button onClick={handleRescan} variant="secondary" className="w-full">
                                            <RefreshCcw /> Scan Again
                                        </Button>
                                    </CardFooter>
                                </Card>
                            </div>
                        ) : (
                             <div className="w-full flex flex-col items-center gap-4">
                                <div className="w-full max-w-md relative aspect-video overflow-hidden rounded-md bg-muted">
                                    <video ref={videoRef} className="w-full h-full object-cover" autoPlay playsInline muted />
                                    {hasCameraPermission === true &&
                                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                            <div className="w-60 h-60 border-4 border-white/50 rounded-lg shadow-[0_0_0_9999px_rgba(0,0,0,0.5)]" />
                                        </div>
                                    }
                                    {hasCameraPermission === null && (
                                        <div className="absolute inset-0 flex items-center justify-center bg-background/80">
                                            <Loader2 className="animate-spin text-primary" size={48} />
                                        </div>
                                    )}
                                </div>
                                
                                <div className="w-full max-w-md flex flex-col items-center gap-2">
                                    <div className="flex items-center gap-2 w-full">
                                        <Separator className="flex-1" />
                                        <span className="text-xs text-muted-foreground">OR</span>
                                        <Separator className="flex-1" />
                                    </div>
                                    <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
                                    <Button onClick={handleGalleryScanClick} variant="secondary" className="w-full">
                                        <ImageUp />
                                        Scan from Image
                                    </Button>
                                </div>
                            </div>
                        )}
                        <canvas ref={canvasRef} className="hidden" />
                    </div>
                </CardContent>
            </Card>
        </TabsContent>
    </Tabs>
  );
}
