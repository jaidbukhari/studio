
"use client";

import { Download, Link, Loader2, Mail, Palette, Phone, Share2, Wand2, Wifi } from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import * as React from "react";

import { suggestColors } from "@/ai/flows/suggest-colors-flow";
import { suggestContent } from "@/ai/flows/suggest-content-flow";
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

export function QRCodeGenerator() {
  const { toast } = useToast();
  const qrCodeRef = React.useRef<HTMLDivElement>(null);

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
  const [logoText, setLogoText] = React.useState("");
  const [logoTextColor, setLogoTextColor] = React.useState("#000000");
  const [logoBgColor, setLogoBgColor] = React.useState("#ffffff");

  const [generatedContent, setGeneratedContent] = React.useState(textContent);
  const [showQr, setShowQr] = React.useState(true);

  // AI State
  const [isAiDialogOpen, setIsAiDialogOpen] = React.useState(false);
  const [aiPrompt, setAiPrompt] = React.useState("");
  const [aiSuggestion, setAiSuggestion] = React.useState("");
  const [isSuggesting, setIsSuggesting] = React.useState(false);

  const [isColorAiDialogOpen, setIsColorAiDialogOpen] = React.useState(false);
  const [colorAiPrompt, setColorAiPrompt] = React.useState("");
  const [aiSuggestedColors, setAiSuggestedColors] = React.useState<{fgColor: string; bgColor: string} | null>(null);
  const [isSuggestingColors, setIsSuggestingColors] = React.useState(false);


  const qrKey = React.useMemo(() => {
    return [
      generatedContent,
      size,
      fgColor,
      bgColor,
      bgMode,
      gradientStart,
      gradientEnd,
      gradientDirection,
      addText,
      logoText,
      logoTextColor,
      logoBgColor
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

  const handleGenerate = () => {
    let content = "";
    switch (activeTab) {
      case 'text':
        if (!textContent) {
          toast({ variant: "destructive", title: "Error", description: "Content cannot be empty." });
          return;
        }
        content = textContent;
        break;
      case 'email':
        if (!emailAddress) {
          toast({ variant: "destructive", title: "Error", description: "Email address cannot be empty." });
          return;
        }
        content = `mailto:${emailAddress}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
        break;
      case 'phone':
        if (!phoneNumber) {
          toast({ variant: "destructive", title: "Error", description: "Phone number cannot be empty." });
          return;
        }
        content = `tel:${phoneNumber}`;
        break;
      case 'wifi':
        if (!wifiSsid) {
          toast({ variant: "destructive", title: "Error", description: "Network name (SSID) cannot be empty." });
          return;
        }
        content = `WIFI:T:${wifiEncryption};S:${wifiSsid};P:${wifiPassword};;`;
        break;
      default:
        return;
    }
    setGeneratedContent(content);
    if (!showQr) {
      setShowQr(true);
    }
    toast({
      title: "QR Code Generated!",
      description: "Your new QR code is ready.",
    });
  };
  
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
    if (activeTab === 'text') {
        setTextContent(aiSuggestion);
    } else {
        // A simple way to handle this for now is to switch to text tab and apply it there.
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
    const canvas = qrCodeRef.current?.querySelector("canvas");
    if (!canvas || !showQr) return;

    if (addText && logoText) {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        // This is a re-render dependent on the key, so we clear previous drawings
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // We need to re-draw the QR code if we cleared the canvas
        const tempCanvas = document.createElement('canvas');
        const qrCodeForDrawing = new QRCodeCanvas({
            value: generatedContent,
            size: size,
            bgColor: bgMode === 'gradient' ? 'transparent' : bgColor,
            fgColor: fgColor,
            level: "H",
            includeMargin: true
        });
        const qrCanvas = qrCodeForDrawing.render(tempCanvas);
        ctx.drawImage(qrCanvas, 0, 0);


        const dpr = window.devicePixelRatio || 1;
        const fontSize = 16 * dpr;
        const padding = 5 * dpr;
        ctx.font = `bold ${fontSize}px sans-serif`;

        const textMetrics = ctx.measureText(logoText);
        const textWidth = textMetrics.width;
        const textHeight = fontSize;

        const rectWidth = textWidth + padding * 2;
        const rectHeight = textHeight + padding;
        
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        
        const rectX = centerX - rectWidth / 2;
        const rectY = centerY - rectHeight / 2;
        
        ctx.fillStyle = logoBgColor;
        ctx.fillRect(rectX, rectY, rectWidth, rectHeight);
        
        ctx.fillStyle = logoTextColor;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(logoText, centerX, centerY);
      }
    }
  }, [qrKey, addText, logoText, logoTextColor, logoBgColor, showQr, generatedContent, size, bgColor, fgColor, bgMode]);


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
              title: "your QR",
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

              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-4">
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
                                      <p className="text-sm mt-2 font-mono">{aiSuggestedColors.fgColor}</p>
                                      <p className="text-xs text-muted-foreground">Foreground</p>
                                  </div>
                                  <div className="flex-1 text-center">
                                      <div className="w-full h-16 rounded-md border" style={{ backgroundColor: aiSuggestedColors.bgColor }}></div>
                                      <p className="text-sm mt-2 font-mono">{aiSuggestedColors.bgColor}</p>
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
                         <div className="relative flex items-center">
                            <Input type="color" value={fgColor} onChange={(e) => setFgColor(e.target.value)} className="w-full p-0 h-10 border-none cursor-pointer" />
                        </div>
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
                                <div className="relative flex items-center">
                                    <Input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-full p-0 h-10 border-none cursor-pointer" />
                                </div>
                            </div>
                        </TabsContent>
                        <TabsContent value="gradient" className="pt-4 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>From</Label>
                                     <Input type="color" value={gradientStart} onChange={(e) => setGradientStart(e.target.value)} className="w-full p-0 h-10 border-none cursor-pointer" />
                                </div>
                                 <div className="space-y-2">
                                    <Label>To</Label>
                                     <Input type="color" value={gradientEnd} onChange={(e) => setGradientEnd(e.target.value)} className="w-full p-0 h-10 border-none cursor-pointer" />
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
                    <Label>Logo Text</Label>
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
                          <Input
                            type="color"
                            value={logoTextColor}
                            onChange={(e) => setLogoTextColor(e.target.value)}
                            className="w-full p-0 h-10 border-none cursor-pointer"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Background Color</Label>
                          <Input
                            type="color"
                            value={logoBgColor}
                            onChange={(e) => setLogoBgColor(e.target.value)}
                            className="w-full p-0 h-10 border-none cursor-pointer"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={handleGenerate} className="w-full">
                Generate QR Code
              </Button>
            </CardFooter>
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
