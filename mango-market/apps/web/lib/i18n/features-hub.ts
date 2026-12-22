import type { LocaleCode } from "./locales";

export interface FeatureCopy {
  title: string;
  subtitle: string;
  description: string;
  cta: string;
  secondary: string;
}

export interface FeaturesHubPack {
  roleLabel: string;
  heroTitle: string;
  heroSubtitle: string;
  kpiAlerts: string;
  kpiAlertsHint: string;
  kpiTasks: string;
  kpiTasksHint: string;
  kpiSubs: string;
  kpiSubsHint: string;
  kpiQuotes: string;
  kpiQuotesHint: string;
  filterAll: string;
  filterFarmers: string;
  filterBuyers: string;
  filterB2b: string;
  searchPlaceholder: string;
  listenLabel: string;
  stopLabel: string;
  explainLabel: string;
  chooseLangHint: string;
  voiceTipTitle: string;
  voiceTipHeading: string;
  voiceTipBody: string;
  organicStoreLabel: string;
  openAiStudioLabel: string;
  features: {
    scanner: FeatureCopy;
    calendar: FeatureCopy;
    profit: FeatureCopy;
    ripenessSubs: FeatureCopy;
    voiceHumidity: FeatureCopy;
    wholesale: FeatureCopy;
  };
}

