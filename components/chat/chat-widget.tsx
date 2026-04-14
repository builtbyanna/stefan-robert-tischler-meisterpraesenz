"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { siteConfig } from "@/lib/config";
import {
  MessageCircle,
  X,
  Send,
  Phone,
  Sparkles,
  Clock,
  Camera,
  CheckCircle2,
  ArrowLeft,
  ChevronRight,
  Zap,
  MessageSquare,
} from "lucide-react";
import { QRUpload } from "./qr-upload";

// ============================================================
// TYPES
// ============================================================

type FunnelStep = "greeting" | "service" | "urgency" | "contact" | "photo" | "whatsapp_consent" | "complete";
type WidgetVariant = "glass" | "solid" | "minimal";

interface Message {
  id: string;
  type: "bot" | "user" | "options";
  content: string;
  options?: { label: string; value: string; icon?: React.ReactNode; description?: string }[];
  timestamp: Date;
}

interface LeadData {
  service?: string;
  urgency?: string;
  name?: string;
  phone?: string;
  email?: string;
  message?: string;
  whatsappConsent?: boolean;
  photoUploaded?: boolean;
  photos?: string[];
  // Neue Felder
  address?: string;
  postalCode?: string;
  city?: string;
  problemDescription?: string;
  desiredDate?: string;
  desiredTimeSlot?: string;
  propertyType?: string;
  whatsappNumber?: string;
  preferredContactMethod?: string;
}

// ============================================================
// VARIANT CONFIG
// ============================================================

const variantStyles: Record<WidgetVariant, {
  wrapper: string;
  header: string;
  headerText: string;
  headerSubtext: string;
  messageBg: string;
  botBubble: string;
  userBubble: string;
  inputArea: string;
  inputField: string;
  optionBtn: string;
  optionBtnActive: string;
  toggleBtn: string;
  notification: string;
}> = {
  glass: {
    wrapper: "glass shadow-2xl shadow-black/20 rounded-3xl border-0 overflow-hidden",
    header: "bg-primary/90 backdrop-blur-xl border-b border-white/20",
    headerText: "text-white font-bold",
    headerSubtext: "text-white/70",
    messageBg: "bg-white/40 backdrop-blur-sm",
    botBubble: "glass rounded-2xl rounded-bl-md shadow-sm",
    userBubble: "bg-primary/90 backdrop-blur-sm text-white rounded-2xl rounded-br-md",
    inputArea: "glass border-t border-white/20",
    inputField: "bg-white/50 border-white/30 backdrop-blur-sm rounded-xl focus-within:bg-white/70",
    optionBtn: "glass border-white/30 text-foreground hover:bg-primary/10 hover:border-primary/40 rounded-xl transition-all duration-200",
    optionBtnActive: "bg-primary/90 backdrop-blur-sm text-white border-transparent rounded-xl",
    toggleBtn: "bg-primary/90 backdrop-blur-xl shadow-lg shadow-primary/40 border border-white/20",
    notification: "glass shadow-xl shadow-black/15 rounded-2xl border border-white/30",
  },
  solid: {
    wrapper: "bg-card shadow-2xl shadow-black/15 rounded-2xl border border-border overflow-hidden",
    header: "bg-primary border-b border-primary/20",
    headerText: "text-primary-foreground font-bold",
    headerSubtext: "text-primary-foreground/70",
    messageBg: "bg-muted/40",
    botBubble: "bg-card rounded-2xl rounded-bl-md border border-border shadow-sm",
    userBubble: "bg-primary text-primary-foreground rounded-2xl rounded-br-md",
    inputArea: "bg-card border-t border-border",
    inputField: "bg-muted border-0 rounded-xl",
    optionBtn: "bg-card border border-border text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary rounded-xl transition-all duration-200",
    optionBtnActive: "bg-primary text-primary-foreground border-primary rounded-xl",
    toggleBtn: "bg-primary shadow-lg shadow-primary/30",
    notification: "bg-card shadow-xl border border-border rounded-2xl",
  },
  minimal: {
    wrapper: "bg-background shadow-2xl shadow-black/10 rounded-2xl border border-border/80 overflow-hidden",
    header: "bg-foreground border-b border-border",
    headerText: "text-background font-bold",
    headerSubtext: "text-background/60",
    messageBg: "bg-muted/20",
    botBubble: "bg-muted rounded-2xl rounded-bl-md",
    userBubble: "bg-foreground text-background rounded-2xl rounded-br-md",
    inputArea: "bg-background border-t border-border",
    inputField: "bg-muted/60 border-0 rounded-xl",
    optionBtn: "bg-background border border-border/60 text-foreground hover:border-foreground hover:bg-foreground/5 rounded-xl transition-all duration-200",
    optionBtnActive: "bg-foreground text-background border-foreground rounded-xl",
    toggleBtn: "bg-foreground shadow-lg shadow-black/20",
    notification: "bg-background shadow-xl border border-border/70 rounded-2xl",
  },
};