export const FEATURES_HUB_I18N: Record<LocaleCode, FeaturesHubPack> = {
  en: {
    roleLabel: "Smart Features Hub",
    heroTitle: "All 6 Mango Smart Tools",
    heroSubtitle:
      "Read, listen, and use every smart mango feature in your own Indian language — scan diseases, plan sprays, calculate profits, manage box plans, check alerts, and request bulk quotes.",
    kpiAlerts: "Price Alerts",
    kpiAlertsHint: "Active mandi watchers",
    kpiTasks: "Care Tasks Done",
    kpiTasksHint: "Orchard checklist progress",
    kpiSubs: "Active Box Plans",
    kpiSubsHint: "Recurring deliveries",
    kpiQuotes: "Wholesale Quotes",
    kpiQuotesHint: "Saved freight & samples",
    filterAll: "All 6 Tools",
    filterFarmers: "For Farmers",
    filterBuyers: "Buyers & Homes",
    filterB2b: "B2B & Voice",
    searchPlaceholder: "Find a feature (scanner, profit, bulk…)",
    listenLabel: "Listen",
    stopLabel: "Stop",
    explainLabel: "Explain Simply",
    chooseLangHint: "Switch language anytime — all 23 Indian languages supported",
    voiceTipTitle: "Hands-Free in All 23 Indian Languages",
    voiceTipHeading: "Speak & listen with Mango Mitr",
    voiceTipBody:
      "Tap the floating AI Voice button anytime to set mandi price alerts, ask humidity fungal risks, or open the leaf disease scanner in your own language.",
    organicStoreLabel: "Organic Store",
    openAiStudioLabel: "Open AI Studio",
    features: {
      scanner: {
        title: "AI Leaf & Disease Photo Scanner",
        subtitle: "Instant vision diagnosis",
        description:
          "Upload a photo of a mango leaf, blossom, or fruit to diagnose infections in your language and add matching organic or treatment liquids directly to your cart.",
        cta: "Open Scanner",
        secondary: "Organic Remedies",
      },
      calendar: {
        title: "Seasonal Spray & Care Calendar",
        subtitle: "Variety & state schedule",
        description:
          "Follow a month-by-month orchard care checklist with saved task ticks and one-tap liquid additions for every stage of growth.",
        cta: "Open Calendar",
        secondary: "Dosage Calculator",
      },
      profit: {
        title: "Profit & Harvest Calculator",
        subtitle: "Benchmarked to mandi rates",
        description:
          "Estimate trees, yield, grade split, and orchard expenses against current sample mandi rates with a clear revenue vs. profit chart.",
        cta: "Calculate Profit",
        secondary: "Mandi Board",
      },
      ripenessSubs: {
        title: "Ripeness Guide & Box Plans",
        subtitle: "Carbide-free & recurring",
        description:
          "Track natural ripening stages with storage tips, and schedule weekly or bi-weekly peak-season mango boxes you can pause or resume anytime.",
        cta: "Manage Box Plans",
        secondary: "Ripeness Guide",
      },
      voiceHumidity: {
        title: "Price Alerts & Humidity Risk",
        subtitle: "Voice & weather-linked",
        description:
          "Ask Mango Mitr in any Indian language to log mandi price alerts, or check humidity and temperature fungal outbreak risk before spraying.",
        cta: "Check Humidity Risk",
        secondary: "AI Voice Studio",
      },
      wholesale: {
        title: "Wholesale Quotes & Samples",
        subtitle: "B2B freight & tasting boxes",
        description:
          "Compare Ex-Farm pickup versus Cold-Chain delivered pricing side-by-side, order 2–5 kg tasting boxes, or submit multi-ton freight quotes.",
        cta: "Request Quote",
        secondary: "Export Docs",
      },
    },
  },
  hi: {
    roleLabel: "स्मार्ट फीचर्स हब",
    heroTitle: "सभी 6 आम स्मार्ट टूल्स",
    heroSubtitle:
      "अपनी भाषा में पढ़ें, सुनें और उपयोग करें — रोग स्कैन करें, छिड़काव कैलेंडर देखें, मुनाफ़ा जोड़ें, साप्ताहिक बॉक्स प्लान लें, अलर्ट सेट करें और थोक कोटेशन माँगें।",
    kpiAlerts: "भाव अलर्ट",
    kpiAlertsHint: "सक्रिय मंडी निगरानी",
    kpiTasks: "पूर्ण देखभाल कार्य",
    kpiTasksHint: "बगीचा चेकलिस्ट प्रगति",
    kpiSubs: "सक्रिय बॉक्स प्लान",
    kpiSubsHint: "नियमित डिलीवरी",
    kpiQuotes: "थोक कोटेशन",
    kpiQuotesHint: "सहेजे गए अनुरोध",
    filterAll: "सभी 6 टूल्स",
    filterFarmers: "किसानों के लिए",
    filterBuyers: "ग्राहक व परिवार",
    filterB2b: "थोक व वॉइस",
    searchPlaceholder: "फीचर खोजें (स्कैनर, मुनाफ़ा, थोक…)",
    listenLabel: "सुनें",
    stopLabel: "रोकें",
    explainLabel: "आसान भाषा में समझें",
    chooseLangHint: "कभी भी भाषा बदलें — सभी 23 भारतीय भाषाएँ उपलब्ध",
    voiceTipTitle: "सभी 23 भारतीय भाषाओं में बोलें व सुनें",
    voiceTipHeading: "मैंगो मित्र से अपनी भाषा में बात करें",
    voiceTipBody:
      "मंडी भाव अलर्ट लगाने, नमी से फफूंद रोग का खतरा जानने या पत्ती स्कैनर खोलने के लिए किसी भी समय AI वॉइस बटन दबाएँ।",
    organicStoreLabel: "जैविक स्टोर",
    openAiStudioLabel: "AI स्टूडियो खोलें",
    features: {
      scanner: {
        title: "AI पत्ती व रोग फोटो स्कैनर",
        subtitle: "तुरंत फोटो जाँच",
        description:
          "आम की पत्ती, बौर या फल की फोटो अपलोड करें, अपनी भाषा में रोग की पहचान पाएँ और सही जैविक या दवा लिक्विड सीधे कार्ट में जोड़ें।",
        cta: "स्कैनर खोलें",
        secondary: "जैविक उपाय",
      },
      calendar: {
        title: "मौसमी छिड़काव व देखभाल कैलेंडर",
        subtitle: "किस्म व राज्य के अनुसार",
        description:
          "हर महीने की बगीचा देखभाल सूची देखें, पूरे किए काम पर टिक लगाएँ और सीधे आवश्यक लिक्विड जोड़ें।",
        cta: "कैलेंडर खोलें",
        secondary: "मात्रा कैलकुलेटर",
      },
      profit: {
        title: "फसल मुनाफ़ा व उपज कैलकुलेटर",
        subtitle: "मंडी भाव से तुलना",
        description:
          "पेड़ों की संख्या, उपज, ग्रेड और खर्च डालें और मंडी भाव के आधार पर कमाई व शुद्ध मुनाफ़े का चार्ट देखें।",
        cta: "मुनाफ़ा जोड़ें",
        secondary: "मंडी बोर्ड",
      },
      ripenessSubs: {
        title: "पकाव गाइड व साप्ताहिक बॉक्स",
        subtitle: "कार्बाइड-मुक्त व नियमित",
        description:
          "प्राकृतिक पकाव व भंडारण के तरीके जानें और साप्ताहिक या पाक्षिक आम बॉक्स प्लान कभी भी रोकें या शुरू करें।",
        cta: "बॉक्स प्लान देखें",
        secondary: "पकाव गाइड",
      },
      voiceHumidity: {
        title: "भाव अलर्ट व नमी रोग खतरा",
        subtitle: "वॉइस व मौसम आधारित",
        description:
          "किसी भी भारतीय भाषा में बोलकर मंडी भाव अलर्ट जोड़ें और छिड़काव से पहले नमी व तापमान से फफूंद रोग का खतरा जाँचें।",
        cta: "नमी खतरा जाँचें",
        secondary: "AI वॉइस स्टूडियो",
      },
      wholesale: {
        title: "थोक कोटेशन व सैंपल बॉक्स",
        subtitle: "व्यापार व निर्यात हेतु",
        description:
          "एक्स-फार्म और कोल्ड-चेन डिलीवरी दरों की तुलना करें, 2–5 किलो टेस्टिंग बॉक्स मँगवाएँ या बड़े थोक कोटेशन भेजें।",
        cta: "कोटेशन माँगें",
        secondary: "निर्यात दस्तावेज़",
      },
    },
  },
  kn: {
    roleLabel: "ಸ್ಮಾರ್ಟ್ ವೈಶಿಷ್ಟ್ಯಗಳ ಕೇಂದ್ರ",
    heroTitle: "ಎಲ್ಲಾ 6 ಮಾವು ಸ್ಮಾರ್ಟ್ ಟೂಲ್‌ಗಳು",
    heroSubtitle:
      "ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ಓದಿ, ಕೇಳಿ ಮತ್ತು ಬಳಸಿ — ರೋಗ ಸ್ಕ್ಯಾನ್, ಸಿಂಪಡಣೆ ಕ್ಯಾಲೆಂಡರ್, ಲಾಭ ಲೆಕ್ಕಾಚಾರ, ವಾರದ ಬಾಕ್ಸ್ ಪ್ಲಾನ್, ದರ ಅಲರ್ಟ್ ಮತ್ತು ಹೋಲ್‌ಸೇಲ್ ಕೋಟೇಷನ್ ಒಂದೇ ಕಡೆ.",
    kpiAlerts: "ದರ ಅಲರ್ಟ್‌ಗಳು",
    kpiAlertsHint: "ಸಕ್ರಿಯ ಮಂಡಿ ವೀಕ್ಷಣೆ",
    kpiTasks: "ಮುಗಿಸಿದ ಕೆಲಸಗಳು",
    kpiTasksHint: "ತೋಟದ ಕ್ಯಾಲೆಂಡರ್ ಪ್ರಗತಿ",
    kpiSubs: "ಸಕ್ರಿಯ ಬಾಕ್ಸ್ ಪ್ಲಾನ್",
    kpiSubsHint: "ನಿಯಮಿತ ವಿತರಣೆ",
    kpiQuotes: "ಹೋಲ್‌ಸೇಲ್ ಕೋಟೇಷನ್",
    kpiQuotesHint: "ಉಳಿಸಿದ ವಿನಂತಿಗಳು",
    filterAll: "ಎಲ್ಲಾ 6 ಟೂಲ್‌ಗಳು",
    filterFarmers: "ರೈತರಿಗೆ",
    filterBuyers: "ಗ್ರಾಹಕರು & ಮನೆಗೆ",
    filterB2b: "ವ್ಯಾಪಾರ & ಧ್ವನಿ",
    searchPlaceholder: "ವೈಶಿಷ್ಟ್ಯ ಹುಡುಕಿ (ಸ್ಕ್ಯಾನರ್, ಲಾಭ, ಹೋಲ್‌ಸೇಲ್…)",
    listenLabel: "ಕೇಳಿ",
    stopLabel: "ನಿಲ್ಲಿಸಿ",
    explainLabel: "ಸುಲಭವಾಗಿ ತಿಳಿಸಿ",
    chooseLangHint: "ಯಾವಾಗ ಬೇಕಾದರೂ ಭಾಷೆ ಬದಲಾಯಿಸಿ — 23 ಭಾರತೀಯ ಭಾಷೆಗಳು",
    voiceTipTitle: "ಎಲ್ಲಾ 23 ಭಾರತೀಯ ಭಾಷೆಗಳಲ್ಲಿ ಮಾತನಾಡಿ",
    voiceTipHeading: "ಮ್ಯಾಂಗೋ ಮಿತ್ರ ಜೊತೆ ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡಿ",
    voiceTipBody:
      "ಮಂಡಿ ದರ ಅಲರ್ಟ್ ಸೇರಿಸಲು, ತೇವಾಂಶದಿಂದ ಬರುವ ರೋಗದ ಅಪಾಯ ತಿಳಿಯಲು ಅಥವಾ ಎಲೆ ಸ್ಕ್ಯಾನರ್ ತೆರೆಯಲು AI ವಾಯ್ಸ್ ಬಟನ್ ಒತ್ತಿ.",
    organicStoreLabel: "ಸಾವಯವ ಸ್ಟೋರ್",
    openAiStudioLabel: "AI ಸ್ಟುಡಿಯೋ",
    features: {
      scanner: {
        title: "AI ಎಲೆ & ರೋಗ ಫೋಟೋ ಸ್ಕ್ಯಾನರ್",
        subtitle: "ತಕ್ಷಣದ ರೋಗ ಪತ್ತೆ",
        description:
          "ಮಾವಿನ ಎಲೆ, ಹೂವು ಅಥವಾ ಹಣ್ಣಿನ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ರೋಗ ತಿಳಿದು ಸೂಕ್ತ ಸಾವಯವ ಅಥವಾ ಚಿಕಿತ್ಸಾ ಲಿಕ್ವಿಡ್ ಕಾರ್ಟ್‌ಗೆ ಸೇರಿಸಿ.",
        cta: "ಸ್ಕ್ಯಾನರ್ ತೆರೆಯಿರಿ",
        secondary: "ಸಾವಯವ ಪರಿಹಾರ",
      },
      calendar: {
        title: "ಋತುಮಾನ ಸಿಂಪಡಣೆ ಕ್ಯಾಲೆಂಡರ್",
        subtitle: "ತಳಿ ಮತ್ತು ರಾಜ್ಯ ಆಧಾರಿತ",
        description:
          "ತಿಂಗಳು-ತಿಂಗಳು ತೋಟದ ಆರೈಕೆ ಪಟ್ಟಿ ನೋಡಿ, ಮುಗಿಸಿದ ಕೆಲಸಗಳಿಗೆ ಟಿಕ್ ಹಾಕಿ ಮತ್ತು ಬೇಕಾದ ಲಿಕ್ವಿಡ್‌ಗಳನ್ನು ತಕ್ಷಣ ಆರ್ಡರ್ ಮಾಡಿ.",
        cta: "ಕ್ಯಾಲೆಂಡರ್ ತೆರೆಯಿರಿ",
        secondary: "ಡೋಸೇಜ್ ಲೆಕ್ಕ",
      },
      profit: {
        title: "ಬೆಳೆ ಲಾಭ & ಇಳುವರಿ ಕ್ಯಾಲ್ಕುಲೇಟರ್",
        subtitle: "ಮಂಡಿ ದರದೊಂದಿಗೆ ಹೋಲಿಕೆ",
        description:
          "ಮರಗಳ ಸಂಖ್ಯೆ, ಇಳುವರಿ, ಗ್ರೇಡ್ ಮತ್ತು ಖರ್ಚು ಹಾಕಿ ಆದಾಯ ಮತ್ತು ನಿವ್ವಳ ಲಾಭದ ಚಾರ್ಟ್ ನೋಡಿ.",
        cta: "ಲಾಭ ಲೆಕ್ಕ ಹಾಕಿ",
        secondary: "ಮಂಡಿ ಬೋರ್ಡ್",
      },
      ripenessSubs: {
        title: "ಹಣ್ಣಾಗುವ ಮಾರ್ಗದರ್ಶಿ & ಬಾಕ್ಸ್ ಪ್ಲಾನ್",
        subtitle: "ಕಾರ್ಬೈಡ್ ರಹಿತ ವಿತರಣೆ",
        description:
          "ಸಹಜವಾಗಿ ಹಣ್ಣಾಗುವ ಹಂತಗಳನ್ನು ತಿಳಿದುಕೊಳ್ಳಿ ಮತ್ತು ವಾರದ ಅಥವಾ ಪಾಕ್ಷಿಕ ಮಾವು ಬಾಕ್ಸ್ ಚಂದಾದಾರಿಕೆಯನ್ನು ಸುಲಭವಾಗಿ ನಿರ್ವಹಿಸಿ.",
        cta: "ಬಾಕ್ಸ್ ಪ್ಲಾನ್‌ಗಳು",
        secondary: "ಹಣ್ಣಾಗುವ ಗೈಡ್",
      },
      voiceHumidity: {
        title: "ದರ ಅಲರ್ಟ್ & ತೇವಾಂಶ ರೋಗ ಅಪಾಯ",
        subtitle: "ಧ್ವನಿ & ಹವಾಮಾನ ಆಧಾರಿತ",
        description:
          "ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ಮಾತನಾಡಿ ಮಂಡಿ ದರ ಅಲರ್ಟ್ ಸೇರಿಸಿ ಮತ್ತು ಸಿಂಪಡಣೆ ಮುನ್ನ ತೇವಾಂಶ ಹಾಗೂ ತಾಪಮಾನದ ರೋಗ ಅಪಾಯ ಪರಿಶೀಲಿಸಿ.",
        cta: "ತೇವಾಂಶ ಅಪಾಯ ನೋಡಿ",
        secondary: "AI ವಾಯ್ಸ್",
      },
      wholesale: {
        title: "ಹೋಲ್‌ಸೇಲ್ ಕೋಟೇಷನ್ & ಸ್ಯಾಂಪಲ್ ಬಾಕ್ಸ್",
        subtitle: "B2B ಮತ್ತು ರಫ್ತು ವ್ಯಾಪಾರ",
        description:
          "ಎಕ್ಸ್-ಫಾರ್ಮ್ ಮತ್ತು ಕೋಲ್ಡ್-ಚೈನ್ ಬೆಲೆಗಳನ್ನು ಹೋಲಿಸಿ, 2–5 ಕೆಜಿ ಸ್ಯಾಂಪಲ್ ಬಾಕ್ಸ್ ಅಥವಾ ದೊಡ್ಡ ಪ್ರಮಾಣದ ಕೋಟೇಷನ್ ಕೇಳಿ.",
        cta: "ಕೋಟೇಷನ್ ಕೇಳಿ",
        secondary: "ರಫ್ತು ದಾಖಲೆಗಳು",
      },
    },
  },
  te: {
    roleLabel: "స్మార్ట్ ఫీచర్ల హబ్",
    heroTitle: "అన్ని 6 మామిడి స్మార్ట్ టూల్స్",
    heroSubtitle:
      "మీ స్వంత భాషలో చదవండి, వినండి, వాడండి — తెగుళ్ల స్కానర్, స్ప్రే క్యాలెండర్, లాభ లెక్కింపు, బాక్స్ ప్లాన్‌లు, ధర అలర్ట్‌లు మరియు హోల్‌సేల్ కోట్స్ ఒకేచోట.",
    kpiAlerts: "ధర అలర్ట్‌లు",
    kpiAlertsHint: "సక్రియ మండీ గమనింపు",
    kpiTasks: "పూర్తయిన పనులు",
    kpiTasksHint: "తోట క్యాలెండర్ పురోగతి",
    kpiSubs: "సక్రియ బాక్స్ ప్లాన్",
    kpiSubsHint: "నిరంతర డెలివరీ",
    kpiQuotes: "హోల్‌సేల్ కోట్స్",
    kpiQuotesHint: "సేవ్ చేసిన వినతులు",
    filterAll: "అన్ని 6 టూల్స్",
    filterFarmers: "రైతుల కోసం",
    filterBuyers: "కొనుగోలుదారులు",
    filterB2b: "వ్యాపారం & వాయిస్",
    searchPlaceholder: "ఫీచర్ వెతకండి (స్కానర్, లాభం, హోల్‌సేల్…)",
    listenLabel: "వినండి",
    stopLabel: "ఆపండి",
    explainLabel: "సులభంగా వివరించు",
    chooseLangHint: "ఎప్పుడైనా భాష మార్చుకోండి — 23 భారతీయ భాషలు",
    voiceTipTitle: "23 భారతీయ భాషల్లో మాట్లాడండి & వినండి",
    voiceTipHeading: "మ్యాంగో మిత్రతో తెలుగులో మాట్లాడండి",
    voiceTipBody:
      "మండీ ధర అలర్ట్ పెట్టడానికి, తేమ వల్ల వచ్చే తెగుళ్ల ప్రమాదం తెలుసుకోవడానికి లేదా ఆకు స్కానర్ తెరవడానికి AI వాయిస్ బటన్‌ను నొక్కండి.",
    organicStoreLabel: "సేంద్రియ స్టోర్",
    openAiStudioLabel: "AI స్టూడియో",
    features: {
      scanner: {
        title: "AI ఆకు & తెగులు ఫోటో స్కానర్",
        subtitle: "తక్షణ ఫోటో పరీక్ష",
        description:
          "మామిడి ఆకు, పూత లేదా కాయ ఫోటోను అప్‌లోడ్ చేసి మీ భాషలో తెగులు గుర్తించి సేంద్రియ లేదా చికిత్స లిక్విడ్‌ను కార్ట్‌లో చేర్చండి.",
        cta: "స్కానర్ తెరవండి",
        secondary: "సేంద్రియ పరిష్కారాలు",
      },
      calendar: {
        title: "సీజనల్ స్ప్రే & కేర్ క్యాలెండర్",
        subtitle: "రకం & రాష్ట్రం వారీగా",
        description:
          "నెలవారీ తోట సంరక్షణ జాబితాను అనుసరించండి, పూర్తయిన పనులకు టిక్ పెట్టండి మరియు అవసరమైన లిక్విడ్‌లను తక్షణమే జోడించండి.",
        cta: "క్యాలెండర్ తెరవండి",
        secondary: "మోతాదు లెక్కింపు",
      },
      profit: {
        title: "లాభం & దిగుబడి క్యాలిక్యులేటర్",
        subtitle: "మండీ ధరలతో పోలిక",
        description:
          "చెట్ల సంఖ్య, దిగుబడి, గ్రేడ్ మరియు ఖర్చులను వేసి రాబడి మరియు నికర లాభం చార్ట్‌ను చూడండి.",
        cta: "లాభం లెక్కించండి",
        secondary: "మండీ బోర్డు",
      },
      ripenessSubs: {
        title: "పక్వత గైడ్ & బాక్స్ ప్లాన్‌లు",
        subtitle: "కార్బైడ్ రహిత డెలివరీ",
        description:
          "సహజంగా పండే దశలు మరియు నిల్వ చిట్కాలు తెలుసుకోండి, వారానికోసారి మామిడి బాక్స్ ప్లాన్ తీసుకోండి.",
        cta: "బాక్స్ ప్లాన్‌లు",
        secondary: "పక్వత గైడ్",
      },
      voiceHumidity: {
        title: "ధర అలర్ట్‌లు & తేమ ప్రమాదం",
        subtitle: "వాయిస్ & వాతావరణ ఆధారితం",
        description:
          "మీ భాషలో మాట్లాడి ధర అలర్ట్ పెట్టండి మరియు స్ప్రే ముందు తేమ & ఉష్ణోగ్రత తెగుళ్ల ప్రమాదాన్ని తనిఖీ చేయండి.",
        cta: "తేమ ప్రమాదం చూడండి",
        secondary: "AI వాయిస్",
      },
      wholesale: {
        title: "హోల్‌సేల్ కోట్స్ & శాంపిల్ బాక్స్",
        subtitle: "B2B & ఎగుమతుల కోసం",
        description:
          "ఎక్స్-ఫార్మ్ vs కోల్డ్-చైన్ ధరలను పోల్చండి, 2–5 కేజీల శాంపిల్ బాక్స్ లేదా బల్క్ కోట్ అడగండి.",
        cta: "కోట్ అడగండి",
        secondary: "ఎగుమతి పత్రాలు",
      },
    },
  },
  ta: {
    roleLabel: "ஸ்மார்ட் அம்சங்கள் மையம்",
    heroTitle: "அனைத்து 6 மாம்பழ ஸ்மார்ட் கருவிகள்",
    heroSubtitle:
      "உங்கள் மொழியில் படிக்கவும், கேட்கவும், பயன்படுத்தவும் — நோய் ஸ்கேனர், தெளிப்பு நாட்காட்டி, லாப கணக்கிடல், பாக்ஸ் திட்டங்கள், விலை எச்சரிக்கை மற்றும் மொத்த விலை.",
    kpiAlerts: "விலை எச்சரிக்கைகள்",
    kpiAlertsHint: "செயலில் உள்ள மண்டி கண்காணிப்பு",
    kpiTasks: "முடிந்த பணிகள்",
    kpiTasksHint: "தோட்டப் பட்டியல் முன்னேற்றம்",
    kpiSubs: "செயலில் பாக்ஸ் திட்டம்",
    kpiSubsHint: "தொடர் விநியோகம்",
    kpiQuotes: "மொத்த விலை கோரிக்கை",
    kpiQuotesHint: "சேமிக்கப்பட்டவை",
    filterAll: "அனைத்து 6 கருவிகள்",
    filterFarmers: "விவசாயிகளுக்கு",
    filterBuyers: "வாங்குபவர்களுக்கு",
    filterB2b: "வணிகம் & குரல்",
    searchPlaceholder: "கருவி தேடுங்கள் (ஸ்கேனர், லாபம், மொத்தம்…)",
    listenLabel: "கேளுங்கள்",
    stopLabel: "நிறுத்து",
    explainLabel: "எளிதாக விளக்கு",
    chooseLangHint: "எப்போதும் மொழியை மாற்றலாம் — 23 இந்திய மொழிகள்",
    voiceTipTitle: "23 இந்திய மொழிகளில் பேசவும் கேட்கவும்",
    voiceTipHeading: "மேங்கோ மித்ராவிடம் தமிழில் பேசுங்கள்",
    voiceTipBody:
      "மண்டி விலை எச்சரிக்கை அமைக்க, ஈரப்பத நோய் அபாயத்தை அறிய அல்லது இலை ஸ்கேனரைத் திறக்க AI குரல் பொத்தானை அழுத்தவும்.",
    organicStoreLabel: "இயற்கை அங்காடி",
    openAiStudioLabel: "AI ஸ்டுடியோ",
    features: {
      scanner: {
        title: "AI இலை & நோய் புகைப்பட ஸ்கேனர்",
        subtitle: "உடனடி நோய் கண்டறிதல்",
        description:
          "இலை, பூ அல்லது பழத்தின் புகைப்படத்தை பதிவேற்றி உங்கள் மொழியில் நோய் அறிந்து இயற்கை அல்லது சிகிச்சை திரவத்தை கார்ட்டில் சேர்க்கவும்.",
        cta: "ஸ்கேனரைத் திற",
        secondary: "இயற்கை தீர்வுகள்",
      },
      calendar: {
        title: "பருவ தெளிப்பு & பராமரிப்பு நாட்காட்டி",
        subtitle: "ரகம் & மாநில வாரியாக",
        description:
          "மாதாந்திர தோட்டப் பராமரிப்பு பட்டியலைப் பின்பற்றி முடிந்த பணிகளைக் குறிக்கவும், தேவையான திரவங்களை உடனே சேர்க்கவும்.",
        cta: "நாட்காட்டியைத் திற",
        secondary: "அளவு கணிப்பான்",
      },
      profit: {
        title: "லாபம் & அறுவடை கணிப்பான்",
        subtitle: "மண்டி விலையுடன் ஒப்பீடு",
        description:
          "மரங்கள், மகசூல், தரம் மற்றும் செலவுகளை உள்ளிட்டு வருமானம் மற்றும் நிகர லாப வரைபடத்தைப் பாருங்கள்.",
        cta: "லாபம் கணக்கிடு",
        secondary: "மண்டி விலை",
      },
      ripenessSubs: {
        title: "பழுப்பு வழிகாட்டி & பாக்ஸ் திட்டம்",
        subtitle: "கார்பைடு இல்லா விநியோகம்",
        description:
          "இயற்கையான பழுப்பு நிலைகளையும் சேமிப்பு முறைகளையும் அறிந்து வாராந்திர மாம்பழ பாக்ஸ் திட்டத்தைப் பெறுங்கள்.",
        cta: "பாக்ஸ் திட்டங்கள்",
        secondary: "பழுப்பு வழிகாட்டி",
      },
      voiceHumidity: {
        title: "விலை எச்சரிக்கை & ஈரப்பத அபாயம்",
        subtitle: "குரல் & வானிலை சார்ந்தது",
        description:
          "உங்கள் மொழியில் பேசி விலை எச்சரிக்கை அமைக்கவும் மற்றும் ஈரப்பதம், வெப்பநிலையால் ஏற்படும் பூஞ்சை அபாயத்தை அறியவும்.",
        cta: "ஈரப்பத அபாயம் பார்",
        secondary: "AI குரல்",
      },
      wholesale: {
        title: "மொத்த விலை & மாதிரிப் பெட்டி",
        subtitle: "வணிகம் & ஏற்றுமதி",
        description:
          "பண்ணை விலை மற்றும் குளிர்பதன விநியோக விலையை ஒப்பிட்டு 2–5 கிலோ மாதிரிப் பெட்டி அல்லது மொத்த விலை கேட்கவும்.",
        cta: "விலை கேட்கவும்",
        secondary: "ஏற்றுமதி ஆவணங்கள்",
      },
    },
  },
  ml: {
    roleLabel: "സ്മാർട്ട് ഫീച്ചേഴ്സ് ഹബ്",
    heroTitle: "എല്ലാ 6 മാങ്ങാ സ്മാർട്ട് ടൂളുകളും",
    heroSubtitle:
      "നിങ്ങളുടെ ഭാഷയിൽ വായിക്കാനും കേൾക്കാനും ഉപയോഗിക്കാനും — രോഗ സ്കാനർ, സ്പ്രേ കലണ്ടർ, ലാഭ കണക്കുകൂട്ടൽ, ബോക്സ് പ്ലാൻ, വില അലർട്ട്, ഹോൾസെയിൽ ക്വോട്ട്.",
    kpiAlerts: "വില അലർട്ടുകൾ",
    kpiAlertsHint: "സജീവ മണ്ടി നിരീക്ഷണം",
    kpiTasks: "പൂർത്തിയായവ",
    kpiTasksHint: "തോട്ടം കലണ്ടർ പുരോഗതി",
    kpiSubs: "സജീവ ബോക്സ് പ്ലാൻ",
    kpiSubsHint: "തുടർ വിതരണം",
    kpiQuotes: "ഹോൾസെയിൽ ക്വോട്ട്",
    kpiQuotesHint: "സേവ് ചെയ്തവ",
    filterAll: "എല്ലാ 6 ടൂളുകളും",
    filterFarmers: "കർഷകർക്ക്",
    filterBuyers: "വാങ്ങുന്നവർക്ക്",
    filterB2b: "വ്യാപാരവും ശബ്ദവും",
    searchPlaceholder: "ടൂൾ തിരയുക (സ്കാനർ, ലാഭം, ബൾക്ക്…)",
    listenLabel: "കേൾക്കാം",
    stopLabel: "നിർത്തുക",
    explainLabel: "ലളിതമായി പറയൂ",
    chooseLangHint: "ഏത് സമയത്തും ഭാഷ മാറ്റാം — 23 ഇന്ത്യൻ ഭാഷകൾ",
    voiceTipTitle: "23 ഇന്ത്യൻ ഭാഷകളിൽ സംസാരിക്കാം",
    voiceTipHeading: "മാംഗോ മിത്രയോട് മലയാളത്തിൽ സംസാരിക്കൂ",
    voiceTipBody:
      "മണ്ടി വില അലർട്ട് നൽകാനോ ഈർപ്പ രോഗസാധ്യത അറിയാനോ ഇല സ്കാനർ തുറക്കാനോ AI വോയ്സ് ബട്ടൺ അമർത്തുക.",
    organicStoreLabel: "ജൈവ സ്റ്റോർ",
    openAiStudioLabel: "AI സ്റ്റുഡിയോ",
    features: {
      scanner: {
        title: "AI ഇല & രോഗ ഫോട്ടോ സ്കാനർ",
        subtitle: "വേഗത്തിലുള്ള രോഗനിർണയം",
        description:
          "ഇല, പൂവ് അല്ലെങ്കിൽ കായ് ഫോട്ടോ അപ്‌ലോഡ് ചെയ്ത് നിങ്ങളുടെ ഭാഷയിൽ രോഗം കണ്ടെത്തി ജൈവ അല്ലെങ്കിൽ ചികിത്സാ ലിക്വിഡ് കാർട്ടിൽ ചേർക്കുക.",
        cta: "സ്കാനർ തുറക്കൂ",
        secondary: "ജൈവ പരിഹാരങ്ങൾ",
      },
      calendar: {
        title: "സീസണൽ സ്പ്രേ കലണ്ടർ",
        subtitle: "ഇനം & സംസ്ഥാന അടിസ്ഥാനത്തിൽ",
        description:
          "മാസതോറുമുള്ള തോട്ടം പരിപാലന പട്ടിക പിന്തുടർന്ന് പൂർത്തിയായവ ടിക്ക് ചെയ്യുക.",
        cta: "കലണ്ടർ തുറക്കൂ",
        secondary: "ഡോസേജ് കാൽക്കുലേറ്റർ",
      },
      profit: {
        title: "ലാഭവും വിളവും കാൽക്കുലേറ്റർ",
        subtitle: "മണ്ടി വിലയുമായി താരതമ്യം",
        description:
          "മരങ്ങൾ, വിളവ്, ചെലവുകൾ എന്നിവ നൽകി വരുമാനവും അറ്റ ലാഭവും ചാർട്ടായി കാണുക.",
        cta: "ലാഭം കണക്കാക്കൂ",
        secondary: "മണ്ടി ബോർഡ്",
      },
      ripenessSubs: {
        title: "പാകം ഗൈഡും ബോക്സ് പ്ലാനും",
        subtitle: "കാർബൈഡ് രഹിത വിതരണം",
        description:
          "സ്വാഭാവികമായി പഴുക്കുന്ന ഘട്ടങ്ങൾ അറിഞ്ഞ് ആഴ്ചതോറും മാങ്ങാ ബോക്സ് സബ്സ്ക്രിപ്ഷൻ നേടുക.",
        cta: "ബോക്സ് പ്ലാനുകൾ",
        secondary: "പാകം ഗൈഡ്",
      },
      voiceHumidity: {
        title: "വില അലർട്ടും ഈർപ്പ സാധ്യതയും",
        subtitle: "ശബ്ദവും കാലാവസ്ഥയും",
        description:
          "നിങ്ങളുടെ ഭാഷയിൽ സംസാരിച്ച് വില അലർട്ട് സെറ്റ് ചെയ്ത് ഈർപ്പ പൂപ്പൽ സാധ്യത പരിശോധിക്കുക.",
        cta: "സാധ്യത കാണൂ",
        secondary: "AI വോയ്സ്",
      },
      wholesale: {
        title: "ഹോൾസെയിൽ ക്വോട്ട് & സാമ്പിൾ",
        subtitle: "B2B & കയറ്റുമതി",
        description:
          "എക്സ്-ഫാം, കോൾഡ്-ചെയിൻ വിലകൾ താരതമ്യം ചെയ്ത് 2–5 കിലോ സാമ്പിൾ ബോക്സോ ബൾക്ക് ക്വോട്ടോ ആവശ്യപ്പെടുക.",
        cta: "ക്വോട്ട് ചോദിക്കൂ",
        secondary: "കയറ്റുമതി രേഖകൾ",
      },
    },
  },
  mr: {
    roleLabel: "स्मार्ट वैशिष्ट्ये केंद्र",
    heroTitle: "सर्व 6 आंबा स्मार्ट टूल्स",
    heroSubtitle:
      "तुमच्या स्वतःच्या भाषेत वाचा, ऐका आणि वापरा — रोग स्कॅनर, फवारणी कॅलेंडर, नफा गणक, बॉक्स प्लॅन, दर अलर्ट आणि घाऊक कोटेशन.",
    kpiAlerts: "दर अलर्ट",
    kpiAlertsHint: "सक्रिय मंडी लक्ष",
    kpiTasks: "पूर्ण कामे",
    kpiTasksHint: "बाग चेकलिस्ट प्रगती",
    kpiSubs: "सक्रिय बॉक्स प्लॅन",
    kpiSubsHint: "नियमित डिलिव्हरी",
    kpiQuotes: "घाऊक कोटेशन",
    kpiQuotesHint: "जतन केलेले अनुरोध",
    filterAll: "सर्व 6 टूल्स",
    filterFarmers: "शेतकऱ्यांसाठी",
    filterBuyers: "ग्राहकांसाठी",
    filterB2b: "व्यवसाय व आवाज",
    searchPlaceholder: "टूल्स शोधा (स्कॅनर, नफा, घाऊक…)",
    listenLabel: "ऐका",
    stopLabel: "थांबवा",
    explainLabel: "सोप्या भाषेत समजून घ्या",
    chooseLangHint: "कधीही भाषा बदला — सर्व 23 भारतीय भाषा",
    voiceTipTitle: "सर्व 23 भारतीय भाषांमध्ये बोला व ऐका",
    voiceTipHeading: "मँगो मित्राशी मराठीत बोला",
    voiceTipBody:
      "मंडी दर अलर्ट लावण्यासाठी, आर्द्रतेतील बुरशीचा धोका जाणून घेण्यासाठी किंवा पान स्कॅनर उघडण्यासाठी AI व्हॉइस बटण दाबा.",
    organicStoreLabel: "सेंद्रिय स्टोअर",
    openAiStudioLabel: "AI स्टुडिओ",
    features: {
      scanner: {
        title: "AI पान व रोग फोटो स्कॅनर",
        subtitle: "तात्काळ रोग ओळख",
        description:
          "आंब्याचे पान, मोहोर किंवा फळाचा फोटो अपलोड करून आपल्या भाषेत रोग ओळखा आणि योग्य सेंद्रिय किंवा औषध लिक्विड कार्टमध्ये जोडा.",
        cta: "स्कॅनर उघडा",
        secondary: "सेंद्रिय उपाय",
      },
      calendar: {
        title: "हंगामी फवारणी व काळजी कॅलेंडर",
        subtitle: "जात व राज्यानुसार",
        description:
          "महिनानिहाय बाग काळजी यादी पाहा, पूर्ण कामांना टिक करा आणि आवश्यक लिक्विड लगेच जोडा.",
        cta: "कॅलेंडर उघडा",
        secondary: "प्रमाण गणक",
      },
      profit: {
        title: "नफा व उत्पादन कॅल्क्युलेटर",
        subtitle: "मंडी दरांशी तुलना",
        description:
          "झाडे, उत्पादन, प्रत आणि खर्च टाकून एकूण उत्पन्न व निव्वळ नफ्याचा आलेख पाहा.",
        cta: "नफा काढा",
        secondary: "मंडी बोर्ड",
      },
      ripenessSubs: {
        title: "पिकवण मार्गदर्शक व बॉक्स प्लॅन",
        subtitle: "कार्बाइड-मुक्त वितरण",
        description:
          "नैसर्गिक पिकवण्याचे टप्पे आणि साठवण टिप्स जाणून घ्या व साप्ताहिक आंबा बॉक्स प्लॅन निवडा.",
        cta: "बॉक्स प्लॅन",
        secondary: "पिकवण गाइड",
      },
      voiceHumidity: {
        title: "दर अलर्ट व आर्द्रता रोग धोका",
        subtitle: "आवाज व हवामान आधारित",
        description:
          "तुमच्या भाषेत बोलून मंडी दर अलर्ट लावा आणि फवारणीपूर्वी आर्द्रतेचा बुरशीजन्य धोका तपासा.",
        cta: "धोका तपासा",
        secondary: "AI व्हॉइस",
      },
      wholesale: {
        title: "घाऊक कोटेशन व सॅम्पल बॉक्स",
        subtitle: "B2B व निर्यात",
        description:
          "एक्स-फार्म आणि कोल्ड-चेन दरांची तुलना करा, 2–5 किलो सॅम्पल बॉक्स किंवा मोठे कोटेशन मागवा.",
        cta: "कोटेशन मागवा",
        secondary: "निर्यात कागदपत्रे",
      },
    },
  },
  bn: {
    roleLabel: "স্মার্ট ফিচার্স হাব",
    heroTitle: "সব ৬টি আম স্মার্ট টুল",
    heroSubtitle:
      "নিজের ভাষায় পড়ুন, শুনুন ও ব্যবহার করুন — রোগ স্ক্যানার, স্প্রে ক্যালেন্ডার, লাভ হিসাব, বক্স প্ল্যান, দাম অ্যালার্ট ও পাইকারি কোট।",
    kpiAlerts: "দাম অ্যালার্ট",
    kpiAlertsHint: "সক্রিয় মান্ডি নজর",
    kpiTasks: "সম্পন্ন কাজ",
    kpiTasksHint: "বাগান তালিকা অগ্রগতি",
    kpiSubs: "সক্রিয় বক্স প্ল্যান",
    kpiSubsHint: "নিয়মিত ডেলিভারি",
    kpiQuotes: "পাইকারি কোট",
    kpiQuotesHint: "সংরক্ষিত অনুরোধ",
    filterAll: "সব ৬টি টুল",
    filterFarmers: "কৃষকদের জন্য",
    filterBuyers: "ক্রেতা ও পরিবার",
    filterB2b: "ব্যবসা ও ভয়েস",
    searchPlaceholder: "ফিচার খুঁজুন (স্ক্যানার, লাভ, পাইকারি…)",
    listenLabel: "শুনুন",
    stopLabel: "থামান",
    explainLabel: "সহজভাবে বুঝুন",
    chooseLangHint: "যেকোনো সময় ভাষা বদলান — ২৩টি ভারতীয় ভাষা",
    voiceTipTitle: "২৩টি ভারতীয় ভাষায় বলুন ও শুনুন",
    voiceTipHeading: "ম্যাংগো মিত্রের সাথে বাংলায় কথা বলুন",
    voiceTipBody:
      "মান্ডি দাম অ্যালার্ট দিতে, আর্দ্রতায় ছত্রাক ঝুঁকি জানতে বা পাতা স্ক্যানার খুলতে AI ভয়েস বোতাম চাপুন।",
    organicStoreLabel: "জৈব স্টোর",
    openAiStudioLabel: "AI স্টুডিও",
    features: {
      scanner: {
        title: "AI পাতা ও রোগ ফটো স্ক্যানার",
        subtitle: "তাৎক্ষণিক রোগ নির্ণয়",
        description:
          "আমের পাতা, মুকুল বা ফলের ছবি আপলোড করে নিজের ভাষায় রোগ চিনুন ও জৈব বা চিকিৎসা লিকুইড কার্টে যোগ করুন।",
        cta: "স্ক্যানার খুলুন",
        secondary: "জৈব প্রতিকার",
      },
      calendar: {
        title: "মৌসুমি স্প্রে ও পরিচর্যা ক্যালেন্ডার",
        subtitle: "জাত ও রাজ্য অনুযায়ী",
        description:
          "মাসওয়ারি বাগান পরিচর্যার তালিকা দেখুন, সম্পন্ন কাজে টিক দিন এবং প্রয়োজনীয় লিকুইড যোগ করুন।",
        cta: "ক্যালেন্ডার খুলুন",
        secondary: "মাত্রা হিসাব",
      },
      profit: {
        title: "লাভ ও ফলন ক্যালকুলেটর",
        subtitle: "মান্ডি দরের সাথে তুলনা",
        description:
          "গাছ, ফলন, গ্রেড ও খরচ দিয়ে আয় ও নিট লাভের চার্ট দেখুন।",
        cta: "লাভ হিসাব করুন",
        secondary: "মান্ডি বোর্ড",
      },
      ripenessSubs: {
        title: "পাকা গাইড ও বক্স প্ল্যান",
        subtitle: "কার্বাইড-মুক্ত ডেলিভারি",
        description:
          "প্রাকৃতিক পাকার ধাপ ও সংরক্ষণ টিপস জানুন এবং সাপ্তাহিক আম বক্স প্ল্যান নিন।",
        cta: "বক্স প্ল্যান",
        secondary: "পাকা গাইড",
      },
      voiceHumidity: {
        title: "দাম অ্যালার্ট ও আর্দ্রতা ঝুঁকি",
        subtitle: "ভয়েস ও আবহাওয়া ভিত্তিক",
        description:
          "নিজের ভাষায় বলে দাম অ্যালার্ট সেট করুন ও স্প্রের আগে আর্দ্রতার ছত্রাক ঝুঁকি যাচাই করুন।",
        cta: "ঝুঁকি দেখুন",
        secondary: "AI ভয়েস",
      },
      wholesale: {
        title: "পাইকারি কোট ও স্যাম্পল বক্স",
        subtitle: "B2B ও রপ্তানি",
        description:
          "এক্স-ফার্ম ও কোল্ড-চেইন দরের তুলনা করুন এবং ২–৫ কেজি স্যাম্পল বক্স বা বড় কোট চান।",
        cta: "কোট চান",
        secondary: "রপ্তানি নথি",
      },
    },
  },
  gu: {
    roleLabel: "સ્માર્ટ ફીચર્સ હબ",
    heroTitle: "બધા 6 કેરી સ્માર્ટ ટૂલ્સ",
    heroSubtitle:
      "તમારી ભાષામાં વાંચો, સાંભળો અને વાપરો — રોગ સ્કેનર, છંટકાવ કેલેન્ડર, નફો ગણતરી, બોક્સ પ્લાન, ભાવ એલર્ટ અને જથ્થાબંધ ક્વોટ.",
    kpiAlerts: "ભાવ એલર્ટ",
    kpiAlertsHint: "સક્રિય મંડી નજર",
    kpiTasks: "પૂર્ણ કાર્યો",
    kpiTasksHint: "બગીચા ચેકલિસ્ટ",
    kpiSubs: "સક્રિય બોક્સ પ્લાન",
    kpiSubsHint: "નિયમિત ડિલિવરી",
    kpiQuotes: "જથ્થાબંધ ક્વોટ",
    kpiQuotesHint: "સાચવેલી વિનંતીઓ",
    filterAll: "બધા 6 ટૂલ્સ",
    filterFarmers: "ખેડૂતો માટે",
    filterBuyers: "ગ્રાહકો માટે",
    filterB2b: "વેપાર & વોઇસ",
    searchPlaceholder: "ટૂલ શોધો (સ્કેનર, નફો, જથ્થાબંધ…)",
    listenLabel: "સાંભળો",
    stopLabel: "રોકો",
    explainLabel: "સરળ રીતે સમજો",
    chooseLangHint: "ગમે ત્યારે ભાષા બદલો — 23 ભારતીય ભાષાઓ",
    voiceTipTitle: "23 ભારતીય ભાષાઓમાં બોલો & સાંભળો",
    voiceTipHeading: "મેંગો મિત્ર સાથે ગુજરાતીમાં વાત કરો",
    voiceTipBody:
      "મંડી ભાવ એલર્ટ મૂકવા, ભેજથી થતા રોગનું જોખમ જાણવા અથવા પાન સ્કેનર ખોલવા AI વોઇસ બટન દબાવો.",
    organicStoreLabel: "ઓર્ગેનિક સ્ટોર",
    openAiStudioLabel: "AI સ્ટુડિયો",
    features: {
      scanner: {
        title: "AI પાન & રોગ ફોટો સ્કેનર",
        subtitle: "તાત્કાલિક ફોટો તપાસ",
        description:
          "પાન, મોર કે ફળનો ફોટો અપલોડ કરી તમારી ભાષામાં રોગ ઓળખો અને યોગ્ય ઓર્ગેનિક કે દવા લિક્વિડ કાર્ટમાં ઉમેરો.",
        cta: "સ્કેનર ખોલો",
        secondary: "ઓર્ગેનિક ઉપાય",
      },
      calendar: {
        title: "મોસમી છંટકાવ કેલેન્ડર",
        subtitle: "જાત & રાજ્ય મુજબ",
        description:
          "મહિના મુજબ બગીચા સંભાળ યાદી જુઓ, પૂર્ણ કામોને ટિક કરો અને જરૂરી લિક્વિડ ઉમેરો.",
        cta: "કેલેન્ડર ખોલો",
        secondary: "ડોઝ ગણતરી",
      },
      profit: {
        title: "નફો & ઉત્પાદન કેલ્ક્યુલેટર",
        subtitle: "મંડી ભાવ સાથે સરખામણી",
        description:
          "વૃક્ષો, ઉત્પાદન અને ખર્ચ નાખી આવક અને ચોખ્ખા નફાનો ચાર્ટ જુઓ.",
        cta: "નફો ગણો",
        secondary: "મંડી બોર્ડ",
      },
      ripenessSubs: {
        title: "પાક માર્ગદર્શિકા & બોક્સ પ્લાન",
        subtitle: "કાર્બાઇડ-મુક્ત ડિલિવરી",
        description:
          "કુદરતી પાકવાના તબક્કા જાણો અને સાપ્તાહિક કેરી બોક્સ પ્લાન મેળવો.",
        cta: "બોક્સ પ્લાન",
        secondary: "પાક ગાઇડ",
      },
      voiceHumidity: {
        title: "ભાવ એલર્ટ & ભેજ જોખમ",
        subtitle: "વોઇસ & હવામાન આધારિત",
        description:
          "તમારી ભાષામાં બોલીને ભાવ એલર્ટ મૂકો અને છંટકાવ પહેલા ભેજનું ફૂગ જોખમ તપાસો.",
        cta: "જોખમ તપાસો",
        secondary: "AI વોઇસ",
      },
      wholesale: {
        title: "જથ્થાબંધ ક્વોટ & સેમ્પલ બોક્સ",
        subtitle: "B2B & નિકાસ",
        description:
          "એક્સ-ફાર્મ અને કોલ્ડ-ચેન ભાવ સરખાવી 2–5 કિલો સેમ્પલ બોક્સ અથવા મોટા ક્વોટ માગો.",
        cta: "ક્વોટ માગો",
        secondary: "નિકાસ દસ્તાવેજો",
      },
    },
  },
  pa: {
    roleLabel: "ਸਮਾਰਟ ਫੀਚਰ ਹੱਬ",
    heroTitle: "ਸਾਰੇ 6 ਅੰਬ ਸਮਾਰਟ ਟੂਲ",
    heroSubtitle:
      "ਆਪਣੀ ਭਾਸ਼ਾ ਵਿੱਚ ਪੜ੍ਹੋ, ਸੁਣੋ ਤੇ ਵਰਤੋ — ਰੋਗ ਸਕੈਨਰ, ਸਪਰੇਅ ਕੈਲੰਡਰ, ਲਾਭ ਕੈਲਕੁਲੇਟਰ, ਬਾਕਸ ਪਲਾਨ, ਰੇਟ ਅਲਰਟ ਅਤੇ ਥੋਕ ਕੋਟ।",
    kpiAlerts: "ਰੇਟ ਅਲਰਟ",
    kpiAlertsHint: "ਸਰਗਰਮ ਮੰਡੀ ਨਿਗਰਾਨੀ",
    kpiTasks: "ਪੂਰੇ ਕੰਮ",
    kpiTasksHint: "ਬਾਗ ਚੈੱਕਲਿਸਟ ਪ੍ਰਗਤੀ",
    kpiSubs: "ਸਰਗਰਮ ਬਾਕਸ ਪਲਾਨ",
    kpiSubsHint: "ਲਗਾਤਾਰ ਡਿਲੀਵਰੀ",
    kpiQuotes: "ਥੋਕ ਕੋਟ",
    kpiQuotesHint: "ਸੰਭਾਲੀਆਂ ਬੇਨਤੀਆਂ",
    filterAll: "ਸਾਰੇ 6 ਟੂਲ",
    filterFarmers: "ਕਿਸਾਨਾਂ ਲਈ",
    filterBuyers: "ਖਰੀਦਦਾਰਾਂ ਲਈ",
    filterB2b: "ਵਪਾਰ ਤੇ ਵੌਇਸ",
    searchPlaceholder: "ਫੀਚਰ ਲੱਭੋ (ਸਕੈਨਰ, ਲਾਭ, ਥੋਕ…)",
    listenLabel: "ਸੁਣੋ",
    stopLabel: "ਰੋਕੋ",
    explainLabel: "ਸੌਖੇ ਸ਼ਬਦਾਂ ਵਿੱਚ ਸਮਝੋ",
    chooseLangHint: "ਕਿਸੇ ਵੀ ਵੇਲੇ ਭਾਸ਼ਾ ਬਦਲੋ — 23 ਭਾਰਤੀ ਭਾਸ਼ਾਵਾਂ",
    voiceTipTitle: "23 ਭਾਰਤੀ ਭਾਸ਼ਾਵਾਂ ਵਿੱਚ ਬੋਲੋ ਤੇ ਸੁਣੋ",
    voiceTipHeading: "ਮੈਂਗੋ ਮਿੱਤਰ ਨਾਲ ਪੰਜਾਬੀ ਵਿੱਚ ਗੱਲ ਕਰੋ",
    voiceTipBody:
      "ਮੰਡੀ ਰੇਟ ਅਲਰਟ ਲਗਾਉਣ, ਨਮੀ ਦੇ ਰੋਗ ਖਤਰੇ ਬਾਰੇ ਪੁੱਛਣ ਜਾਂ ਪੱਤਾ ਸਕੈਨਰ ਖੋਲ੍ਹਣ ਲਈ AI ਵੌਇਸ ਬਟਨ ਦਬਾਓ।",
    organicStoreLabel: "ਆਰਗੈਨਿਕ ਸਟੋਰ",
    openAiStudioLabel: "AI ਸਟੂਡੀਓ",
    features: {
      scanner: {
        title: "AI ਪੱਤਾ ਤੇ ਰੋਗ ਫੋਟੋ ਸਕੈਨਰ",
        subtitle: "ਤੁਰੰਤ ਫੋਟੋ ਜਾਂਚ",
        description:
          "ਪੱਤੇ, ਬੂਰ ਜਾਂ ਫਲ ਦੀ ਫੋਟੋ ਅਪਲੋਡ ਕਰਕੇ ਆਪਣੀ ਭਾਸ਼ਾ ਵਿੱਚ ਰੋਗ ਪਛਾਣੋ ਅਤੇ ਢੁੱਕਵਾਂ ਲਿਕਵਿਡ ਕਾਰਟ ਵਿੱਚ ਜੋੜੋ।",
        cta: "ਸਕੈਨਰ ਖੋਲ੍ਹੋ",
        secondary: "ਆਰਗੈਨਿਕ ਉਪਾਅ",
      },
      calendar: {
        title: "ਮੌਸਮੀ ਸਪਰੇਅ ਕੈਲੰਡਰ",
        subtitle: "ਕਿਸਮ ਤੇ ਰਾਜ ਅਨੁਸਾਰ",
        description:
          "ਮਹੀਨਾਵਾਰ ਬਾਗ ਸੰਭਾਲ ਸੂਚੀ ਦੇਖੋ, ਪੂਰੇ ਕੀਤੇ ਕੰਮ ਟਿੱਕ ਕਰੋ ਅਤੇ ਲੋੜੀਂਦਾ ਲਿਕਵਿਡ ਜੋੜੋ।",
        cta: "ਕੈਲੰਡਰ ਖੋਲ੍ਹੋ",
        secondary: "ਮਾਤਰਾ ਕੈਲਕੁਲੇਟਰ",
      },
      profit: {
        title: "ਲਾਭ ਤੇ ਝਾੜ ਕੈਲਕੁਲੇਟਰ",
        subtitle: "ਮੰਡੀ ਰੇਟਾਂ ਨਾਲ ਤੁਲਨਾ",
        description:
          "ਰੁੱਖ, ਝਾੜ ਤੇ ਖਰਚੇ ਪਾ ਕੇ ਆਮਦਨ ਅਤੇ ਸ਼ੁੱਧ ਲਾਭ ਦਾ ਚਾਰਟ ਦੇਖੋ।",
        cta: "ਲਾਭ ਜੋੜੋ",
        secondary: "ਮੰਡੀ ਬੋਰਡ",
      },
      ripenessSubs: {
        title: "ਪੱਕਣ ਗਾਈਡ ਤੇ ਬਾਕਸ ਪਲਾਨ",
        subtitle: "ਕਾਰਬਾਈਡ-ਮੁਕਤ ਡਿਲੀਵਰੀ",
        description:
          "ਕੁਦਰਤੀ ਪੱਕਣ ਦੇ ਪੜਾਅ ਜਾਣੋ ਅਤੇ ਹਫ਼ਤਾਵਾਰੀ ਅੰਬ ਬਾਕਸ ਪਲਾਨ ਪ੍ਰਬੰਧਿਤ ਕਰੋ।",
        cta: "ਬਾਕਸ ਪਲਾਨ",
        secondary: "ਪੱਕਣ ਗਾਈਡ",
      },
      voiceHumidity: {
        title: "ਰੇਟ ਅਲਰਟ ਤੇ ਨਮੀ ਖਤਰਾ",
        subtitle: "ਵੌਇਸ ਤੇ ਮੌਸਮ ਆਧਾਰਿਤ",
        description:
          "ਆਪਣੀ ਭਾਸ਼ਾ ਵਿੱਚ ਬੋਲ ਕੇ ਮੰਡੀ ਰੇਟ ਅਲਰਟ ਲਗਾਓ ਅਤੇ ਸਪਰੇਅ ਤੋਂ ਪਹਿਲਾਂ ਨਮੀ ਦਾ ਉੱਲੀ ਖਤਰਾ ਜਾਂਚੋ।",
        cta: "ਖਤਰਾ ਜਾਂਚੋ",
        secondary: "AI ਵੌਇਸ",
      },
      wholesale: {
        title: "ਥੋਕ ਕੋਟ ਤੇ ਸੈਂਪਲ ਬਾਕਸ",
        subtitle: "B2B ਤੇ ਨਿਰਯਾਤ",
        description:
          "ਐਕਸ-ਫਾਰਮ ਤੇ ਕੋਲਡ-ਚੇਨ ਰੇਟਾਂ ਦੀ ਤੁਲਨਾ ਕਰਕੇ ਸੈਂਪਲ ਬਾਕਸ ਜਾਂ ਵੱਡਾ ਥੋਕ ਕੋਟ ਮੰਗੋ।",
        cta: "ਕੋਟ ਮੰਗੋ",
        secondary: "ਨਿਰਯਾਤ ਕਾਗਜ਼",
      },
    },
  },
  or: {
    roleLabel: "ସ୍ମାର୍ଟ ଫିଚର ହବ୍",
    heroTitle: "ସମସ୍ତ 6 ଆମ୍ବ ସ୍ମାର୍ଟ ଟୁଲ୍",
    heroSubtitle:
      "ନିଜ ଭାଷାରେ ପଢ଼ନ୍ତୁ, ଶୁଣନ୍ତୁ ଓ ବ୍ୟବହାର କରନ୍ତୁ — ରୋଗ ସ୍କାନର, ସ୍ପ୍ରେ କ୍ୟାଲେଣ୍ଡର, ଲାଭ ହିସାବ, ବକ୍ସ ପ୍ଲାନ୍, ଦର ଆଲର୍ଟ ଓ ପାଇକାରୀ କୋଟ୍।",
    kpiAlerts: "ଦର ଆଲର୍ଟ",
    kpiAlertsHint: "ସକ୍ରିୟ ମଣ୍ଡି ନଜର",
    kpiTasks: "ସମ୍ପୂର୍ଣ୍ଣ କାମ",
    kpiTasksHint: "ବଗିଚା ପ୍ରଗତି",
    kpiSubs: "ସକ୍ରିୟ ବକ୍ସ ପ୍ଲାନ୍",
    kpiSubsHint: "ନିୟମିତ ଡେଲିଭରି",
    kpiQuotes: "ପାଇକାରୀ କୋଟ୍",
    kpiQuotesHint: "ସାଇତା ଅନୁରୋଧ",
    filterAll: "ସମସ୍ତ 6 ଟୁଲ୍",
    filterFarmers: "ଚାଷୀଙ୍କ ପାଇଁ",
    filterBuyers: "କ୍ରେତାଙ୍କ ପାଇଁ",
    filterB2b: "ବ୍ୟବସାୟ ଓ ଭଏସ୍",
    searchPlaceholder: "ଟୁଲ୍ ଖୋଜନ୍ତୁ (ସ୍କାନର, ଲାଭ, ପାଇକାରୀ…)",
    listenLabel: "ଶୁଣନ୍ତୁ",
    stopLabel: "ରୋକନ୍ତୁ",
    explainLabel: "ସହଜରେ ବୁଝନ୍ତୁ",
    chooseLangHint: "ଯେକୌଣସି ସମୟରେ ଭାଷା ବଦଳାନ୍ତୁ — 23 ଭାରତୀୟ ଭାଷା",
    voiceTipTitle: "23 ଭାରତୀୟ ଭାଷାରେ କୁହନ୍ତୁ ଓ ଶୁଣନ୍ତୁ",
    voiceTipHeading: "ମ୍ୟାଙ୍ଗୋ ମିତ୍ର ସହିତ ଓଡ଼ିଆରେ କଥା ହୁଅନ୍ତୁ",
    voiceTipBody:
      "ମଣ୍ଡି ଦର ଆଲର୍ଟ ଦେବାକୁ, ଆର୍ଦ୍ରତା ରୋଗ ବିପଦ ଜାଣିବାକୁ ବା ପତ୍ର ସ୍କାନର ଖୋଲିବାକୁ AI ଭଏସ୍ ବଟନ୍ ଦବାନ୍ତୁ।",
    organicStoreLabel: "ଜୈବିକ ଷ୍ଟୋର",
    openAiStudioLabel: "AI ଷ୍ଟୁଡିଓ",
    features: {
      scanner: {
        title: "AI ପତ୍ର ଓ ରୋଗ ଫଟୋ ସ୍କାନର",
        subtitle: "ତୁରନ୍ତ ରୋଗ ଚିହ୍ନଟ",
        description:
          "ପତ୍ର, ବଉଳ ବା ଫଳର ଫଟୋ ଅପଲୋଡ୍ କରି ନିଜ ଭାଷାରେ ରୋଗ ଜାଣନ୍ତୁ ଓ ସଠିକ୍ ଲିକ୍ୱିଡ୍ କାର୍ଟରେ ଯୋଡ଼ନ୍ତୁ।",
        cta: "ସ୍କାନର ଖୋଲନ୍ତୁ",
        secondary: "ଜୈବିକ ଉପାୟ",
      },
      calendar: {
        title: "ମୌସୁମୀ ସ୍ପ୍ରେ କ୍ୟାଲେଣ୍ଡର",
        subtitle: "କିସମ ଓ ରାଜ୍ୟ ଅନୁଯାୟୀ",
        description:
          "ମାସିକ ବଗିଚା ଯତ୍ନ ତାଲିକା ଦେଖନ୍ତୁ, କାମ ଶେଷ ହେଲେ ଟିକ୍ କରନ୍ତୁ।",
        cta: "କ୍ୟାଲେଣ୍ଡର ଖୋଲନ୍ତୁ",
        secondary: "ମାତ୍ରା ହିସାବ",
      },
      profit: {
        title: "ଲାଭ ଓ ଅମଳ କ୍ୟାଲକୁଲେଟର",
        subtitle: "ମଣ୍ଡି ଦର ସହ ତୁଳନା",
        description:
          "ଗଛ, ଅମଳ ଓ ଖର୍ଚ୍ଚ ଦେଇ ଆୟ ଓ ଲାଭ ଚାର୍ଟ ଦେଖନ୍ତୁ।",
        cta: "ଲାଭ ହିସାବ",
        secondary: "ମଣ୍ଡି ବୋର୍ଡ",
      },
      ripenessSubs: {
        title: "ପାଚିବା ଗାଇଡ୍ ଓ ବକ୍ସ ପ୍ଲାନ୍",
        subtitle: "କାର୍ବାଇଡ୍ ମୁକ୍ତ ଡେଲିଭରି",
        description:
          "ପ୍ରାକୃତିକ ପାଚିବା ଧାରା ଜାଣନ୍ତୁ ଓ ସାପ୍ତାହିକ ଆମ୍ବ ବକ୍ସ ପ୍ଲାନ୍ ନିଅନ୍ତୁ।",
        cta: "ବକ୍ସ ପ୍ଲାନ୍",
        secondary: "ପାଚିବା ଗାଇଡ୍",
      },
      voiceHumidity: {
        title: "ଦର ଆଲର୍ଟ ଓ ଆର୍ଦ୍ରତା ବିପଦ",
        subtitle: "ଭଏସ୍ ଓ ପାଣିପାଗ ଆଧାରିତ",
        description:
          "ନିଜ ଭାଷାରେ କହି ଦର ଆଲର୍ଟ ଦିଅନ୍ତୁ ଓ ସ୍ପ୍ରେ ପୂର୍ବରୁ ଆର୍ଦ୍ରତା ଫଙ୍ଗସ୍ ବିପଦ ଯାଞ୍ଚ କରନ୍ତୁ।",
        cta: "ବିପଦ ଯାଞ୍ଚ",
        secondary: "AI ଭଏସ୍",
      },
      wholesale: {
        title: "ପାଇକାରୀ କୋଟ୍ ଓ ସାମ୍ପଲ୍ ବକ୍ସ",
        subtitle: "B2B ଓ ରପ୍ତାନି",
        description:
          "ଏକ୍ସ-ଫାର୍ମ ଓ କୋଲ୍ଡ-ଚେନ୍ ଦର ତୁଳନା କରି ସାମ୍ପଲ୍ ବା ବଡ଼ କୋଟ୍ ମାଗନ୍ତୁ।",
        cta: "କୋଟ୍ ମାଗନ୍ତୁ",
        secondary: "ରପ୍ତାନି କାଗଜ",
      },
    },
  },
  as: {
    roleLabel: "স্মাৰ্ট ফিচাৰ হাব",
    heroTitle: "সকলো ৬টা আম স্মাৰ্ট টুল",
    heroSubtitle:
      "নিজৰ ভাষাত পঢ়ক, শুনক আৰু ব্যৱহাৰ কৰক — ৰোগ স্কেনাৰ, স্প্ৰে কেলেণ্ডাৰ, লাভ হিচাপ, বক্স প্লেন, দাম এলাৰ্ট আৰু পাইকাৰী কোট।",
    kpiAlerts: "দাম এলাৰ্ট",
    kpiAlertsHint: "সক্ৰিয় মাণ্ডি নজৰ",
    kpiTasks: "সম্পূৰ্ণ কাম",
    kpiTasksHint: "বাগান তালিকা অগ্ৰগতি",
    kpiSubs: "সক্ৰিয় বক্স প্লেন",
    kpiSubsHint: "নিয়মীয়া ডেলিভাৰী",
    kpiQuotes: "পাইকাৰী কোট",
    kpiQuotesHint: "সংৰক্ষিত অনুৰোধ",
    filterAll: "সকলো ৬টা টুল",
    filterFarmers: "কৃষকৰ বাবে",
    filterBuyers: "ক্ৰেতাৰ বাবে",
    filterB2b: "ব্যৱসায় ও ভয়েচ",
    searchPlaceholder: "টুল বিচাৰক (স্কেনাৰ, লাভ, পাইকাৰী…)",
    listenLabel: "শুনক",
    stopLabel: "ৰখাওক",
    explainLabel: "সহজকৈ বুজক",
    chooseLangHint: "যিকোনো সময়ত ভাষা সলনি কৰক — ২৩টা ভাৰতীয় ভাষা",
    voiceTipTitle: "২৩টা ভাৰতীয় ভাষাত কওক আৰু শুনক",
    voiceTipHeading: "মেংগো মিত্ৰৰ সৈতে অসমীয়াত কথা পাতক",
    voiceTipBody:
      "মাণ্ডি দাম এলাৰ্ট লগাবলৈ, আৰ্দ্ৰতাৰ ৰোগ বিপদ জানিবলৈ বা পাত স্কেনাৰ খুলিবলৈ AI ভয়েচ বুটাম টিপক।",
    organicStoreLabel: "জৈৱিক ষ্ট'ৰ",
    openAiStudioLabel: "AI ষ্টুডিঅ'",
    features: {
      scanner: {
        title: "AI পাত ও ৰোগ ফটো স্কেনাৰ",
        subtitle: "তৎকালীন ৰোগ নিৰ্ণয়",
        description:
          "আমৰ পাত, ফুল বা ফলৰ ফটো আপলোড কৰি নিজৰ ভাষাত ৰোগ চিনাক্ত কৰক আৰু জৈৱিক বা চিকিৎসা লিকুইড কাৰ্টত যোগ কৰক।",
        cta: "স্কেনাৰ খোলক",
        secondary: "জৈৱিক উপায়",
      },
      calendar: {
        title: "বতৰীয়া স্প্ৰে কেলেণ্ডাৰ",
        subtitle: "জাত ও ৰাজ্য অনুসৰি",
        description:
          "মাহেকীয়া বাগানৰ যত্ন তালিকা অনুসৰণ কৰক আৰু সম্পূৰ্ণ কামত টিক দিয়ক।",
        cta: "কেলেণ্ডাৰ খোলক",
        secondary: "মাত্ৰা হিচাপ",
      },
      profit: {
        title: "লাভ ও উৎপাদন কেলকুলেটৰ",
        subtitle: "মাণ্ডি দৰৰ সৈতে তুলনা",
        description:
          "গছ, উৎপাদন আৰু খৰচ দি আয় ও নিট লাভৰ চাৰ্ট চাওক।",
        cta: "লাভ হিচাপ কৰক",
        secondary: "মাণ্ডি ব'ৰ্ড",
      },
      ripenessSubs: {
        title: "পকা গাইড ও বক্স প্লেন",
        subtitle: "কাৰ্বাইড-মুক্ত ডেলিভাৰী",
        description:
          "প্ৰাকৃতিকভাৱে পকাৰ স্তৰ জানক আৰু সাপ্তাহিক আম বক্স প্লেন লওক।",
        cta: "বক্স প্লেন",
        secondary: "পকা গাইড",
      },
      voiceHumidity: {
        title: "দাম এলাৰ্ট ও আৰ্দ্ৰতা বিপদ",
        subtitle: "ভয়েচ ও বতৰ ভিত্তিক",
        description:
          "নিজৰ ভাষাত কৈ দাম এলাৰ্ট লগাওক আৰু স্প্ৰেৰ আগতে আৰ্দ্ৰতাৰ ভেঁকুৰ বিপদ চাওক।",
        cta: "বিপদ চাওক",
        secondary: "AI ভয়েচ",
      },
      wholesale: {
        title: "পাইকাৰী কোট ও চেম্পল বক্স",
        subtitle: "B2B ও ৰপ্তানি",
        description:
          "এক্স-ফাৰ্ম আৰু ক'ল্ড-চেইন দৰ তুলনা কৰি চেম্পল বক্স বা ডাঙৰ কোট বিচাৰক।",
        cta: "কোট বিচাৰক",
        secondary: "ৰপ্তানি নথি",
      },
    },
  },
  ur: {
    roleLabel: "اسمارٹ فیچرز ہب",
    heroTitle: "تمام 6 آم اسمارٹ ٹولز",
    heroSubtitle:
      "اپنی زبان میں پڑھیں، سنیں اور استعمال کریں — بیماری اسکینر، اسپرے کیلنڈر، منافع کیلکولیٹر، باکس پلان، نرخ الرٹ اور ہول سیل کوٹیشن۔",
    kpiAlerts: "نرخ الرٹس",
    kpiAlertsHint: "فعال منڈی نگرانی",
    kpiTasks: "مکمل کام",
    kpiTasksHint: "باغ کی فہرست",
    kpiSubs: "فعال باکس پلان",
    kpiSubsHint: "باقاعدہ ترسیل",
    kpiQuotes: "ہول سیل کوٹس",
    kpiQuotesHint: "محفوظ درخواستیں",
    filterAll: "تمام 6 ٹولز",
    filterFarmers: "کسانوں کے لیے",
    filterBuyers: "خریداروں کے لیے",
    filterB2b: "تجارت اور آواز",
    searchPlaceholder: "فیچر تلاش کریں (اسکینر، منافع، تھوک…)",
    listenLabel: "سنیں",
    stopLabel: "روکیں",
    explainLabel: "آسان زبان میں سمجھیں",
    chooseLangHint: "کسی بھی وقت زبان بدلیں — 23 بھارتی زبانیں",
    voiceTipTitle: "23 بھارتی زبانوں میں بولیں اور سنیں",
    voiceTipHeading: "مینگو متر سے اردو میں بات کریں",
    voiceTipBody:
      "منڈی ریٹ الرٹ لگانے، نمی سے پھپھوندی کا خطرہ جاننے یا پتا اسکینر کھولنے کے لیے AI وائس بٹن دبائیں۔",
    organicStoreLabel: "نامیاتی اسٹور",
    openAiStudioLabel: "AI اسٹوڈیو",
    features: {
      scanner: {
        title: "AI پتا و بیماری فوٹو اسکینر",
        subtitle: "فوری تشخیص",
        description:
          "آم کے پتے، بور یا پھل کی تصویر اپلوڈ کر کے اپنی زبان میں بیماری پہچانیں اور مناسب لیکوئڈ کارٹ میں شامل کریں۔",
        cta: "اسکینر کھولیں",
        secondary: "نامیاتی علاج",
      },
      calendar: {
        title: "موسمی اسپرے کیلنڈر",
        subtitle: "قسم اور ریاست کے مطابق",
        description:
          "ماہانہ باغ نگہداشت کی فہرست دیکھیں، مکمل کام پر ٹک لگائیں اور ضروری لیکوئڈ شامل کریں۔",
        cta: "کیلنڈر کھولیں",
        secondary: "مقدار حساب",
      },
      profit: {
        title: "منافع و پیداوار کیلکولیٹر",
        subtitle: "منڈی نرخ سے موازنہ",
        description:
          "درخت، پیداوار اور اخراجات درج کر کے آمدنی اور خالص منافع کا چارٹ دیکھیں۔",
        cta: "منافع نکالیں",
        secondary: "منڈی بورڈ",
      },
      ripenessSubs: {
        title: "پکنے کا گائیڈ اور باکس پلان",
        subtitle: "کاربائیڈ فری ترسیل",
        description:
          "قدرتی پکنے کے مراحل جانیں اور ہفتہ وار آم باکس پلان حاصل کریں۔",
        cta: "باکس پلان",
        secondary: "پکنے کا گائیڈ",
      },
      voiceHumidity: {
        title: "نرخ الرٹ اور نمی کا خطرہ",
        subtitle: "آواز اور موسم کے مطابق",
        description:
          "اپنی زبان میں بول کر منڈی ریٹ الرٹ لگائیں اور اسپرے سے پہلے نمی سے پھپھوندی کا خطرہ جانچیں۔",
        cta: "خطرہ دیکھیں",
        secondary: "AI وائس",
      },
      wholesale: {
        title: "تھوک کوٹیشن اور سیمپل باکس",
        subtitle: "B2B اور برآمد",
        description:
          "ایکس فارم اور کولڈ چین قیمتوں کا موازنہ کریں اور سیمپل باکس یا بڑا کوٹ مانگیں۔",
        cta: "کوٹ مانگیں",
        secondary: "برآمدی دستاویز",
      },
    },
  },
  kok: {
    roleLabel: "स्मार्ट सुविधा केंद्र",
    heroTitle: "सगळीं 6 आंबे स्मार्ट साधनां",
    heroSubtitle:
      "तुमच्या भाशेंत वाचात, आयकात आनी वापरात — रोग स्कॅनर, फवारणी कॅलेंडर, नफो मेजणी, बॉक्स प्लॅन, दर अलर्ट आनी घाऊक कोट.",
    kpiAlerts: "दर अलर्ट",
    kpiAlertsHint: "सक्रिय मंडी नजर",
    kpiTasks: "पूर्ण कामां",
    kpiTasksHint: "बाग यादी प्रगती",
    kpiSubs: "सक्रिय बॉक्स प्लॅन",
    kpiSubsHint: "नियमित डिलिव्हरी",
    kpiQuotes: "घाऊक कोट",
    kpiQuotesHint: "सांठयिल्ल्यो मागण्यो",
    filterAll: "सगळीं 6 साधनां",
    filterFarmers: "शेतकारांखातीर",
    filterBuyers: "गिरायकांखातीर",
    filterB2b: "वेपार व आवाज",
    searchPlaceholder: "साधन सोदात (स्कॅनर, नफो, घाऊक…)",
    listenLabel: "आयकात",
    stopLabel: "थांबयात",
    explainLabel: "सोप्या भाशेंत समजात",
    chooseLangHint: "केन्नाय भास बदलात — 23 भारतीय भासो",
    voiceTipTitle: "23 भारतीय भासांनी उलयत आनी आयकात",
    voiceTipHeading: "मँगो मित्राकडे कोंकणींत उलयत",
    voiceTipBody:
      "मंडी दर अलर्ट दवरपाक, ओलसाण रोग धोकें जाणपाक वा पान स्कॅनर उघडपाक AI व्हॉइस बटन दामयात.",
    organicStoreLabel: "सेंद्रिय स्टोअर",
    openAiStudioLabel: "AI स्टुडिओ",
    features: {
      scanner: {
        title: "AI पान आनी रोग फोटो स्कॅनर",
        subtitle: "ताकतिकेन रोग ओळख",
        description:
          "पान, मोहोर वा फळाचो फोटो घालून तुमच्या भाशेंत रोग वळखात आनी योग्य लिक्विड कार्टांत घालात.",
        cta: "स्कॅनर उघडात",
        secondary: "सेंद्रिय उपाय",
      },
      calendar: {
        title: "हंगामी फवारणी कॅलेंडर",
        subtitle: "जात आनी राज्याप्रमाण",
        description: "म्हयन्याची बाग काळजी यादी पळयात आनी जाल्या कामांक टिक करात.",
        cta: "कॅलेंडर उघडात",
        secondary: "माप मेजणी",
      },
      profit: {
        title: "नफो आनी उत्पन्न कॅल्क्युलेटर",
        subtitle: "मंडी दराकडेन तुलना",
        description: "झाडां, उत्पन्न आनी खर्च घालून येणावळ आनी नफो पळयात.",
        cta: "नफो काडात",
        secondary: "मंडी बोर्ड",
      },
      ripenessSubs: {
        title: "पिकपाचो मार्ग आनी बॉक्स प्लॅन",
        subtitle: "कार्बाइड-मुक्त डिलिव्हरी",
        description: "नैसर्गिक पिकपाचे टप्पे जाणात आनी साप्ताहिक बॉक्स प्लॅन घेयात.",
        cta: "बॉक्स प्लॅन",
        secondary: "पिकपाचो गाइड",
      },
      voiceHumidity: {
        title: "दर अलर्ट आनी ओलसाण धोकें",
        subtitle: "आवाज आनी हवामान",
        description: "तुमच्या भाशेंत उलयून दर अलर्ट दवरात आनी ओलसाणीचें रोग धोकें तपासात.",
        cta: "धोकें तपासात",
        secondary: "AI व्हॉइस",
      },
      wholesale: {
        title: "घाऊक कोट आनी सॅम्पल बॉक्स",
        subtitle: "B2B आनी निर्यात",
        description: "एक्स-फार्म आनी कोल्ड-चेन दर तुळा करून सॅम्पल वा व्हड कोट मागात.",
        cta: "कोट मागात",
        secondary: "निर्यात कागदपत्रां",
      },
    },
  },
  mni: {
    roleLabel: "স্মার্ট ফিচর হব",
    heroTitle: "হৈচব ৬ হেইনৌ স্মার্ট টুলশিং",
    heroSubtitle:
      "নহাক্কী লোন্দা পাবা, তাবা অমসুং শিজিন্নবা — লাইনা স্কেনর, স্প্রে ক্যালেন্ডর, কান্নবা হিসাব, বক্স প্ল্যান, মমল অ্যালার্ট অমসুং হোলসেল কোট।",
    kpiAlerts: "মমল অ্যালার্ট",
    kpiAlertsHint: "চৎলিবা মন্ডি য়েংবা",
    kpiTasks: "লোইরবা থবক",
    kpiTasksHint: "ইংখোলগী চংবা",
    kpiSubs: "চৎলিবা বক্স প্ল্যান",
    kpiSubsHint: "মতম চাবা ডেলিভরি",
    kpiQuotes: "হোলসেল কোট",
    kpiQuotesHint: "সম্বাদ থম্বা",
    filterAll: "৬মক টুলশিং",
    filterFarmers: "লৌমীগীদমক",
    filterBuyers: "লৈবা মীওইগীদমক",
    filterB2b: "ললোন-ইতিক ও খোঞ্জেল",
    searchPlaceholder: "টুল থিয়ু (স্কেনর, কান্নবা…)",
    listenLabel: "তাউ",
    stopLabel: "লেপ্পু",
    explainLabel: "অরাইবদা খঙহল্লু",
    chooseLangHint: "মতঙ্গুমদা লোন হোংদোকউ — ২৩ ভারতকী লোনশিং",
    voiceTipTitle: "২৩ ভারতকী লোন্দা ঙাংউ অমসুং তাউ",
    voiceTipHeading: "মেংগো মিত্রগা মনিপুরীদা ঙাংউ",
    voiceTipBody:
      "মন্ডি মমল অ্যালার্ট হাপ্পা, ঈশিং হুপ্পগী লাইনা খঙবা নৎত্রগা মনা স্কেনর হাংদোকপা AI ভয়েস বটন নম্মু।",
    organicStoreLabel: "অর্গানিক স্টোর",
    openAiStudioLabel: "AI স্টুডিও",
    features: {
      scanner: {
        title: "AI মনা ও লাইনা ফটো স্কেনর",
        subtitle: "খুদক্তা লাইনা খঙবা",
        description:
          "হৈনৌগী মনা নৎত্রগা হৈগী ফটো হাপ্লগা নহাক্কী লোন্দা লাইনা খঙউ অমসুং লিকুইড কার্টতা হাপচিল্লু।",
        cta: "স্কেনর হাংদোকউ",
        secondary: "অর্গানিক উপায়",
      },
      calendar: {
        title: "মতমগী স্প্রে ক্যালেন্ডর",
        subtitle: "মখল ও রাজ্যগী মতুং ইন্না",
        description: "থা খুদিংগী ইংখোলগী থবক মমাই য়েংউ অমসুং লোইরবশিংদা টিক তৌউ।",
        cta: "ক্যালেন্ডর হাংদোকউ",
        secondary: "চাঁদম হিসাব",
      },
      profit: {
        title: "কান্নবা ও পোত্থোক ক্যালকুলেটর",
        subtitle: "মন্ডি মমলগা চান্নবা",
        description: "উশিং, পোত্থোক অমসুং চাদিং হাপ্লগা কান্নবা চার্ট য়েংউ।",
        cta: "কান্নবা হিসাব তৌউ",
        secondary: "মন্ডি বোর্ড",
      },
      ripenessSubs: {
        title: "মুনবগী গাইড ও বক্স প্ল্যান",
        subtitle: "কার্বাইড য়াওদবা",
        description: "মহৌশাগী মুনবগী মতম খঙউ অমসুং চয়োলগী হৈনৌ বক্স প্ল্যান লৌউ।",
        cta: "বক্স প্ল্যান",
        secondary: "মুনবগী গাইড",
      },
      voiceHumidity: {
        title: "মমল অ্যালার্ট ও অহিংগী খুদোংথিবা",
        subtitle: "খোঞ্জেল ও নুংশিৎ",
        description: "নহাক্কী লোন্দা ঙাংলগা অ্যালার্ট হাপ্পু অমসুং স্প্রে তৌদ্রিঙৈদা খুদোংথিবা য়েংউ।",
        cta: "খুদোংথিবা য়েংউ",
        secondary: "AI ভয়েস",
      },
      wholesale: {
        title: "হোলসেল কোট ও সেম্পল বক্স",
        subtitle: "B2B ও মপান্দা থাবা",
        description: "মমল চুন্নরগা সেম্পল বক্স নৎত্রগা অচৌবা কোট নিংউ।",
        cta: "কোট নিংউ",
        secondary: "চে-চাংশিং",
      },
    },
  },
  ne: {
    roleLabel: "स्मार्ट फिचर हब",
    heroTitle: "सबै ६ आँप स्मार्ट उपकरण",
    heroSubtitle:
      "आफ्नै भाषामा पढ्नुहोस्, सुन्नुहोस् र प्रयोग गर्नुहोस् — रोग स्क्यानर, छर्काइ पात्रो, नाफा गणक, बक्स प्लान, मूल्य अलर्ट र थोक कोट।",
    kpiAlerts: "मूल्य अलर्ट",
    kpiAlertsHint: "सक्रिय मण्डी निगरानी",
    kpiTasks: "सकिएका काम",
    kpiTasksHint: "बगैँचा प्रगति",
    kpiSubs: "सक्रिय बक्स प्लान",
    kpiSubsHint: "नियमित डेलिभरी",
    kpiQuotes: "थोक कोट",
    kpiQuotesHint: "सुरक्षित अनुरोध",
    filterAll: "सबै ६ उपकरण",
    filterFarmers: "किसानका लागि",
    filterBuyers: "ग्राहकका लागि",
    filterB2b: "व्यापार र आवाज",
    searchPlaceholder: "उपकरण खोज्नुहोस् (स्क्यानर, नाफा…)",
    listenLabel: "सुन्नुहोस्",
    stopLabel: "रोक्नुहोस्",
    explainLabel: "सजिलै बुझ्नुहोस्",
    chooseLangHint: "कुनै पनि बेला भाषा बदल्नुहोस् — २३ भारतीय भाषा",
    voiceTipTitle: "२३ भारतीय भाषामा बोल्नुहोस् र सुन्नुहोस्",
    voiceTipHeading: "म्यांगो मित्रसँग नेपालीमा बोल्नुहोस्",
    voiceTipBody:
      "मण्डी मूल्य अलर्ट राख्न, आर्द्रताबाट हुने रोग जोखिम जान्न वा पात स्क्यानर खोल्न AI भ्वाइस बटन थिच्नुहोस्।",
    organicStoreLabel: "जैविक स्टोर",
    openAiStudioLabel: "AI स्टुडियो",
    features: {
      scanner: {
        title: "AI पात र रोग फोटो स्क्यानर",
        subtitle: "तत्काल रोग पहिचान",
        description:
          "पात, फूल वा फलको फोटो अपलोड गरी आफ्नै भाषामा रोग पहिचान गर्नुहोस् र उपयुक्त लिक्विड कार्टमा थप्नुहोस्।",
        cta: "स्क्यानर खोल्नुहोस्",
        secondary: "जैविक उपाय",
      },
      calendar: {
        title: "मौसमी छर्काइ पात्रो",
        subtitle: "जात र राज्यअनुसार",
        description: "महिनाअनुसार बगैँचा हेरचाह सूची हेर्नुहोस् र पूरा काममा टिक लगाउनुहोस्।",
        cta: "पात्रो खोल्नुहोस्",
        secondary: "मात्रा गणक",
      },
      profit: {
        title: "नाफा र उत्पादन क्याल्कुलेटर",
        subtitle: "मण्डी दरसँग तुलना",
        description: "रुख, उत्पादन र खर्च राखी आम्दानी र शुद्ध नाफाको चार्ट हेर्नुहोस्।",
        cta: "नाफा निकाल्नुहोस्",
        secondary: "मण्डी बोर्ड",
      },
      ripenessSubs: {
        title: "पाक्ने गाइड र बक्स प्लान",
        subtitle: "कार्बाइड-मुक्त डेलिभरी",
        description: "प्राकृतिक पाक्ने चरणहरू जान्नुहोस् र साप्ताहिक आँप बक्स प्लान लिनुहोस्।",
        cta: "बक्स प्लान",
        secondary: "पाक्ने गाइड",
      },
      voiceHumidity: {
        title: "मूल्य अलर्ट र आर्द्रता जोखिम",
        subtitle: "आवाज र मौसममा आधारित",
        description: "आफ्नै भाषामा बोलेर मूल्य अलर्ट राख्नुहोस् र छर्काइअघि रोग जोखिम जाँच्नुहोस्।",
        cta: "जोखिम जाँच्नुहोस्",
        secondary: "AI भ्वाइस",
      },
      wholesale: {
        title: "थोक कोट र स्याम्पल बक्स",
        subtitle: "B2B र निर्यात",
        description: "एक्स-फार्म र कोल्ड-चेन दर तुलना गरी स्याम्पल वा ठूलो कोट माग्नुहोस्।",
        cta: "कोट माग्नुहोस्",
        secondary: "निर्यात कागजात",
      },
    },
  },
  sa: {
    roleLabel: "चतुर-साधन-केन्द्रम्",
    heroTitle: "सर्वाणि ६ आम्र-चतुर-साधनानि",
    heroSubtitle:
      "स्वभाषायां पठन्तु, शृण्वन्तु, प्रयुज्यन्तु च — रोग-परीक्षणं, सिञ्चन-पञ्चाङ्गं, लाभ-गणना, पेटिका-योजना, मूल्य-सूचना, थोक-मूल्यं च।",
    kpiAlerts: "मूल्य-सूचनाः",
    kpiAlertsHint: "सक्रियं मण्डी-निरीक्षणम्",
    kpiTasks: "पूर्ण-कार्याणि",
    kpiTasksHint: "उपवन-प्रगतिः",
    kpiSubs: "सक्रिय-पेटिकाः",
    kpiSubsHint: "नियमित-वितरणम्",
    kpiQuotes: "थोक-प्रस्तावाः",
    kpiQuotesHint: "रक्षिताः प्रस्तावाः",
    filterAll: "सर्वाणि ६ साधनानि",
    filterFarmers: "कृषकेभ्यः",
    filterBuyers: "क्रेतृभ्यः",
    filterB2b: "वाणिज्यं वचनं च",
    searchPlaceholder: "साधनम् अन्विष्यताम्…",
    listenLabel: "शृणुत",
    stopLabel: "विरामः",
    explainLabel: "सरलया भाषया बोधयत",
    chooseLangHint: "कदापि भाषां परिवर्तयन्तु — २३ भारतीय-भाषाः",
    voiceTipTitle: "२३ भारतीय-भाषासु वदत शृणुत च",
    voiceTipHeading: "म्याङ्गो-मित्रेण सह संस्कृतेन संवदत",
    voiceTipBody:
      "मूल्य-सूचनां स्थापयितुम् आर्द्रता-रोग-भयं ज्ञातुं वा पत्र-परीक्षकं उद्घाटयितुं AI ध्वनि-बटनं नुदन्तु।",
    organicStoreLabel: "जैविक-विपणिः",
    openAiStudioLabel: "AI कलागारः",
    features: {
      scanner: {
        title: "AI पत्र-रोग-चित्र-परीक्षकः",
        subtitle: "त्वरितं रोग-निदानम्",
        description: "पत्रस्य फलस्य वा चित्रम् आरोप्य स्वभाषायां रोगं जानीत।",
        cta: "परीक्षकम् उद्घाटयत",
        secondary: "जैविक-उपायाः",
      },
      calendar: {
        title: "ऋतु-सिञ्चन-पञ्चाङ्गम्",
        subtitle: "जाति-राज्य-अनुसारेण",
        description: "मासिकीम् उपवन-रक्षा-सूचीं पश्यत पूर्ण-कार्येषु चिह्नं च कुरुत।",
        cta: "पञ्चाङ्गम् उद्घाटयत",
        secondary: "मात्रा-गणना",
      },
      profit: {
        title: "लाभ-फल-गणकः",
        subtitle: "मण्डी-मूल्येन तुलना",
        description: "वृक्षाणां व्ययानां च गणनया शुद्धं लाभं पश्यत।",
        cta: "लाभं गणयत",
        secondary: "मण्डी-पटलम्",
      },
      ripenessSubs: {
        title: "पक्वता-मार्गः पेटिका-योजना च",
        subtitle: "प्राकृतिक-पक्वता",
        description: "प्राकृतिक-पक्वता-क्रमान् ज्ञात्वा साप्ताहिकीं पेटिका-योजनां स्वीकुरुत।",
        cta: "पेटिका-योजनाः",
        secondary: "पक्वता-मार्गः",
      },
      voiceHumidity: {
        title: "मूल्य-सूचना आर्द्रता-भयं च",
        subtitle: "ध्वनि-वायु-आधारितम्",
        description: "स्वभाषया उक्त्वा सूचनां स्थापयत सिञ्चनात् पूर्वं रोग-भयं च परीक्षत।",
        cta: "भयं पश्यत",
        secondary: "AI ध्वनिः",
      },
      wholesale: {
        title: "थोक-मूल्यं नमूना-पेटिका च",
        subtitle: "वाणिज्यं निर्यातश्च",
        description: "विविध-मूल्यानां तुलनां कृत्वा नमूना-पेटिकां थोक-प्रस्तावं वा याचत।",
        cta: "प्रस्तावं याचत",
        secondary: "निर्यात-पत्राणि",
      },
    },
  },
  sd: {
    roleLabel: "سمارٽ فيچرز هب",
    heroTitle: "سڀئي 6 انب سمارٽ اوزار",
    heroSubtitle:
      "پنهنجي ٻولي ۾ پڙهو، ٻڌو ۽ استعمال ڪريو — بيماري اسڪينر، اسپري ڪئلينڊر، منافعو ڪيلڪيوليٽر، باڪس پلان، اگهه الرٽ ۽ هول سيل ڪوٽ.",
    kpiAlerts: "اگهه الرٽ",
    kpiAlertsHint: "فعال منڊي نظر",
    kpiTasks: "مڪمل ڪم",
    kpiTasksHint: "باغ جي فهرست",
    kpiSubs: "فعال باڪس پلان",
    kpiSubsHint: "باقاعده پهچ",
    kpiQuotes: "هول سيل ڪوٽ",
    kpiQuotesHint: "محفوظ درخواستون",
    filterAll: "سڀئي 6 اوزار",
    filterFarmers: "هارين لاءِ",
    filterBuyers: "خريدارن لاءِ",
    filterB2b: "واپار ۽ آواز",
    searchPlaceholder: "اوزار ڳوليو (اسڪينر، منافعو…)",
    listenLabel: "ٻڌو",
    stopLabel: "روڪيو",
    explainLabel: "سولي ٻولي ۾ سمجھو",
    chooseLangHint: "ڪنهن به وقت ٻولي بدليو — 23 هندستاني ٻوليون",
    voiceTipTitle: "23 هندستاني ٻولين ۾ ڳالهايو ۽ ٻڌو",
    voiceTipHeading: "مينگو متر سان سنڌي ۾ ڳالهايو",
    voiceTipBody:
      "منڊي اگهه الرٽ لڳائڻ، نمي جي بيماري جو خطرو ڄاڻڻ يا پن اسڪينر کولڻ لاءِ AI آواز بٽڻ دٻايو.",
    organicStoreLabel: "نامياتي اسٽور",
    openAiStudioLabel: "AI اسٽوڊيو",
    features: {
      scanner: {
        title: "AI پن ۽ بيماري فوٽو اسڪينر",
        subtitle: "فوري تشخيص",
        description: "پن يا ميوي جو فوٽو اپلوڊ ڪري پنهنجي ٻولي ۾ بيماري سڃاڻو ۽ دوا ڪارٽ ۾ شامل ڪريو.",
        cta: "اسڪينر کوليو",
        secondary: "نامياتي علاج",
      },
      calendar: {
        title: "موسمي اسپري ڪئلينڊر",
        subtitle: "قسم ۽ رياست موجب",
        description: "مهينوار باغ جي سنڀال فهرست ڏسو ۽ مڪمل ڪمن تي ٽڪ لڳايو.",
        cta: "ڪئلينڊر کوليو",
        secondary: "مقدار حساب",
      },
      profit: {
        title: "منافعو ۽ پيداوار ڪيلڪيوليٽر",
        subtitle: "منڊي اگهه سان ڀيٽ",
        description: "وڻ، پيداوار ۽ خرچ لکي خالص منافعي جو چارٽ ڏسو.",
        cta: "منافعو ڪڍو",
        secondary: "منڊي بورڊ",
      },
      ripenessSubs: {
        title: "پچڻ گائيڊ ۽ باڪس پلان",
        subtitle: "ڪاربائيڊ کان پاڪ",
        description: "قدرتي پچڻ جا مرحلا ڄاڻو ۽ هفتيوار انب باڪس پلان وٺو.",
        cta: "باڪس پلان",
        secondary: "پچڻ گائيڊ",
      },
      voiceHumidity: {
        title: "اگهه الرٽ ۽ نمي جو خطرو",
        subtitle: "آواز ۽ موسم تي ٻڌل",
        description: "پنهنجي ٻولي ۾ ڳالهائي الرٽ لڳايو ۽ اسپري کان اڳ بيماري جو خطرو چڪاسيو.",
        cta: "خطرو ڏسو",
        secondary: "AI آواز",
      },
      wholesale: {
        title: "هول سيل ڪوٽ ۽ سيمپل باڪس",
        subtitle: "B2B ۽ برآمد",
        description: "اگهه ڀيٽي سيمپل باڪس يا وڏي مقدار جو ڪوٽ گهرو.",
        cta: "ڪوٽ گهرو",
        secondary: "برآمد دستاويز",
      },
    },
  },
  ks: {
    roleLabel: "سمارٹ فیچرز ہب",
    heroTitle: "سٲری 6 آم سمارٹ ٹولز",
    heroSubtitle:
      "پَنٕنہِ زَبانِ مَنٛز پَرِو، بوزِو تہٕ اِستِعمال کٔرِو — بؠمٲرؠ سکینر، سپرے کیلنڈر، فٲیدٕ حساب، باکس پلان، نرخ الرٹ تہٕ تھوک کوٹ۔",
    kpiAlerts: "نرخ الرٹ",
    kpiAlertsHint: "فعال منڈی نظر",
    kpiTasks: "مکمل کٲم",
    kpiTasksHint: "باغ فہرست",
    kpiSubs: "فعال باکس پلان",
    kpiSubsHint: "باقاعدہ ترسیل",
    kpiQuotes: "تھوک کوٹ",
    kpiQuotesHint: "محفوظ درخواستہٕ",
    filterAll: "سٲری 6 ٹولز",
    filterFarmers: "کسانن خٲطرٕ",
    filterBuyers: "خریدارن خٲطرٕ",
    filterB2b: "تجارت تہٕ آواز",
    searchPlaceholder: "ٹول ژھانڈِو…",
    listenLabel: "بوزِو",
    stopLabel: "تھاویو",
    explainLabel: "آسان زبانِ مَنٛز سَمجیو",
    chooseLangHint: "کُنہِ وِزِ زبان بدلیو — 23 ہندوستٲنی زَبانہٕ",
    voiceTipTitle: "23 ہندوستٲنی زبانن مَنٛز ؤنِو تہٕ بوزِو",
    voiceTipHeading: "مینگو متر سۭتؠ کٲشُر مَنٛز کَتھ کٔرِو",
    voiceTipBody: "منڈی الرٹ تھونہٕ، نَمِی بؠمٲرؠ خطرٕ زاننہٕ یا سکینر کھوٗلنہٕ خٲطرٕ AI آواز بٹن دَبٲیِو۔",
    organicStoreLabel: "نامیاتی اسٹور",
    openAiStudioLabel: "AI اسٹوڈیو",
    features: {
      scanner: {
        title: "AI پنہٕ تہٕ بؠمٲرؠ فوٹو سکینر",
        subtitle: "فوری جانچ",
        description: "پنہٕ یا پھلک فوٹو اپلوڈ کٔرِتھ پننہِ زبانِ مَنٛز بؠمٲرؠ وُچھِو۔",
        cta: "سکینر کھوٗلِو",
        secondary: "نامیاتی علاج",
      },
      calendar: {
        title: "موسمی سپرے کیلنڈر",
        subtitle: "قسم تہٕ ریاست مطابق",
        description: "باغ دیکھ بھال فہرست وُچھِو تہٕ مکمل کٲم ٹک کٔرِو۔",
        cta: "کیلنڈر کھوٗلِو",
        secondary: "مقدار حساب",
      },
      profit: {
        title: "فٲیدٕ تہٕ پیداوار حساب",
        subtitle: "منڈی نرخ سۭتؠ موازنہ",
        description: "کُل، پیداوار تہٕ خرچہٕ دِتھ فٲیدٕ چارٹ وُچھِو۔",
        cta: "فٲیدٕ کٔرِو",
        secondary: "منڈی بورڈ",
      },
      ripenessSubs: {
        title: "پکنک گائیڈ تہٕ باکس پلان",
        subtitle: "قدرتی پکُن",
        description: "ہفتہ وار آم باکس پلان تہٕ پکنک طریقہٕ وُچھِو۔",
        cta: "باکس پلان",
        secondary: "پکنک گائیڈ",
      },
      voiceHumidity: {
        title: "نرخ الرٹ تہٕ نمِی خطرٕ",
        subtitle: "آواز تہٕ موسم",
        description: "پننہِ زبانِ مَنٛز الرٹ تھوِو تہٕ سپرے برٛونٛہہ خطرٕ وُچھِو۔",
        cta: "خطرٕ وُچھِو",
        secondary: "AI آواز",
      },
      wholesale: {
        title: "تھوک کوٹ تہٕ سیمپل باکس",
        subtitle: "B2B تہٕ برآمد",
        description: "قیمتن موازنہ کٔرِتھ سیمپل یا وڈٕ کوٹ منگیو۔",
        cta: "کوٹ منگیو",
        secondary: "دستاویز",
      },
    },
  },
  mai: {
    roleLabel: "स्मार्ट फीचर्स हब",
    heroTitle: "सभ 6 आम स्मार्ट टूल्स",
    heroSubtitle:
      "अपन भाषा मे पढ़ू, सुनू आ उपयोग करू — रोग स्कैनर, छिड़काव कैलेंडर, मुनाफा गणना, बॉक्स प्लान, भाव अलर्ट आ थोक कोट।",
    kpiAlerts: "भाव अलर्ट",
    kpiAlertsHint: "सक्रिय मंडी निगरानी",
    kpiTasks: "पूर्ण काज",
    kpiTasksHint: "बगीचा सूची प्रगति",
    kpiSubs: "सक्रिय बॉक्स प्लान",
    kpiSubsHint: "नियमित डिलीवरी",
    kpiQuotes: "थोक कोट",
    kpiQuotesHint: "सहेजल अनुरोध",
    filterAll: "सभ 6 टूल्स",
    filterFarmers: "किसानक लेल",
    filterBuyers: "ग्राहकक लेल",
    filterB2b: "व्यापार आ आवाज",
    searchPlaceholder: "फीचर खोजू (स्कैनर, मुनाफा…)",
    listenLabel: "सुनू",
    stopLabel: "रोकू",
    explainLabel: "सरल भाषा मे बुझू",
    chooseLangHint: "कखनो भाषा बदलू — 23 भारतीय भाषा",
    voiceTipTitle: "23 भारतीय भाषा मे बाजू आ सुनू",
    voiceTipHeading: "मैंगो मित्र सँ मैथिली मे गप करू",
    voiceTipBody:
      "मंडी भाव अलर्ट लगबए, नमी सँ रोगक खतरा जानए या पत्ता स्कैनर खोलए लेल AI वॉइस बटन दबाउ।",
    organicStoreLabel: "जैविक स्टोर",
    openAiStudioLabel: "AI स्टूडियो",
    features: {
      scanner: {
        title: "AI पत्ता आ रोग फोटो स्कैनर",
        subtitle: "तुरंत जांच",
        description: "पत्ता वा फलक फोटो अपलोड कए अपन भाषा मे रोग पहचानू आ सही लिक्विड कार्ट मे जोड़ू।",
        cta: "स्कैनर खोलू",
        secondary: "जैविक उपाय",
      },
      calendar: {
        title: "मौसमी छिड़काव कैलेंडर",
        subtitle: "किस्म आ राज्य अनुसार",
        description: "मासिक बगीचा देखभाल सूची देखू आ पूरा काज पर टिक लगाउ।",
        cta: "कैलेंडर खोलू",
        secondary: "मात्रा गणक",
      },
      profit: {
        title: "मुनाफा आ उपज कैलकुलेटर",
        subtitle: "मंडी भाव सँ तुलना",
        description: "गाछ, उपज आ खर्च दए शुद्ध मुनाफाक चार्ट देखू।",
        cta: "मुनाफा जोड़ू",
        secondary: "मंडी बोर्ड",
      },
      ripenessSubs: {
        title: "पाकल गाइड आ बॉक्स प्लान",
        subtitle: "कार्बाइड-मुक्त",
        description: "प्राकृतिक पाकबाक चरण जानू आ साप्ताहिक आम बॉक्स प्लान लउ।",
        cta: "बॉक्स प्लान",
        secondary: "पाकल गाइड",
      },
      voiceHumidity: {
        title: "भाव अलर्ट आ नमी खतरा",
        subtitle: "आवाज आ मौसम आधारित",
        description: "अपन भाषा मे बाजि कए अलर्ट जोड़ू आ छिड़काव सँ पहिने रोग खतरा जाँचू।",
        cta: "खतरा जाँचू",
        secondary: "AI वॉइस",
      },
      wholesale: {
        title: "थोक कोट आ सैंपल बॉक्स",
        subtitle: "B2B आ निर्यात",
        description: "भावक तुलना कए सैंपल बॉक्स वा पैघ थोक कोट माँगू।",
        cta: "कोट माँगू",
        secondary: "निर्यात कागजात",
      },
    },
  },
  doi: {
    roleLabel: "स्मार्ट फीचर्स हब",
    heroTitle: "सारे 6 अम्ब स्मार्ट टूल्स",
    heroSubtitle:
      "अपनी भाशा च पढ़ो, सुनो ते बर्तो — रोग स्कैनर, स्प्रे कैलेंडर, मुनाफा हिसाब, बॉक्स प्लान, भाव अलर्ट ते थोक कोट।",
    kpiAlerts: "भाव अलर्ट",
    kpiAlertsHint: "सक्रिय मंडी निगरानी",
    kpiTasks: "पूरे कम्म",
    kpiTasksHint: "बगीचा प्रगति",
    kpiSubs: "सक्रिय बॉक्स प्लान",
    kpiSubsHint: "नियमित डिलीवरी",
    kpiQuotes: "थोक कोट",
    kpiQuotesHint: "संभाले अनुरोध",
    filterAll: "सारे 6 टूल्स",
    filterFarmers: "किसानें आस्तै",
    filterBuyers: "खरीदारें आस्तै",
    filterB2b: "व्यापार ते अवाज",
    searchPlaceholder: "फीचर लब्भो (स्कैनर, मुनाफा…)",
    listenLabel: "सुनो",
    stopLabel: "रोको",
    explainLabel: "सौखी भाशा च समझो",
    chooseLangHint: "कदे बी भाशा बदलो — 23 भारतीय भाशां",
    voiceTipTitle: "23 भारतीय भाशें च बोलो ते सुनो",
    voiceTipHeading: "मैंगो मित्र कन्नै डोगरी च गल्ल करो",
    voiceTipBody:
      "मंडी भाव अलर्ट लाने, नमी कन्नै रोग दा खतरा जानने जां पत्ता स्कैनर खोलने आस्तै AI वॉयस बटन दबाओ।",
    organicStoreLabel: "जैविक स्टोर",
    openAiStudioLabel: "AI स्टूडियो",
    features: {
      scanner: {
        title: "AI पत्ता ते रोग फोटो स्कैनर",
        subtitle: "फौरन जांच",
        description: "पत्ते जां फल दी फोटो पाओ ते अपनी भाशा च रोग पछाणो।",
        cta: "स्कैनर खोलो",
        secondary: "जैविक उपाय",
      },
      calendar: {
        title: "मौसमी स्प्रे कैलेंडर",
        subtitle: "किस्म ते राज्य मुताबिक",
        description: "महीने दी बगीचा सूची दिक्खो ते पूरे कम्में पर टिक लाओ।",
        cta: "कैलेंडर खोलो",
        secondary: "मात्रा हिसाब",
      },
      profit: {
        title: "मुनाफा ते उपज कैलकुलेटर",
        subtitle: "मंडी भाव कन्नै तुलना",
        description: "बूटे, उपज ते खर्च पाओ ते शुद्ध मुनाफा चार्ट दिक्खो।",
        cta: "मुनाफा गिनो",
        secondary: "मंडी बोर्ड",
      },
      ripenessSubs: {
        title: "पक्कने दा गाइड ते बॉक्स प्लान",
        subtitle: "कार्बाइड-मुक्त",
        description: "कुदरती पक्कने दे तरीके जानो ते साप्ताहिक बॉक्स प्लान लैओ।",
        cta: "बॉक्स प्लान",
        secondary: "पक्कने दा गाइड",
      },
      voiceHumidity: {
        title: "भाव अलर्ट ते नमी खतरा",
        subtitle: "अवाज ते मौसम आधारित",
        description: "अपनी भाशा च बोली अलर्ट लाओ ते स्प्रे थमां पैह्ले खतरा जाँचो।",
        cta: "खतरा जाँचो",
        secondary: "AI वॉयस",
      },
      wholesale: {
        title: "थोक कोट ते सैंपल बॉक्स",
        subtitle: "B2B ते निर्यात",
        description: "भाव दी तुलना करी सैंपल जां बड्डा थोक कोट मँगो।",
        cta: "कोट मँगो",
        secondary: "कागजात",
      },
    },
  },
  brx: {
    roleLabel: "स्मार्ट फिचार हब",
    heroTitle: "गासै 6 थाइजौ स्मार्ट टुल",
    heroSubtitle:
      "गावनिनो रावजों फराय, खोनासं आरो बाहाय — बेराम स्केनार, स्प्रे केलेन्डार, खावनाय हिसाब, बक्स प्लान, दाम एलार्ट आरो हलसेल कोट।",
    kpiAlerts: "दाम एलार्ट",
    kpiAlertsHint: "सोलिथाय मान्डि नायनाय",
    kpiTasks: "जोबनाय हाबा",
    kpiTasksHint: "बारि फारि",
    kpiSubs: "सोलिथाय बक्स प्लान",
    kpiSubsHint: "नेमबायदि राननाय",
    kpiQuotes: "हलसेल कोट",
    kpiQuotesHint: "दोन्नाय आरज",
    filterAll: "गासै 6 टुल",
    filterFarmers: "आबादगिरिनो",
    filterBuyers: "बायग्रानो",
    filterB2b: "फालांगि आरो गारां",
    searchPlaceholder: "टुल नागिर (स्केनार, खावनाय…)",
    listenLabel: "खोनासं",
    stopLabel: "थाद'",
    explainLabel: "गोरलै रावजों बुजि",
    chooseLangHint: "जेब्लाबो राव सोलाय — 23 भारतनि राव",
    voiceTipTitle: "23 भारतनि रावजों राय आरो खोनासं",
    voiceTipHeading: "मेंगो मित्रजों बर' रावजों रायज्लाय",
    voiceTipBody:
      "मान्डि दाम एलार्ट फज'नो, दै बेराम खैफोद मिन्थिनो एबा बिलाइ स्केनार खेवनो AI गारां बटन थु।",
    organicStoreLabel: "जौगालु स्टोर",
    openAiStudioLabel: "AI स्टुडियो",
    features: {
      scanner: {
        title: "AI बिलाइ आरो बेराम स्केनार",
        subtitle: "थाब बेराम मिन्थिनाय",
        description: "बिलाइ एबा फिथाइनि फटो होना गावनिनो रावजों बेराम सिनाय आरो लिक्विड जोड।",
        cta: "स्केनार खेव",
        secondary: "जौगालु राहा",
      },
      calendar: {
        title: "बोथोरनि स्प्रे केलेन्डार",
        subtitle: "जाति आरो रायजो",
        description: "दानबायदि बारि नायनाय फारि नाय आरो जोबनाय हाबायाव टिक हो।",
        cta: "केलेन्डार खेव",
        secondary: "मात्रा हिसाब",
      },
      profit: {
        title: "खावनाय आरो दिहुनथाइ हिसाब",
        subtitle: "मान्डि दामजों रुजु",
        description: "बिफां, दिहुनथाइ आरो खरसा होना खावनाय चार्ट नाय।",
        cta: "खावनाय सान",
        secondary: "मान्डि बर्ड",
      },
      ripenessSubs: {
        title: "मोन्नाय गाइड आरो बक्स प्लान",
        subtitle: "कार्बाइड गैया",
        description: "सोरजिनाय मोन्नाय थाखो मिन्थि आरो सप्ताहायनि बक्स प्लान ला।",
        cta: "बक्स प्लान",
        secondary: "मोन्नाय गाइड",
      },
      voiceHumidity: {
        title: "दाम एलार्ट आरो दै खैफोद",
        subtitle: "गारां आरो बोथोर",
        description: "गावनिनो रावजों एलार्ट फज' आरो स्प्रेनि सिगां खैफोद नाय।",
        cta: "खैफोद नाय",
        secondary: "AI गारां",
      },
      wholesale: {
        title: "हलसेल कोट आरो सेम्पल बक्स",
        subtitle: "B2B आरो बाहेराव दैथायनाय",
        description: "दाम रुजुना सेम्पल एबा गिदिर कोट बि।",
        cta: "कोट बि",
        secondary: "नथि",
      },
    },
  },
  sat: {
    roleLabel: "ᱥᱢᱟᱨᱴ ᱯᱷᱤᱪᱟᱨᱥ ᱦᱟᱵᱽ",
    heroTitle: "ᱡᱚᱛᱚ 6 ᱩᱞ ᱥᱢᱟᱨᱴ ᱴᱩᱞᱥ",
    heroSubtitle:
      "ᱟᱯᱱᱟᱨᱟᱜ ᱯᱟᱹᱨᱥᱤ ᱛᱮ ᱯᱟᱲᱦᱟᱣ, ᱟᱸᱡᱚᱢ ᱟᱨ ᱵᱮᱵᱷᱟᱨ ᱢᱮ — ᱨᱚᱜᱽ ᱥᱠᱮᱱᱟᱨ, ᱥᱯᱨᱮ ᱠᱮᱞᱮᱱᱰᱟᱨ, ᱞᱟᱵᱷ ᱞᱮᱠᱷᱟ, ᱵᱚᱠᱥ ᱯᱞᱟᱱ, ᱫᱟᱢ ᱮᱞᱟᱨᱴ ᱟᱨ ᱦᱚᱞᱥᱮᱞ ᱠᱚᱴ᱾",
    kpiAlerts: "ᱫᱟᱢ ᱮᱞᱟᱨᱴ",
    kpiAlertsHint: "ᱪᱟᱹᱞᱩ ᱢᱟᱱᱰᱤ ᱧᱮᱞ",
    kpiTasks: "ᱯᱩᱨᱟᱹ ᱠᱟᱹᱢᱤ",
    kpiTasksHint: "ᱵᱟᱜᱟᱱ ᱞᱤᱥᱴᱤ",
    kpiSubs: "ᱪᱟᱹᱞᱩ ᱵᱚᱠᱥ ᱯᱞᱟᱱ",
    kpiSubsHint: "ᱱᱤᱭᱟᱹᱢ ᱰᱮᱞᱤᱵᱷᱟᱨᱤ",
    kpiQuotes: "ᱦᱚᱞᱥᱮᱞ ᱠᱚᱴ",
    kpiQuotesHint: "ᱫᱚᱦᱚ ᱟᱠᱟᱱ ᱟᱨᱫᱟᱥ",
    filterAll: "ᱡᱚᱛᱚ 6 ᱴᱩᱞᱥ",
    filterFarmers: "ᱪᱟᱹᱥᱤ ᱠᱚ ᱞᱟᱹᱜᱤᱫ",
    filterBuyers: "ᱠᱤᱨᱤᱧᱤᱭᱟᱹ ᱞᱟᱹᱜᱤᱫ",
    filterB2b: "ᱵᱮᱯᱟᱨ ᱟᱨ ᱟᱲᱟᱝ",
    searchPlaceholder: "ᱴᱩᱞ ᱥᱮᱸᱫᱽᱨᱟ ᱢᱮ…",
    listenLabel: "ᱟᱸᱡᱚᱢ ᱢᱮ",
    stopLabel: "ᱛᱤᱸᱜᱩᱭ ᱢᱮ",
    explainLabel: "ᱟᱞᱜᱟ ᱛᱮ ᱵᱩᱡᱷᱟᱹᱣ",
    chooseLangHint: "ᱡᱟᱦᱟᱸ ᱛᱤᱥ ᱜᱮ ᱯᱟᱹᱨᱥᱤ ᱵᱚᱫᱚᱞ ᱢᱮ — 23 ᱵᱷᱟᱨᱚᱛᱤᱭᱟᱹ ᱯᱟᱹᱨᱥᱤ",
    voiceTipTitle: "23 ᱵᱷᱟᱨᱚᱛᱤᱭᱟᱹ ᱯᱟᱹᱨᱥᱤ ᱛᱮ ᱨᱚᱲ ᱟᱨ ᱟᱸᱡᱚᱢ",
    voiceTipHeading: "ᱢᱮᱸᱜᱚ ᱢᱤᱛᱨᱚ ᱥᱟᱶ ᱥᱟᱱᱛᱟᱲᱤ ᱛᱮ ᱨᱚᱲ ᱢᱮ",
    voiceTipBody:
      "ᱢᱟᱱᱰᱤ ᱫᱟᱢ ᱮᱞᱟᱨᱴ ᱞᱟᱜᱟᱣ, ᱚᱫᱟ ᱨᱚᱜᱽ ᱵᱚᱛᱚᱨ ᱵᱟᱰᱟᱭ ᱥᱮ ᱥᱟᱠᱟᱢ ᱥᱠᱮᱱᱟᱨ ᱡᱷᱤᱡ ᱞᱟᱹᱜᱤᱫ AI ᱟᱲᱟᱝ ᱵᱚᱴᱚᱱ ᱚᱛᱟᱭ ᱢᱮ᱾",
    organicStoreLabel: "ᱚᱨᱜᱟᱱᱤᱠ ᱥᱴᱚᱨ",
    openAiStudioLabel: "AI ᱥᱴᱩᱰᱤᱭᱚ",
    features: {
      scanner: {
        title: "AI ᱥᱟᱠᱟᱢ ᱟᱨ ᱨᱚᱜᱽ ᱥᱠᱮᱱᱟᱨ",
        subtitle: "ᱞᱚᱜᱚᱱ ᱨᱚᱜᱽ ᱧᱮᱞ",
        description: "ᱥᱟᱠᱟᱢ ᱥᱮ ᱡᱚ ᱨᱮᱱᱟᱜ ᱯᱷᱚᱴᱚ ᱟᱯᱞᱚᱰ ᱠᱟᱛᱮ ᱟᱯᱱᱟᱨᱟᱜ ᱯᱟᱹᱨᱥᱤ ᱛᱮ ᱨᱚᱜᱽ ᱵᱟᱰᱟᱭ ᱢᱮ᱾",
        cta: "ᱥᱠᱮᱱᱟᱨ ᱡᱷᱤᱡ ᱢᱮ",
        secondary: "ᱚᱨᱜᱟᱱᱤᱠ ᱩᱯᱟᱹᱭ",
      },
      calendar: {
        title: "ᱚᱠᱛᱚ ᱥᱯᱨᱮ ᱠᱮᱞᱮᱱᱰᱟᱨ",
        subtitle: "ᱡᱟᱹᱛ ᱟᱨ ᱯᱚᱱᱚᱛ ᱞᱮᱠᱟᱛᱮ",
        description: "ᱪᱟᱸᱫᱚᱠᱤᱭᱟᱹ ᱵᱟᱜᱟᱱ ᱡᱚᱛᱚᱱ ᱞᱤᱥᱴᱤ ᱧᱮᱞ ᱢᱮ ᱟᱨ ᱯᱩᱨᱟᱹ ᱠᱟᱹᱢᱤ ᱴᱤᱠ ᱢᱮ᱾",
        cta: "ᱠᱮᱞᱮᱱᱰᱟᱨ ᱡᱷᱤᱡ ᱢᱮ",
        secondary: "ᱞᱮᱠᱷᱟ ᱠᱮᱞᱠᱩᱞᱮᱴᱟᱨ",
      },
      profit: {
        title: "ᱞᱟᱵᱷ ᱟᱨ ᱟᱨᱡᱟᱣ ᱠᱮᱞᱠᱩᱞᱮᱴᱟᱨ",
        subtitle: "ᱢᱟᱱᱰᱤ ᱫᱟᱢ ᱥᱟᱶ ᱛᱩᱞᱟᱹ",
        description: "ᱫᱟᱨᱮ, ᱟᱨᱡᱟᱣ ᱟᱨ ᱠᱷᱚᱨᱚᱪ ᱮᱢ ᱠᱟᱛᱮ ᱞᱟᱵᱷ ᱪᱟᱨᱴ ᱧᱮᱞ ᱢᱮ᱾",
        cta: "ᱞᱟᱵᱷ ᱞᱮᱠᱷᱟᱭ ᱢᱮ",
        secondary: "ᱢᱟᱱᱰᱤ ᱵᱚᱨᱰ",
      },
      ripenessSubs: {
        title: "ᱵᱤᱞᱤ ᱜᱟᱭᱤᱰ ᱟᱨ ᱵᱚᱠᱥ ᱯᱞᱟᱱ",
        subtitle: "ᱠᱟᱨᱵᱟᱭᱤᱰ ᱵᱟᱹᱱᱩᱜ",
        description: "ᱥᱟᱹᱨᱤ ᱵᱤᱞᱤ ᱦᱚᱨᱟ ᱵᱟᱰᱟᱭ ᱢᱮ ᱟᱨ ᱦᱟᱯᱛᱟᱠᱤᱭᱟᱹ ᱵᱚᱠᱥ ᱯᱞᱟᱱ ᱦᱟᱛᱟᱣ ᱢᱮ᱾",
        cta: "ᱵᱚᱠᱥ ᱯᱞᱟᱱ",
        secondary: "ᱵᱤᱞᱤ ᱜᱟᱭᱤᱰ",
      },
      voiceHumidity: {
        title: "ᱫᱟᱢ ᱮᱞᱟᱨᱴ ᱟᱨ ᱚᱫᱟ ᱵᱚᱛᱚᱨ",
        subtitle: "ᱟᱲᱟᱝ ᱟᱨ ᱦᱚᱭ ᱫᱟᱜ",
        description: "ᱟᱯᱱᱟᱨᱟᱜ ᱯᱟᱹᱨᱥᱤ ᱛᱮ ᱨᱚᱲ ᱠᱟᱛᱮ ᱮᱞᱟᱨᱴ ᱞᱟᱜᱟᱣ ᱢᱮ ᱟᱨ ᱨᱚᱜᱽ ᱵᱚᱛᱚᱨ ᱧᱮᱞ ᱢᱮ᱾",
        cta: "ᱵᱚᱛᱚᱨ ᱧᱮᱞ ᱢᱮ",
        secondary: "AI ᱟᱲᱟᱝ",
      },
      wholesale: {
        title: "ᱦᱚᱞᱥᱮᱞ ᱠᱚᱴ ᱟᱨ ᱥᱮᱢᱯᱚᱞ ᱵᱚᱠᱥ",
        subtitle: "B2B ᱟᱨ ᱵᱟᱦᱨᱮ ᱵᱷᱮᱡᱟ",
        description: "ᱫᱟᱢ ᱛᱩᱞᱟᱹ ᱠᱟᱛᱮ ᱥᱮᱢᱯᱚᱞ ᱵᱚᱠᱥ ᱥᱮ ᱢᱟᱨᱟᱝ ᱠᱚᱴ ᱠᱷᱚᱡ ᱢᱮ᱾",
        cta: "ᱠᱚᱴ ᱠᱷᱚᱡ ᱢᱮ",
        secondary: "ᱠᱟᱜᱚᱡᱽ ᱠᱚ",
      },
    },
  },
};

export function getFeaturesHubPack(code: LocaleCode): FeaturesHubPack {
  return FEATURES_HUB_I18N[code] ?? FEATURES_HUB_I18N.en;
}