// ============================================================
// MAIN COMPONENT
// ============================================================

interface ChatWidgetProps {
  variant?: WidgetVariant;
}

export function ChatWidget({ variant = "solid" }: ChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [currentStep, setCurrentStep] = useState<FunnelStep>("greeting");
  const [leadData, setLeadData] = useState<LeadData>({});
  const [isTyping, setIsTyping] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [isMobileExpanded, setIsMobileExpanded] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [showQRUpload, setShowQRUpload] = useState(false);
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  // Used to pass pre-selected service from service cards into the greeting init
  const preSelectedServiceRef = useRef<string | null>(null);
  // Ref-flag so handleOptionSelect (memoized) can read it without stale closure
  const servicePreSelectedRef = useRef(false);
  const styles = variantStyles[variant];

  // Notification trigger
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!isOpen) setShowNotification(true);
    }, 6000);
    return () => clearTimeout(timer);
  }, [isOpen]);

  // Listen for "open-chat" events dispatched by service cards
  useEffect(() => {
    const handler = (e: Event) => {
      const service = (e as CustomEvent<{ service?: string }>).detail?.service ?? null;
      preSelectedServiceRef.current = service;
      servicePreSelectedRef.current = !!service;
      // Reset conversation state so init effect re-runs cleanly
      setMessages([]);
      setCurrentStep("greeting");
      setLeadData(service ? { service } : {});
      setSessionToken(null);
      setSessionId(null);
      setShowQRUpload(false);
      setIsMobileExpanded(false);
      setShowNotification(false);
      setIsOpen(true);
    };
    window.addEventListener("open-chat", handler);
    return () => window.removeEventListener("open-chat", handler);
  }, []);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // Mobile keyboard expand
  const handleInputFocus = () => {
    if (window.innerWidth < 768) {
      setIsMobileExpanded(true);
    }
  };

  // === CHAT SESSION LOGGING ===
  const startChatSession = useCallback(async () => {
    try {
      const response = await fetch("/api/chat/start", { method: "POST" });
      const data = await response.json();
      if (data.success) {
        setSessionToken(data.session_token);
        setSessionId(data.session_id);
        return data.session_token;
      }
    } catch (error) {
      console.error("[v0] Failed to start chat session:", error);
    }
    return null;
  }, []);

  const logChatMessage = useCallback(async (role: "user" | "assistant", content: string, step?: string) => {
    if (!sessionToken) return;
    try {
      await fetch("/api/chat/message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_token: sessionToken,
          role,
          content,
          current_step: step,
        }),
      });
    } catch (error) {
      console.error("[v0] Failed to log chat message:", error);
    }
  }, [sessionToken]);

  const completeChatSession = useCallback(async (leadId: string) => {
    if (!sessionToken) return;
    try {
      await fetch("/api/chat/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_token: sessionToken,
          lead_id: leadId,
          status: "completed",
        }),
      });
    } catch (error) {
      console.error("[v0] Failed to complete chat session:", error);
    }
  }, [sessionToken]);

  const simulateBotTyping = useCallback((callback: () => void, delay = 900) => {
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      callback();
    }, delay + Math.random() * 300);
  }, []);

  const addBotMessage = useCallback((content: string, options?: Message["options"], step?: string) => {
    setMessages((prev) => [
      ...prev,
      {
        id: `bot_${Date.now()}_${Math.random()}`,
        type: options ? "options" : "bot",
        content,
        options,
        timestamp: new Date(),
      },
    ]);
    // Log to database
    logChatMessage("assistant", content, step);
  }, [logChatMessage]);

  const addUserMessage = useCallback((content: string) => {
    setMessages((prev) => [
      ...prev,
      {
        id: `user_${Date.now()}_${Math.random()}`,
        type: "user",
        content,
        timestamp: new Date(),
      },
    ]);
    // Log to database
    logChatMessage("user", content);
  }, [logChatMessage]);

  // Init chat - starts session and shows greeting
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const initChat = async () => {
        await startChatSession();

        const service = preSelectedServiceRef.current;
        preSelectedServiceRef.current = null;

        const greetingOptions = [
          { label: "Angebot anfragen", value: "quote", icon: <Sparkles className="w-3.5 h-3.5" />, description: "Kostenloses Angebot" },
          { label: "Termin vereinbaren", value: "appointment", icon: <Clock className="w-3.5 h-3.5" />, description: "Wunschtermin wählen" },
          { label: "Rückruf erhalten", value: "callback", icon: <Phone className="w-3.5 h-3.5" />, description: "Ich rufe zurück" },
        ];

        simulateBotTyping(() => {
          if (service) {
            addBotMessage(
              `Hallo! Sie interessieren sich für **${service}** – sehr gute Wahl!\nWie kann ich Ihnen helfen?`,
              greetingOptions,
              "greeting"
            );
          } else {
            addBotMessage(
              `Hallo! Wie kann ich Ihnen helfen?`,
              greetingOptions,
              "greeting"
            );
          }
        }, 600);
      };
      initChat();
    }
  }, [isOpen, messages.length, startChatSession, simulateBotTyping, addBotMessage]);

  const handleOptionSelect = useCallback((value: string, label: string) => {
    addUserMessage(label);

    switch (currentStep) {
      case "greeting":
        if (servicePreSelectedRef.current) {
          // Service already set via service card — skip directly to urgency
          servicePreSelectedRef.current = false;
          setCurrentStep("urgency");
          simulateBotTyping(() => {
            addBotMessage("Wie dringend ist Ihr Anliegen?", [
              { label: "Notfall – Heute noch", value: "emergency", icon: <Zap className="w-3.5 h-3.5 text-red-500" />, description: "Sofortiger Einsatz" },
              { label: "Diese Woche", value: "week", icon: <Clock className="w-3.5 h-3.5" />, description: "In den nächsten Tagen" },
              { label: "Flexibel planbar", value: "flexible", icon: <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />, description: "Nach Absprache" },
            ]);
          });
        } else {
          setCurrentStep("service");
          simulateBotTyping(() => {
            addBotMessage("Um welche Leistung geht es?",
              siteConfig.services.slice(0, 5).map((s) => ({
                label: s.title,
                value: s.title.toLowerCase().replace(/\s+/g, "-"),
              }))
            );
          });
        }
        break;

      case "service":
        setLeadData((prev) => ({ ...prev, service: value }));
        setCurrentStep("urgency");
        simulateBotTyping(() => {
          addBotMessage("Wie dringend ist Ihr Anliegen?", [
            { label: "Notfall – Heute noch", value: "emergency", icon: <Zap className="w-3.5 h-3.5 text-red-500" />, description: "Sofortiger Einsatz" },
            { label: "Diese Woche", value: "week", icon: <Clock className="w-3.5 h-3.5" />, description: "In den nächsten Tagen" },
            { label: "Flexibel planbar", value: "flexible", icon: <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />, description: "Nach Absprache" },
          ]);
        });
        break;

      case "urgency":
        setLeadData((prev) => ({ ...prev, urgency: value }));
        setCurrentStep("photo");
        simulateBotTyping(() => {
          addBotMessage(
            value === "emergency"
              ? `Notfall verstanden! Für schnelle Hilfe: Haben Sie ein Foto des Problems? Das beschleunigt meine Diagnose erheblich.`
              : `Verstanden! Möchten Sie ein Foto des Problems schicken? Das hilft mir, schneller eine Lösung zu finden.`,
            [
              { label: "Foto hochladen", value: "upload_photo", icon: <Camera className="w-3.5 h-3.5" />, description: "Für schnellere Diagnose" },
              { label: "Kein Foto nötig", value: "skip_photo", icon: <ChevronRight className="w-3.5 h-3.5" />, description: "Direkt weiter" },
            ]
          );
        });
        break;

      case "photo":
        if (value === "upload_photo") {
          setShowQRUpload(true);
        } else {
          moveToContact();
        }
        break;
    }
  }, [currentStep, simulateBotTyping, addBotMessage, addUserMessage]);

  const moveToContact = useCallback(() => {
    setCurrentStep("contact");
    simulateBotTyping(() => {
      addBotMessage("Perfekt! Bitte hinterlassen Sie Ihren Namen, damit wir Sie persönlich ansprechen können.");
    });
  }, [simulateBotTyping, addBotMessage]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    addUserMessage(`Foto hochgeladen: ${file.name}`);
    setLeadData((prev) => ({ ...prev, photoUploaded: true }));
    moveToContact();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = inputValue.trim();
    if (!value) return;

    addUserMessage(value);
    setInputValue("");

    if (currentStep === "contact") {
      if (!leadData.name) {
        setLeadData((prev) => ({ ...prev, name: value }));
        simulateBotTyping(() => {
          addBotMessage(`Schön, ${value}! Unter welcher Nummer können wir Sie erreichen?`);
        });
        return;
      }

      if (!leadData.phone) {
        const isPhone = /^[\d\s\-+()]{6,}$/.test(value);
        if (!isPhone) {
          simulateBotTyping(() => {
            addBotMessage("Bitte geben Sie eine gültige Telefonnummer ein (z.B. 0170 123 456 78).");
          }, 600);
          return;
        }
        setLeadData((prev) => ({ ...prev, phone: value }));
        setCurrentStep("whatsapp_consent");
        simulateBotTyping(() => {
          addBotMessage(
            "Darf ich Sie für schnelle Updates auch per WhatsApp kontaktieren?",
            [
              { label: "Ja, gerne per WhatsApp", value: "consent_yes", icon: <MessageSquare className="w-3.5 h-3.5 text-green-600" />, description: "Schneller & bequemer" },
              { label: "Nein, nur telefonisch", value: "consent_no", icon: <Phone className="w-3.5 h-3.5" />, description: "Klassisch per Anruf" },
            ]
          );
        });
        return;
      }
    }

    if (currentStep === "whatsapp_consent") {
      // Handled via option buttons
      return;
    }
  };

  // Handle WhatsApp consent step via option buttons
  const handleConsentOption = useCallback(async (value: string, label: string) => {
    addUserMessage(label);
    const consent = value === "consent_yes";
    const finalData = { ...leadData, whatsappConsent: consent };
    setLeadData(finalData);
    setCurrentStep("complete");

    await submitLead(finalData);

    simulateBotTyping(() => {
      addBotMessage(
        finalData.urgency === "emergency"
          ? `Perfekt, ${finalData.name}! Ich rufe Sie in den nächsten 15–30 Minuten an. Halten Sie Ihr Telefon bereit!`
          : `Danke, ${finalData.name}! Ich melde mich innerhalb von 24 Stunden bei Ihnen mit einem konkreten Angebot.`,
        [
          { label: "Direkt anrufen", value: "call", icon: <Phone className="w-3.5 h-3.5" /> },
          { label: "Neue Anfrage", value: "restart", icon: <MessageCircle className="w-3.5 h-3.5" /> },
        ]
      );
    });
  }, [leadData, simulateBotTyping, addBotMessage, addUserMessage]);

  const handlePostComplete = useCallback((value: string) => {
    if (value === "call") {
      window.location.href = `tel:${siteConfig.contact.phone.replace(/\s/g, "")}`;
    } else {
      resetChat();
    }
  }, []);

  const submitLead = async (data: LeadData): Promise<string | null> => {
    try {
      // Detect device type
      const deviceType = /Mobile|Android|iPhone/i.test(navigator.userAgent) ? "mobile" : "desktop";
      
      const payload = {
        name: data.name,
        phone: data.phone,
        email: data.email,
        service: data.service,
        urgency: data.urgency,
        message: data.problemDescription ?? data.message,
        photos: data.photos ?? [],
        whatsapp_consent: data.whatsappConsent ?? false,
        source: "chat-widget",
        page_url: window.location.href,
        // Neue Felder
        address: data.address,
        postal_code: data.postalCode,
        city: data.city,
        problem_description: data.problemDescription,
        desired_date: data.desiredDate,
        desired_time_slot: data.desiredTimeSlot,
        property_type: data.propertyType,
        whatsapp_number: data.whatsappConsent ? data.phone : null,
        preferred_contact_method: data.whatsappConsent ? "whatsapp" : "phone",
        device_type: deviceType,
        chat_session_id: sessionId,
        funnel_data: { 
          steps_completed: Object.keys(data).filter(k => data[k as keyof LeadData] !== undefined),
          contact_preference: data.whatsappConsent ? "whatsapp" : "phone",
          submitted_at: new Date().toISOString(),
          session_token: sessionToken,
        },
      };
      
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      
      const result = await response.json();
      
      if (response.ok && result.lead?.id) {
        // Verknüpfe Chat-Session mit Lead
        await completeChatSession(result.lead.id);
        return result.lead.id;
      }
      return null;
    } catch (error) {
      console.error("[v0] Lead submission error:", error);
      return null;
    }
  };

  const resetChat = () => {
    setMessages([]);
    setCurrentStep("greeting");
    setLeadData({});
    setPhotoFile(null);
    setIsMobileExpanded(false);
    setShowQRUpload(false);
    setSessionToken(null);
    setSessionId(null);
  };

  const handleGenericOption = (value: string, label: string) => {
    if (currentStep === "whatsapp_consent") {
      handleConsentOption(value, label);
    } else if (currentStep === "complete") {
      handlePostComplete(value);
    } else {
      handleOptionSelect(value, label);
    }
  };

  // ============================================================
  // RESPONSIVE SIZING
  // ============================================================

  const widgetHeight = isMobileExpanded ? "h-[92dvh]" : "h-[520px] md:h-[540px]";
  const widgetWidth = isMobileExpanded
    ? "w-full left-0 right-0 bottom-0 rounded-b-none rounded-t-2xl"
    : "w-[390px] max-w-[calc(100vw-2rem)] bottom-28 right-4 md:right-6";

  const positionClass = isMobileExpanded
    ? "fixed inset-x-0 bottom-0 z-50"
    : "fixed z-50";

  return (
    <>
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handlePhotoUpload}
      />

      {/* Toggle Button — on mobile positioned above sticky CTA buttons */}
      <div className="fixed bottom-24 right-4 md:bottom-6 md:right-6 z-50">
        {/* Notification Bubble */}
        {showNotification && !isOpen && (
          <div
            className={`absolute bottom-[calc(100%+12px)] right-0 p-4 animate-slide-up-fade ${styles.notification}`}
            style={{ width: "220px" }}
          >
            <button
              onClick={() => setShowNotification(false)}
              className="absolute top-2 right-2 w-5 h-5 flex items-center justify-center rounded-full hover:bg-muted transition-colors"
              aria-label="Benachrichtigung schließen"
            >
              <X className="w-3 h-3 text-muted-foreground" />
            </button>
            <p className="text-sm font-medium text-foreground pr-5 leading-snug whitespace-normal">
              Haben Sie Fragen? Ich helfe Ihnen gerne weiter!
            </p>
            <div className="flex items-center gap-1.5 mt-2">
              <span className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0" />
              <span className="text-xs text-muted-foreground">Jetzt online</span>
            </div>
          </div>
        )}

        <button
          onClick={() => {
            setIsOpen((v) => !v);
            setShowNotification(false);
          }}
          className={`relative w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center transition-all duration-300 ${styles.toggleBtn} ${
            isOpen ? "scale-90" : "hover:scale-110 animate-pulse-ring"
          }`}
          aria-label={isOpen ? "Chat schließen" : "Chat öffnen"}
        >
          <MessageCircle className={`w-6 h-6 md:w-7 md:h-7 text-white transition-all duration-300 ${isOpen ? "opacity-0 scale-50 absolute" : "opacity-100 scale-100"}`} />
          <X className={`w-6 h-6 md:w-7 md:h-7 text-white transition-all duration-300 ${isOpen ? "opacity-100 scale-100" : "opacity-0 scale-50 absolute"}`} />
          {/* Online dot */}
          {!isOpen && (
            <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-white" />
          )}
          {/* New message pulse */}
          {showNotification && !isOpen && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full border-2 border-white flex items-center justify-center">
              <span className="text-[9px] font-bold text-white">1</span>
            </span>
          )}
        </button>
      </div>

      {/* Chat Window */}
      {isOpen && (
        <div className={`${positionClass} ${!isMobileExpanded ? widgetWidth : ""} animate-slide-up-fade`}>
          <div className={`flex flex-col ${widgetHeight} ${styles.wrapper} ${isMobileExpanded ? "w-full" : ""}`}>

            {/* Header */}
            <div className={`flex items-center justify-between px-4 py-3 flex-shrink-0 ${styles.header}`}>
              <div className="flex items-center gap-3">
                {isMobileExpanded && (
                  <button
                    onClick={() => setIsMobileExpanded(false)}
                    className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors mr-1"
                    aria-label="Verkleinern"
                  >
                    <ArrowLeft className={`w-4 h-4 ${styles.headerText.includes("white") ? "text-white" : "text-background"}`} />
                  </button>
                )}
                {/* Avatar */}
                <div className="relative w-9 h-9 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                  <span className={`text-sm font-bold ${styles.headerText.includes("background") ? "text-background" : "text-white"}`}>
                    {siteConfig.companyName.charAt(0)}
                  </span>
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-400 rounded-full border-[1.5px] border-white" />
                </div>
                <div>
                  <p className={`text-sm leading-tight ${styles.headerText}`}>{siteConfig.companyName}</p>
                  <p className={`text-[11px] leading-tight ${styles.headerSubtext}`}>
                    Online &bull; Antwortet sofort
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <a
                  href={`tel:${siteConfig.contact.phone.replace(/\s/g, "")}`}
                  className={`w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors ${styles.headerText.includes("background") ? "text-background" : "text-white"}`}
                  aria-label="Anrufen"
                >
                  <Phone className="w-4 h-4" />
                </a>
                <button
                  onClick={() => { setIsOpen(false); setIsMobileExpanded(false); }}
                  className={`w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors ${styles.headerText.includes("background") ? "text-background" : "text-white"}`}
                  aria-label="Schließen"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className={`flex-1 overflow-y-auto px-4 py-4 space-y-3 ${styles.messageBg}`}>
              {messages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  styles={styles}
                  onOptionSelect={handleGenericOption}
                />
              ))}

              {/* QR Upload Panel */}
              {showQRUpload && (
                <div className="animate-chat-bubble-in">
                  <QRUpload
                    onPhotosReceived={(urls) => {
                      setShowQRUpload(false);
                      setLeadData((prev) => ({ ...prev, photoUploaded: true, photos: urls }));
                      addBotMessage(`Super! ${urls.length} ${urls.length === 1 ? "Foto" : "Fotos"} empfangen.`);
                      moveToContact();
                    }}
                    onSkip={() => {
                      setShowQRUpload(false);
                      moveToContact();
                    }}
                  />
                </div>
              )}

              {/* Typing Indicator */}
              {isTyping && (
                <div className="flex items-end gap-2 animate-chat-bubble-in">
                  <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                    <span className="text-[10px] font-bold text-primary">{siteConfig.companyName.charAt(0)}</span>
                  </div>
                  <div className={`px-4 py-3 ${styles.botBubble}`}>
                    <div className="flex gap-1 items-center h-4">
                      <span className="w-1.5 h-1.5 bg-muted-foreground/60 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="w-1.5 h-1.5 bg-muted-foreground/60 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="w-1.5 h-1.5 bg-muted-foreground/60 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                </div>
              )}

              {/* Completed state */}
              {currentStep === "complete" && !isTyping && (
                <div className="flex flex-col items-center py-4 gap-3">
                  <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center animate-float">
                    <CheckCircle2 className="w-6 h-6 text-green-600" />
                  </div>
                  <Badge variant="secondary" className="bg-green-100 text-green-800 border-green-200">
                    Anfrage eingegangen
                  </Badge>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className={`flex-shrink-0 px-4 py-3 ${styles.inputArea}`}>
              <form onSubmit={handleSubmit} className="flex gap-2 items-center">
                {/* Photo upload button (context-aware) */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-all ${
                    currentStep === "photo" || currentStep === "contact" || currentStep === "complete"
                      ? "text-primary hover:bg-primary/10"
                      : "text-muted-foreground/40 cursor-not-allowed"
                  }`}
                  disabled={currentStep !== "photo" && currentStep !== "contact" && currentStep !== "complete"}
                  aria-label="Foto hochladen"
                >
                  <Camera className="w-4 h-4" />
                </button>

                <div className={`flex-1 flex items-center gap-2 px-3 h-10 ${styles.inputField}`}>
                  <input
                    ref={inputRef}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onFocus={handleInputFocus}
                    placeholder={
                      currentStep === "contact" && !leadData.name
                        ? "Ihr Name..."
                        : currentStep === "contact" && !leadData.phone
                        ? "Ihre Telefonnummer..."
                        : currentStep === "complete"
                        ? "Weitere Frage..."
                        : "Nachricht schreiben..."
                    }
                    disabled={currentStep === "greeting" || currentStep === "whatsapp_consent"}
                    className="flex-1 text-sm bg-transparent border-0 outline-none text-foreground placeholder:text-muted-foreground/60 disabled:cursor-not-allowed"
                  />
                </div>

                <button
                  type="submit"
                  disabled={!inputValue.trim() || currentStep === "greeting" || currentStep === "whatsapp_consent"}
                  className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center flex-shrink-0 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-primary/90 transition-colors"
                  aria-label="Senden"
                >
                  <Send className="w-4 h-4 text-primary-foreground" />
                </button>
              </form>

              {/* Footer row */}
              <div className="flex items-center justify-between mt-2 pt-2 border-t border-border/40">
                <button
                  type="button"
                  onClick={resetChat}
                  className="text-[11px] text-muted-foreground hover:text-foreground transition-colors"
                >
                  Neues Gespräch
                </button>
                <a
                  href={`tel:${siteConfig.contact.phone.replace(/\s/g, "")}`}
                  className="flex items-center gap-1 text-[11px] text-primary hover:underline font-medium"
                >
                  <Phone className="w-3 h-3" />
                  {siteConfig.contact.phone}
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// ============================================================
// MESSAGE BUBBLE SUB-COMPONENT
// ============================================================

function MessageBubble({
  message,
  styles,
  onOptionSelect,
}: {
  message: Message;
  styles: typeof variantStyles[WidgetVariant];
  onOptionSelect: (value: string, label: string) => void;
}) {
  return (
    <div className={`flex ${message.type === "user" ? "justify-end" : "items-end gap-2"} animate-chat-bubble-in`}>
      {message.type !== "user" && (
        <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mb-0.5">
          <Sparkles className="w-3 h-3 text-primary" />
        </div>
      )}

      {message.type === "user" ? (
        <div className={`max-w-[75%] px-4 py-2.5 ${styles.userBubble}`}>
          <p className="text-sm leading-relaxed">{message.content}</p>
        </div>
      ) : message.type === "options" ? (
        <div className="flex-1 max-w-[85%]">
          <div className={`px-4 py-2.5 mb-3 ${styles.botBubble}`}>
            <p className="text-sm text-foreground leading-relaxed">{message.content}</p>
          </div>
          <div className="flex flex-col gap-2">
            {message.options?.map((option) => (
              <button
                key={option.value}
                onClick={() => onOptionSelect(option.value, option.label)}
                className={`flex items-center gap-3 px-4 py-2.5 text-left border transition-all ${styles.optionBtn} group`}
              >
                {option.icon && (
                  <span className="flex-shrink-0 opacity-70 group-hover:opacity-100">{option.icon}</span>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium leading-none">{option.label}</p>
                  {option.description && (
                    <p className="text-[11px] text-muted-foreground mt-0.5 leading-none">{option.description}</p>
                  )}
                </div>
                <ChevronRight className="w-4 h-4 opacity-40 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className={`max-w-[80%] px-4 py-2.5 ${styles.botBubble}`}>
          <p className="text-sm text-foreground leading-relaxed whitespace-pre-line">{message.content}</p>
        </div>
      )}
    </div>
  );
}
