import type { LocaleCode } from "./locales";

export interface TranslationPack {
  brandTagline: string;
  nav: {
    market: string;
    compare: string;
    aiStudio: string;
    logistics: string;
    exports: string;
    messages: string;
    orders: string;
    wishlist: string;
    profile: string;
    signIn: string;
    searchPlaceholder: string;
  };
  hero: {
    eyebrow: string;
    titleLine1: string;
    titleHighlight: string;
    subtitle: string;
    exploreCta: string;
    sellCta: string;
    exploreVarieties: string;
    featuredTitle: string;
  };
  categories: {
    all: string;
    freshTable: string;
    exportGrade: string;
    organic: string;
    processing: string;
    giftBoxes: string;
  };
  varieties: Record<string, string>;
  notifications: {
    title: string;
    markAllRead: string;
    clearAll: string;
    unreadLabel: string;
    emptyTitle: string;
    filterAll: string;
    filterUnread: string;
    filterOrders: string;
    filterBids: string;
    filterAlerts: string;
    filterSystem: string;
  };
  common: {
    addToCart: string;
    viewAll: string;
    verified: string;
    inStock: string;
    selectLanguage: string;
    paymentLegalNotice: string;
  };
}

export const EN_PACK: TranslationPack = {
  brandTagline: "Farm to Globe",
  nav: {
    market: "Market",
    compare: "Compare",
    aiStudio: "AI Studio",
    logistics: "Logistics",
    exports: "Exports",
    messages: "Messages",
    orders: "Orders",
    wishlist: "Wishlist",
    profile: "Profile & Settings",
    signIn: "Sign In / Register",
    searchPlaceholder: "Search Alphonso, Kesar, Ratnagiri...",
  },
  hero: {
    eyebrow: "India-Wide Digital Mango Trade",
    titleLine1: "Fresh from Indian orchards",
    titleHighlight: "to markets worldwide.",
    subtitle:
      "Source authentic Ratnagiri Alphonso, Gir Kesar, Nuzvid Banganapalli, and Malihabad Dashehari directly from verified farmers, wholesalers, and export packhouses.",
    exploreCta: "Explore Mango Market",
    sellCta: "List Your Harvest",
    exploreVarieties: "Explore by Mango Variety",
    featuredTitle: "Featured Mango Lots",
  },
  categories: {
    all: "All Categories",
    freshTable: "Fresh Table Mangoes",
    exportGrade: "Export Grade Lots",
    organic: "Organic Certified",
    processing: "Processing & Pulp",
    giftBoxes: "Premium Gift Boxes",
  },
  varieties: {
    Alphonso: "Alphonso",
    Kesar: "Kesar",
    Banganapalli: "Banganapalli",
    Totapuri: "Totapuri",
    Dashehari: "Dashehari",
    Langra: "Langra",
    Himayat: "Himayat",
    Badami: "Badami",
  },
  notifications: {
    title: "Notifications",
    markAllRead: "Mark all read",
    clearAll: "Clear all",
    unreadLabel: "unread update(s)",
    emptyTitle: "All caught up",
    filterAll: "All",
    filterUnread: "Unread",
    filterOrders: "Orders",
    filterBids: "Bids",
    filterAlerts: "Price Alerts",
    filterSystem: "System",
  },
  common: {
    addToCart: "Add",
    viewAll: "View all",
    verified: "Verified",
    inStock: "left",
    selectLanguage: "Select Language",
    paymentLegalNotice:
      "Critical payment, legal, invoice, and contractual terms are displayed in reviewed English until certified legal translations are completed for this language.",
  },
};

type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

export const PARTIAL_TRANSLATIONS: Record<Exclude<LocaleCode, "en">, DeepPartial<TranslationPack>> = {
  hi: {
    brandTagline: "बाग से विश्व तक",
    nav: {
      market: "बाज़ार", compare: "तुलना", aiStudio: "AI स्टूडियो", logistics: "लॉजिस्टिक्स",
      exports: "निर्यात", messages: "संदेश", orders: "ऑर्डर", wishlist: "पसंदीदा",
      profile: "प्रोफ़ाइल और सेटिंग्स", signIn: "लॉग इन / पंजीकरण",
      searchPlaceholder: "अल्फोन्सो, केसर, रत्नागिरी खोजें...",
    },
    hero: {
      eyebrow: "अखिल भारतीय डिजिटल आम व्यापार",
      titleLine1: "भारतीय बागों से ताज़ा",
      titleHighlight: "विश्व भर के बाज़ारों तक।",
      subtitle: "सत्यापित किसानों, थोक विक्रेताओं और निर्यातकों से सीधे प्रामाणिक अल्फोन्सो, गिर केसर, बंगनपल्ली और दशहरी खरीदें।",
      exploreCta: "आम बाज़ार देखें", sellCta: "अपनी फसल सूचीबद्ध करें",
      exploreVarieties: "आम की किस्मों से खोजें", featuredTitle: "प्रमुख आम लॉट",
    },
    categories: { all: "सभी श्रेणियाँ", freshTable: "ताज़ा आम", exportGrade: "निर्यात ग्रेड", organic: "जैविक प्रमाणित", processing: "प्रोसेसिंग और पल्प", giftBoxes: "प्रीमियम गिफ्ट बॉक्स" },
    varieties: { Alphonso: "अल्फोन्सो (हापुस)", Kesar: "केसर", Banganapalli: "बंगनपल्ली", Totapuri: "तोतापुरी", Dashehari: "दशहरी", Langra: "लंगड़ा", Himayat: "हिमायत", Badami: "बादामी" },
    notifications: { title: "सूचनाएँ", markAllRead: "सभी पढ़ा हुआ चिह्नित करें", clearAll: "सभी साफ़ करें", unreadLabel: "अपठित सूचनाएँ", emptyTitle: "सभी सूचनाएँ पढ़ी जा चुकी हैं", filterAll: "सभी", filterUnread: "अपठित", filterOrders: "ऑर्डर", filterBids: "बोलियाँ", filterAlerts: "मूल्य अलर्ट", filterSystem: "सिस्टम" },
    common: { addToCart: "जोड़ें", viewAll: "सभी देखें", verified: "सत्यापित", inStock: "शेष", selectLanguage: "भाषा चुनें" },
  },
  kn: {
    brandTagline: "ತೋಟದಿಂದ ಜಗತ್ತಿಗೆ",
    nav: {
      market: "ಮಾರುಕಟ್ಟೆ", compare: "ಹೋಲಿಕೆ", aiStudio: "AI ಸ್ಟುಡಿಯೋ", logistics: "ಲಾಜಿಸ್ಟಿಕ್ಸ್",
      exports: "ರಫ್ತು", messages: "ಸಂದೇಶಗಳು", orders: "ಆರ್ಡರ್‌ಗಳು", wishlist: "ಇಷ್ಟಪಟ್ಟಿ",
      profile: "ಪ್ರೊಫೈಲ್ ಮತ್ತು ಸೆಟ್ಟಿಂಗ್‌ಗಳು", signIn: "ಲಾಗಿನ್ / ನೋಂದಣಿ",
      searchPlaceholder: "ಅಲ್ಫೋನ್ಸೊ, ಕೇಸರ್, ಬಾದಾಮಿ ಹುಡುಕಿ...",
    },
    hero: {
      eyebrow: "ಭಾರತದಾದ್ಯಂತ ಡಿಜಿಟಲ್ ಮಾವಿನ ವ್ಯಾಪಾರ",
      titleLine1: "ಭಾರತೀಯ ತೋಟಗಳಿಂದ ತಾಜಾ",
      titleHighlight: "ಪ್ರಪಂಚದ ಮಾರುಕಟ್ಟೆಗಳಿಗೆ.",
      subtitle: "ಪರಿಶೀಲಿತ ರೈತರು, ಸಗಟು ವ್ಯಾಪಾರಿಗಳು ಮತ್ತು ರಫ್ತುದಾರರಿಂದ ನೇರವಾಗಿ ಮಾವಿನ ಹಣ್ಣುಗಳನ್ನು ಖರೀದಿಸಿ.",
      exploreCta: "ಮಾರುಕಟ್ಟೆ ನೋಡಿ", sellCta: "ನಿಮ್ಮ ಬೆಳೆ ಸೇರಿಸಿ",
      exploreVarieties: "ಮಾವಿನ ತಳಿಗಳ ಪ್ರಕಾರ", featuredTitle: "ಪ್ರಮುಖ ಮಾವಿನ ಲಾಟ್‌ಗಳು",
    },
    categories: { all: "ಎಲ್ಲಾ ವರ್ಗಗಳು", freshTable: "ತಾಜಾ ಮಾವು", exportGrade: "ರಫ್ತು ದರ್ಜೆ", organic: "ಸಾವಯವ ಪ್ರಮಾಣಿತ", processing: "ಪಲ್ಪ್ ಮತ್ತು ಸಂಸ್ಕರಣೆ", giftBoxes: "ಉಡುಗೊರೆ ಪೆಟ್ಟಿಗೆಗಳು" },
    varieties: { Alphonso: "ಅಲ್ಫೋನ್ಸೊ", Kesar: "ಕೇಸರ್", Banganapalli: "ಬಂಗನಪಲ್ಲಿ", Totapuri: "ತೋತಾಪುರಿ", Dashehari: "ದಶಹರಿ", Langra: "ಲಂಗ್ರಾ", Himayat: "ಹಿಮಾಯತ್", Badami: "ಬಾದಾಮಿ" },
    notifications: { title: "ಸೂಚನೆಗಳು", markAllRead: "ಎಲ್ಲವನ್ನೂ ಓದಿದ್ದೇವೆ", clearAll: "ಎಲ್ಲಾ ಅಳಿಸಿ", unreadLabel: "ಓದದ ಸೂಚನೆಗಳು", emptyTitle: "ಯಾವುದೇ ಹೊಸ ಸೂಚನೆಗಳಿಲ್ಲ", filterAll: "ಎಲ್ಲಾ", filterUnread: "ಓದದವು", filterOrders: "ಆರ್ಡರ್", filterBids: "ಬಿಡ್‌ಗಳು", filterAlerts: "ಬೆಲೆ ಎಚ್ಚರಿಕೆ", filterSystem: "ಸಿಸ್ಟಮ್" },
    common: { addToCart: "ಸೇರಿಸಿ", viewAll: "ಎಲ್ಲಾ ನೋಡಿ", verified: "ಪರಿಶೀಲಿಸಲಾಗಿದೆ", inStock: "ಬಾಕಿ", selectLanguage: "ಭಾಷೆ ಆಯ್ಕೆಮಾಡಿ" },
  },
  te: {
    brandTagline: "తోట నుండి ప్రపంచానికి",
    nav: {
      market: "మార్కెట్", compare: "పోలిక", aiStudio: "AI స్టూడియో", logistics: "లాజిస్టిక్స్",
      exports: "ఎగుమతులు", messages: "సందేశాలు", orders: "ఆర్డర్లు", wishlist: "ఇష్టమైనవి",
      profile: "ప్రొఫైల్ & సెట్టింగ్స్", signIn: "లాగిన్ / రిజిస్టర్",
      searchPlaceholder: "బంగినపల్లి, ఆల్ఫాన్సో, కేసర్ వెతకండి...",
    },
    hero: {
      eyebrow: "భారతదేశ డిజిటల్ మామిడి వాణిజ్యం",
      titleLine1: "భారతీయ తోటల నుండి తాజాగా",
      titleHighlight: "ప్రపంచ మార్కెట్లకు.",
      subtitle: "ధృవీకరించబడిన రైతులు మరియు ఎగుమతిదారుల నుండి నేరుగా నాణ్యమైన మామిడి పండ్లను కొనుగోలు చేయండి.",
      exploreCta: "మార్కెట్ చూడండి", sellCta: "మీ పంటను జాబితా చేయండి",
      exploreVarieties: "మామిడి రకాల వారీగా", featuredTitle: "ప్రత్యేక మామిడి లాట్లు",
    },
    categories: { all: "అన్ని వర్గాలు", freshTable: "తాజా మామిడి", exportGrade: "ఎగుమతి గ్రేడ్", organic: "సేంద్రియ ధృవీకరణ", processing: "ప్రాసెసింగ్ & పల్ప్", giftBoxes: "గిఫ్ట్ బాక్స్‌లు" },
    varieties: { Alphonso: "ఆల్ఫాన్సో", Kesar: "కేసర్", Banganapalli: "బంగినపల్లి", Totapuri: "తోతాపురి", Dashehari: "దసేహరి", Langra: "లంగ్రా", Himayat: "హిమాయత్", Badami: "బాదామి" },
    notifications: { title: "నోటిఫికేషన్లు", markAllRead: "అన్నీ చదివినట్లు గుర్తించు", clearAll: "అన్నీ క్లియర్ చేయండి", unreadLabel: "చదవని అప్‌డేట్లు", emptyTitle: "అన్నీ చదివేశారు", filterAll: "అన్నీ", filterUnread: "చదవనివి", filterOrders: "ఆర్డర్లు", filterBids: "బిడ్లు", filterAlerts: "ధర అలర్ట్లు", filterSystem: "సిస్టమ్" },
    common: { addToCart: "జోడించు", viewAll: "అన్నీ చూడండి", verified: "ధృవీకరించబడింది", inStock: "లభ్యం", selectLanguage: "భాషను ఎంచుకోండి" },
  },
  ta: {
    brandTagline: "தோட்டத்தில் இருந்து உலகிற்கு",
    nav: {
      market: "சந்தை", compare: "ஒப்பீடு", aiStudio: "AI ஸ்டூடியோ", logistics: "போக்குவரத்து",
      exports: "ஏற்றுமதி", messages: "செய்திகள்", orders: "ஆர்டர்கள்", wishlist: "விருப்பப்பட்டியல்",
      profile: "சுயவிவரம் & அமைப்புகள்", signIn: "உள்நுழை / பதிவு",
      searchPlaceholder: "அல்போன்சோ, கேசர், மாம்பழம் தேடுங்கள்...",
    },
    hero: {
      eyebrow: "இந்தியா முழுவதும் டிஜிட்டல் மாம்பழ வர்த்தகம்",
      titleLine1: "இந்திய தோட்டங்களில் இருந்து",
      titleHighlight: "உலக சந்தைகளுக்கு.",
      subtitle: "சரிபார்க்கப்பட்ட விவசாயிகள் மற்றும் ஏற்றுமதியாளர்களிடமிருந்து நேரடியாக தரமான மாம்பழங்களை வாங்குங்கள்.",
      exploreCta: "சந்தையைப் பார்க்க", sellCta: "அறுவடையை பட்டியலிடவும்",
      exploreVarieties: "மாம்பழ வகைகளால் தேடுங்கள்", featuredTitle: "சிறப்பு மாம்பழ தொகுப்புகள்",
    },
    categories: { all: "அனைத்து வகைகள்", freshTable: "புதிய மாம்பழம்", exportGrade: "ஏற்றுமதி தரம்", organic: "இயற்கை சான்று", processing: "பதப்படுத்துதல்", giftBoxes: "பரிசு பெட்டிகள்" },
    varieties: { Alphonso: "அல்போன்சோ", Kesar: "கேசர்", Banganapalli: "பங்கனப்பள்ளி", Totapuri: "கிளிமூக்கு", Dashehari: "தசேரி", Langra: "லங்ரா", Himayat: "இமாம் பசந்த்", Badami: "பாதாமி" },
    notifications: { title: "அறிவிப்புகள்", markAllRead: "அனைத்தும் படித்ததாக குறி", clearAll: "அனைத்தும் நீக்கு", unreadLabel: "படிக்காதவை", emptyTitle: "புதிய அறிவிப்புகள் இல்லை", filterAll: "அனைத்தும்", filterUnread: "படிக்காதவை", filterOrders: "ஆர்டர்கள்", filterBids: "ஏலங்கள்", filterAlerts: "விலை எச்சரிக்கை", filterSystem: "அமைப்பு" },
    common: { addToCart: "சேர்", viewAll: "அனைத்தும்", verified: "சரிபார்க்கப்பட்டது", inStock: "மீதம்", selectLanguage: "மொழியை தேர்ந்தெடுக்கவும்" },
  },
  ml: {
    brandTagline: "തോട്ടത്തിൽ നിന്ന് ലോകത്തേക്ക്",
    nav: {
      market: "വിപണി", compare: "താരതമ്യം", aiStudio: "AI സ്റ്റുഡിയോ", logistics: "ലോജിസ്റ്റിക്സ്",
      exports: "കയറ്റുമതി", messages: "സന്ദേശങ്ങൾ", orders: "ഓർഡറുകൾ", wishlist: "പ്രിയപ്പെട്ടവ",
      profile: "പ്രൊഫൈലും ക്രമീകരണങ്ങളും", signIn: "ലോഗിൻ / രജിസ്റ്റർ",
      searchPlaceholder: "അൽഫോൻസോ, കേസർ, മാങ്ങ തിരയുക...",
    },
    hero: {
      eyebrow: "ഇന്ത്യൻ ഡിജിറ്റൽ മാങ്ങ വിപണി",
      titleLine1: "ഇന്ത്യൻ തോട്ടങ്ങളിൽ നിന്ന്",
      titleHighlight: "ലോക വിപണിയിലേക്ക്.",
      subtitle: "പരിശോധിച്ച കർഷകരിൽ നിന്നും കയറ്റുമതിക്കാരിൽ നിന്നും നേരിട്ട് മാങ്ങകൾ വാങ്ങൂ.",
      exploreCta: "വിപണി കാണുക", sellCta: "വിളവ് ലിസ്റ്റ് ചെയ്യുക",
      exploreVarieties: "മാങ്ങ ഇനങ്ങൾ", featuredTitle: "പ്രധാന മാങ്ങ ലോട്ടുകൾ",
    },
    categories: { all: "എല്ലാ വിഭാഗങ്ങളും", freshTable: "പുതിയ മാങ്ങകൾ", exportGrade: "കയറ്റുമതി ഗ്രേഡ്", organic: "ജൈവ സാക്ഷ്യപത്രം", processing: "പ്രോസസിംഗ് & പൾപ്പ്", giftBoxes: "ഗിഫ്റ്റ് ബോക്സുകൾ" },
    varieties: { Alphonso: "അൽഫോൻസോ", Kesar: "കേസർ", Banganapalli: "ബംഗനപ്പള്ളി", Totapuri: "തോതാപുരി", Dashehari: "ദസേരി", Langra: "ലംഗ്ര", Himayat: "ഹിമായത്ത്", Badami: "ബാദാമി" },
    notifications: { title: "അറിയിപ്പുകൾ", markAllRead: "എല്ലാം വായിച്ചതായി അടയാളപ്പെടുത്തുക", clearAll: "എല്ലാം മായ്ക്കുക", unreadLabel: "വായിക്കാത്തവ", emptyTitle: "പുതിയ അറിയിപ്പുകളില്ല", filterAll: "എല്ലാം", filterUnread: "വായിക്കാത്തവ", filterOrders: "ഓർഡറുകൾ", filterBids: "ബിഡുകൾ", filterAlerts: "വില മുന്നറിയിപ്പ്", filterSystem: "സിസ്റ്റം" },
    common: { addToCart: "ചേർക്കുക", viewAll: "എല്ലാം കാണുക", verified: "പരിശോധിച്ചത്", inStock: "ബാക്കി", selectLanguage: "ഭാഷ തിരഞ്ഞെടുക്കുക" },
  },
  mr: {
    brandTagline: "बागेतून जगापर्यंत",
    nav: {
      market: "बाजारपेठ", compare: "तुलना", aiStudio: "AI स्टुडिओ", logistics: "लॉजिस्टिक्स",
      exports: "निर्यात", messages: "संदेश", orders: "ऑर्डर्स", wishlist: "आवडते",
      profile: "प्रोफाइल आणि सेटिंग्ज", signIn: "लॉग इन / नोंदणी",
      searchPlaceholder: "हापूस, केसर, रत्नागिरी शोधा...",
    },
    hero: {
      eyebrow: "भारतव्यापी डिजिटल आंबा व्यापार",
      titleLine1: "भारतीय बागांमधून ताजे",
      titleHighlight: "जगभरातील बाजारात.",
      subtitle: "प्रमाणित शेतकरी, घाऊक विक्रेते आणि निर्यातदारांकडून थेट अस्सल हापूस आणि केसर आंबे खरेदी करा.",
      exploreCta: "आंबा बाजार पहा", sellCta: "तुमचा माल सूचीबद्ध करा",
      exploreVarieties: "आंब्याच्या जातीनुसार शोधा", featuredTitle: "प्रमुख आंबा लॉट",
    },
    categories: { all: "सर्व वर्ग", freshTable: "ताजे आंबे", exportGrade: "निर्यात दर्जा", organic: "सेंद्रिय प्रमाणित", processing: "प्रक्रिया व पल्प", giftBoxes: "गिफ्ट बॉक्स" },
    varieties: { Alphonso: "हापूस (अल्फोन्सो)", Kesar: "केसर", Banganapalli: "बंगनपल्ली", Totapuri: "तोतापुरी", Dashehari: "दशहरी", Langra: "लंगडा", Himayat: "हिमायत", Badami: "बादामी" },
    notifications: { title: "सूचना", markAllRead: "सर्व वाचले म्हणून चिन्हांकित करा", clearAll: "सर्व साफ करा", unreadLabel: "न वाचलेल्या सूचना", emptyTitle: "सर्व सूचना वाचल्या आहेत", filterAll: "सर्व", filterUnread: "न वाचलेल्या", filterOrders: "ऑर्डर्स", filterBids: "बोल्या", filterAlerts: "किंमत अलर्ट", filterSystem: "सिस्टम" },
    common: { addToCart: "जोडा", viewAll: "सर्व पहा", verified: "सत्यापित", inStock: "शिल्लक", selectLanguage: "भाषा निवडा" },
  },
  bn: {
    brandTagline: "বাগান থেকে বিশ্বে",
    nav: {
      market: "বাজার", compare: "তুলনা", aiStudio: "AI স্টুডিও", logistics: "লজিস্টিক্স",
      exports: "রপ্তানি", messages: "বার্তা", orders: "অর্ডার", wishlist: "পছন্দের তালিকা",
      profile: "প্রোফাইল ও সেটিংস", signIn: "লগ ইন / নিবন্ধন",
      searchPlaceholder: "আলফানসো, কেশর, আম খুঁজুন...",
    },
    hero: {
      eyebrow: "ভারতজুড়ে ডিজিটাল আম বাণিজ্য",
      titleLine1: "ভারতীয় বাগান থেকে তাজা",
      titleHighlight: "বিশ্ববাজারে।",
      subtitle: "যাচাইকৃত কৃষক, পাইকার ও রপ্তানিকারকদের কাছ থেকে সরাসরি খাঁটি আম কিনুন।",
      exploreCta: "আমের বাজার দেখুন", sellCta: "আপনার ফসল তালিকাভুক্ত করুন",
      exploreVarieties: "আমের জাত অনুযায়ী", featuredTitle: "বিশেষ আমের লট",
    },
    categories: { all: "সব বিভাগ", freshTable: "তাজা আম", exportGrade: "রপ্তানি মানের", organic: "জৈব প্রত্যয়িত", processing: "প্রসেসিং ও পাল্প", giftBoxes: "গিফট বক্স" },
    varieties: { Alphonso: "আলফানসো", Kesar: "কেশর", Banganapalli: "বঙ্গনপল্লী", Totapuri: "তোতাপুরী", Dashehari: "দশহরী", Langra: "ল্যাংড়া", Himayat: "হিমায়েত", Badami: "বাদামী" },
    notifications: { title: "বিজ্ঞপ্তি", markAllRead: "সব পঠিত চিহ্নিত করুন", clearAll: "সব মুছুন", unreadLabel: "অপঠিত বিজ্ঞপ্তি", emptyTitle: "নতুন বিজ্ঞপ্তি নেই", filterAll: "সব", filterUnread: "অপঠিত", filterOrders: "অর্ডার", filterBids: "বিড", filterAlerts: "দাম সতর্কতা", filterSystem: "সিস্টেম" },
    common: { addToCart: "যোগ করুন", viewAll: "সব দেখুন", verified: "যাচাইকৃত", inStock: "বাকি", selectLanguage: "ভাষা নির্বাচন করুন" },
  },
  gu: {
    brandTagline: "બાગથી વિશ્વ સુધી",
    nav: {
      market: "બજાર", compare: "તુલના", aiStudio: "AI સ્ટુડિયો", logistics: "લોજિસ્ટિક્સ",
      exports: "નિકાસ", messages: "સંદેશાઓ", orders: "ઓર્ડર", wishlist: "મનપસંદ",
      profile: "પ્રોફાઇલ અને સેટિંગ્સ", signIn: "લોગ ઇન / નોંધણી",
      searchPlaceholder: "હાફૂસ, ગીર કેસર, કેરી શોધો...",
    },
    hero: {
      eyebrow: "ભારતભરમાં ડિજિટલ કેરી વ્યાપાર",
      titleLine1: "ભારતીય બાગોથી તાજી",
      titleHighlight: "વિશ્વના બજારો સુધી.",
      subtitle: "ચકાસાયેલા ખેડૂતો અને નિકાસકારો પાસેથી સીધી અસલ ગીર કેસર અને હાફૂસ કેરી ખરીદો.",
      exploreCta: "બજાર જુઓ", sellCta: "તમારો પાક મૂકો",
      exploreVarieties: "કેરીની જાત મુજબ", featuredTitle: "ખાસ કેરી લોટ્સ",
    },
    categories: { all: "બધી શ્રેણીઓ", freshTable: "તાજી કેરી", exportGrade: "નિકાસ ગ્રેડ", organic: "ઓર્ગેનિક પ્રમાણિત", processing: "પ્રોસેસિંગ અને પલ્પ", giftBoxes: "ગિફ્ટ બોક્સ" },
    varieties: { Alphonso: "હાફૂસ", Kesar: "ગીર કેસર", Banganapalli: "બંગનપલ્લી", Totapuri: "તોતાપુરી", Dashehari: "દશેહરી", Langra: "લંગડા", Himayat: "હિમાયત", Badami: "બાદામી" },
    notifications: { title: "સૂચનાઓ", markAllRead: "બધા વાંચ્યા ચિહ્નિત કરો", clearAll: "બધું સાફ કરો", unreadLabel: "ન વાંચેલી સૂચનાઓ", emptyTitle: "બધું વાંચી લીધું", filterAll: "બધા", filterUnread: "ન વાંચેલા", filterOrders: "ઓર્ડર", filterBids: "બોલીઓ", filterAlerts: "ભાવ એલર્ટ", filterSystem: "સિસ્ટમ" },
    common: { addToCart: "ઉમેરો", viewAll: "બધા જુઓ", verified: "ચકાસાયેલ", inStock: "બાકી", selectLanguage: "ભાષા પસંદ કરો" },
  },
  pa: {
    brandTagline: "ਬਾਗ਼ ਤੋਂ ਦੁਨੀਆ ਤੱਕ",
    nav: {
      market: "ਮੰਡੀ", compare: "ਤੁਲਨਾ", aiStudio: "AI ਸਟੂਡੀਓ", logistics: "ਲੌਜਿਸਟਿਕਸ",
      exports: "ਨਿਰਯਾਤ", messages: "ਸੁਨੇਹੇ", orders: "ਆਰਡਰ", wishlist: "ਪਸੰਦੀਦਾ",
      profile: "ਪ੍ਰੋਫਾਈਲ ਤੇ ਸੈਟਿੰਗਾਂ", signIn: "ਲੌਗ ਇਨ / ਰਜਿਸਟਰ",
      searchPlaceholder: "ਅਲਫੋਂਸੋ, ਕੇਸਰ, ਅੰਬ ਖੋਜੋ...",
    },
    hero: {
      eyebrow: "ਭਾਰਤ-ਪੱਧਰੀ ਡਿਜੀਟਲ ਅੰਬ ਵਪਾਰ",
      titleLine1: "ਭਾਰਤੀ ਬਾਗ਼ਾਂ ਤੋਂ ਤਾਜ਼ੇ",
      titleHighlight: "ਵਿਸ਼ਵ ਮੰਡੀਆਂ ਤੱਕ।",
      subtitle: "ਪ੍ਰਮਾਣਿਤ ਕਿਸਾਨਾਂ ਅਤੇ ਨਿਰਯਾਤਕਾਂ ਤੋਂ ਸਿੱਧਾ ਤਾਜ਼ੇ ਅੰਬ ਖਰੀਦੋ।",
      exploreCta: "ਮੰਡੀ ਵੇਖੋ", sellCta: "ਫਸਲ ਸੂਚੀਬੱਧ ਕਰੋ",
      exploreVarieties: "ਅੰਬ ਦੀਆਂ ਕਿਸਮਾਂ", featuredTitle: "ਪ੍ਰਮੁੱਖ ਅੰਬ ਲਾਟ",
    },
    categories: { all: "ਸਾਰੀਆਂ ਸ਼੍ਰੇਣੀਆਂ", freshTable: "ਤਾਜ਼ੇ ਅੰਬ", exportGrade: "ਨਿਰਯਾਤ ਗ੍ਰੇਡ", organic: "ਆਰਗੈਨਿਕ", processing: "ਪ੍ਰੋਸੈਸਿੰਗ ਤੇ ਪਲਪ", giftBoxes: "ਗਿਫਟ ਬਾਕਸ" },
    varieties: { Alphonso: "ਅਲਫੋਂਸੋ", Kesar: "ਕੇਸਰ", Banganapalli: "ਬੰਗਨਪੱਲੀ", Totapuri: "ਤੋਤਾਪੁਰੀ", Dashehari: "ਦਸ਼ਹਿਰੀ", Langra: "ਲੰਗੜਾ", Himayat: "ਹਿਮਾਇਤ", Badami: "ਬਾਦਾਮੀ" },
    notifications: { title: "ਸੂਚਨਾਵਾਂ", markAllRead: "ਸਭ ਪੜ੍ਹੇ ਮਾਰਕ ਕਰੋ", clearAll: "ਸਭ ਸਾਫ਼ ਕਰੋ", unreadLabel: "ਅਣਪੜ੍ਹੇ", emptyTitle: "ਕੋਈ ਨਵੀਂ ਸੂਚਨਾ ਨਹੀਂ", filterAll: "ਸਭ", filterUnread: "ਅਣਪੜ੍ਹੇ", filterOrders: "ਆਰਡਰ", filterBids: "ਬੋਲੀਆਂ", filterAlerts: "ਕੀਮਤ ਅਲਰਟ", filterSystem: "ਸਿਸਟਮ" },
    common: { addToCart: "ਜੋੜੋ", viewAll: "ਸਭ ਵੇਖੋ", verified: "ਪ੍ਰਮਾਣਿਤ", inStock: "ਬਾਕੀ", selectLanguage: "ਭਾਸ਼ਾ ਚੁਣੋ" },
  },
  or: {
    brandTagline: "ବଗିଚାରୁ ବିଶ୍ୱକୁ",
    nav: {
      market: "ବଜାର", compare: "ତୁଳନା", aiStudio: "AI ଷ୍ଟୁଡିଓ", logistics: "ଲଜିଷ୍ଟିକ୍ସ",
      exports: "ରପ୍ତାନି", messages: "ବାର୍ତ୍ତା", orders: "ଅର୍ଡର", wishlist: "ପସନ୍ଦ ତାଲିକା",
      profile: "ପ୍ରୋଫାଇଲ୍ ଓ ସେଟିଂସ୍", signIn: "ଲଗ୍ ଇନ୍ / ପଞ୍ଜୀକରଣ",
      searchPlaceholder: "ଆଲଫୋନସୋ, କେଶର, ଆମ୍ବ ଖୋଜନ୍ତୁ...",
    },
    hero: {
      eyebrow: "ସର୍ବଭାରତୀୟ ଡିଜିଟାଲ୍ ଆମ୍ବ ବ୍ୟବସାୟ",
      titleLine1: "ଭାରତୀୟ ବଗିଚାରୁ ସତେଜ",
      titleHighlight: "ବିଶ୍ୱ ବଜାରକୁ।",
      subtitle: "ଯାଞ୍ଚ ହୋଇଥିବା ଚାଷୀ ଓ ରପ୍ତାନିକାରୀଙ୍କଠାରୁ ସିଧାସଳଖ ଆମ୍ବ କିଣନ୍ତୁ।",
      exploreCta: "ଆମ୍ବ ବଜାର ଦେଖନ୍ତୁ", sellCta: "ଫସଲ ଯୋଡ଼ନ୍ତୁ",
      exploreVarieties: "ଆମ୍ବ କିସମ ଅନୁଯାୟୀ", featuredTitle: "ପ୍ରମୁଖ ଆମ୍ବ ଲଟ୍",
    },
    categories: { all: "ସବୁ ବିଭାଗ", freshTable: "ସତେଜ ଆମ୍ବ", exportGrade: "ରପ୍ତାନି ଗ୍ରେଡ୍", organic: "ଜୈବିକ", processing: "ପ୍ରସେସିଂ ଓ ପଲ୍ପ", giftBoxes: "ଗିଫ୍ଟ ବକ୍ସ" },
    varieties: { Alphonso: "ଆଲଫୋନସୋ", Kesar: "କେଶର", Banganapalli: "ବଙ୍ଗନପଲ୍ଲୀ", Totapuri: "ତୋତାପୁରୀ", Dashehari: "ଦଶହରୀ", Langra: "ଲଙ୍ଗଡ଼ା", Himayat: "ହିମାୟତ", Badami: "ବାଦାମୀ" },
    notifications: { title: "ସୂଚନା", markAllRead: "ସବୁ ପଢ଼ା ହୋଇଛି", clearAll: "ସବୁ ସଫା କରନ୍ତୁ", unreadLabel: "ଅପଠିତ", emptyTitle: "ନୂଆ ସୂଚନା ନାହିଁ", filterAll: "ସବୁ", filterUnread: "ଅପଠିତ", filterOrders: "ଅର୍ଡର", filterBids: "ବିଡ୍", filterAlerts: "ଦର ଆଲର୍ଟ", filterSystem: "ସିଷ୍ଟମ୍" },
    common: { addToCart: "ଯୋଡ଼ନ୍ତୁ", viewAll: "ସବୁ ଦେଖନ୍ତୁ", verified: "ଯାଞ୍ଚ ହୋଇଛି", inStock: "ବାକି", selectLanguage: "ଭାଷା ବାଛନ୍ତୁ" },
  },
  ur: {
    brandTagline: "باغ سے دنیا تک",
    nav: {
      market: "مارکیٹ", compare: "موازنہ", aiStudio: "AI اسٹوڈیو", logistics: "لاجسٹکس",
      exports: "برآمدات", messages: "پیغامات", orders: "آرڈرز", wishlist: "پسندیدہ",
      profile: "پروفائل اور ترتیبات", signIn: "لاگ ان / رجسٹر",
      searchPlaceholder: "الفانسو، کیسر، آم تلاش کریں...",
    },
    hero: {
      eyebrow: "آل انڈیا ڈیجیٹل آم تجارت",
      titleLine1: "ہندوستانی باغات سے تازہ",
      titleHighlight: "عالمی منڈیوں تک۔",
      subtitle: "تصدیق شدہ کسانوں اور برآمد کنندگان سے براہِ راست معیاری آم خریدیں۔",
      exploreCta: "آم مارکیٹ دیکھیں", sellCta: "اپنی فصل شامل کریں",
      exploreVarieties: "آم کی اقسام کے مطابق", featuredTitle: "نمایاں آم لاٹس",
    },
    categories: { all: "تمام اقسام", freshTable: "تازہ آم", exportGrade: "برآمدی معیار", organic: "آرگینک تصدیق شدہ", processing: "پروسیسنگ اور پلپ", giftBoxes: "گفٹ باکس" },
    varieties: { Alphonso: "الفانسو", Kesar: "کیسر", Banganapalli: "بنگن پلی", Totapuri: "طوطاپوری", Dashehari: "دسہری", Langra: "لنگڑا", Himayat: "حمایت", Badami: "بادامی" },
    notifications: { title: "اطلاعات", markAllRead: "سب پڑھا ہوا نشان زد کریں", clearAll: "سب صاف کریں", unreadLabel: "غیر پڑھی ہوئی", emptyTitle: "کوئی نئی اطلاع نہیں", filterAll: "سب", filterUnread: "غیر پڑھی", filterOrders: "آرڈرز", filterBids: "بولیاں", filterAlerts: "قیمت الرٹ", filterSystem: "سسٹم" },
    common: { addToCart: "شامل کریں", viewAll: "سب دیکھیں", verified: "تصدیق شدہ", inStock: "باقی", selectLanguage: "زبان منتخب کریں" },
  },
  // Partial packs for remaining Eighth Schedule languages (safe English fallback for unreviewed keys)
  as: {
    brandTagline: "বাগিচাৰ পৰা বিশ্বলৈ",
    nav: { market: "বজাৰ", compare: "তুলনা", logistics: "লজিষ্টিকছ", exports: "ৰপ্তানি", messages: "বাৰ্তা", orders: "অৰ্ডাৰ", wishlist: "পছন্দ", signIn: "প্ৰৱেশ" },
    hero: { eyebrow: "ভাৰতব্যাপী ডিজিটেল আম বাণিজ্য", titleLine1: "ভাৰতীয় বাগিচাৰ সতেজ আম", titleHighlight: "বিশ্ব বজাৰলৈ।", exploreCta: "বজাৰ চাওক", sellCta: "ফচল যোগ কৰক" },
    common: { addToCart: "যোগ কৰক", verified: "সত্যাপিত", selectLanguage: "ভাষা বাছনি কৰক" },
  },
  kok: {
    brandTagline: "बागांतल्यान संवसाराक",
    nav: { market: "बाजार", compare: "तुळा", orders: "ऑर्डर्स", messages: "संदेश", wishlist: "आवडते", signIn: "भितर सर" },
    hero: { eyebrow: "भारतभर डिजिटल आंब्याचो वेपार", titleLine1: "कोंकणाच्या बागांतलो ताजो", titleHighlight: "हापुस आंबो.", exploreCta: "बाजार पळयात", sellCta: "पीक घालात" },
    varieties: { Alphonso: "हापुस आंबो" },
    common: { addToCart: "जोडात", verified: "प्रमाणित", selectLanguage: "भास निवडात" },
  },
  mni: {
    brandTagline: "ꯂꯧꯕꯨꯛꯇꯒꯤ ꯃꯥꯂꯦꯝꯗ",
    nav: { market: "ꯀꯩꯊꯦꯜ", orders: "ꯑꯣꯔꯗꯔ", messages: "ꯄꯥꯎꯖꯦꯜ", signIn: "ꯆꯪꯂꯛꯄ" },
    hero: { eyebrow: "ꯚꯥꯔꯠꯀꯤ ꯗꯤꯖꯤꯇꯦꯜ ꯍꯩꯅꯧ ꯀꯩꯊꯦꯜ", titleLine1: "ꯑꯐꯕ ꯍꯩꯅꯧ", titleHighlight: "ꯃꯥꯂꯦꯝꯒꯤ ꯀꯩꯊꯦꯜꯗ.", exploreCta: "ꯀꯩꯊꯦꯜ ꯌꯦꯡꯎ" },
    common: { selectLanguage: "ꯂꯣꯟ ꯈꯟꯂꯨ" },
  },
  ne: {
    brandTagline: "बगैंचाबाट विश्वसम्म",
    nav: { market: "बजार", compare: "तुलना", orders: "अर्डर", messages: "सन्देश", wishlist: "मनपर्ने", exports: "निर्यात", signIn: "लग इन" },
    hero: { eyebrow: "डिजिटल आँप बजार", titleLine1: "बगैंचाबाट ताजा आँप", titleHighlight: "विश्व बजारसम्म।", exploreCta: "बजार हेर्नुहोस्", sellCta: "फसल सूचीकृत गर्नुहोस्" },
    common: { addToCart: "थप्नुहोस्", verified: "प्रमाणित", selectLanguage: "भाषा छान्नुहोस्" },
  },
  sa: {
    brandTagline: "उपवनात् विश्वं प्रति",
    nav: { market: "आपणः", compare: "तुलना", messages: "सन्देशाः", orders: "आदेशाः", signIn: "प्रवेशः" },
    hero: { eyebrow: "भारताव्यापि आम्रवाणिज्यम्", titleLine1: "भारतीयोपवनेभ्यः मधुराणि", titleHighlight: "आम्राणि विश्वे।", exploreCta: "आपणं पश्यतु", sellCta: "फलानां निबन्धनम्" },
    common: { addToCart: "योजयतु", verified: "सत्यापितम्", selectLanguage: "भाषां चिनुतु" },
  },
  sd: {
    brandTagline: "باغ کان دنيا تائين",
    nav: { market: "مارڪيٽ", orders: "آرڊر", messages: "پيغام", signIn: "لاگ ان" },
    hero: { eyebrow: "ڊجيٽل انبن جي مارڪيٽ", titleLine1: "باغن جا تازا انب", titleHighlight: "دنيا جي مارڪيٽن تائين.", exploreCta: "مارڪيٽ ڏسو" },
    common: { addToCart: "شامل ڪريو", verified: "تصديق ٿيل", selectLanguage: "ٻولي چونڊيو" },
  },
  ks: {
    brandTagline: "باغ پیٹھ دنیاہس تام",
    nav: { market: "مارکیٹ", orders: "آرڈر", messages: "پیغام", signIn: "لاگ ان" },
    hero: { eyebrow: "ڈیجیٹل اَنب منڈی", titleLine1: "ہندوستانی باغات پیٹھ", titleHighlight: "عالمی مارکیٹن تام.", exploreCta: "مارکیٹ وُچھو" },
    common: { verified: "تصدیق شدہ", selectLanguage: "زبان ژٲرو" },
  },
  mai: {
    brandTagline: "बगीचा सँ विश्व धरि",
    nav: { market: "बजार", compare: "तुलना", orders: "ऑर्डर", messages: "सन्देश", signIn: "लॉग इन" },
    hero: { eyebrow: "डिजिटल आम व्यापार", titleLine1: "बगीचाक ताजा आम", titleHighlight: "विश्व बजार धरि।", exploreCta: "बजार देखू" },
    common: { addToCart: "जोड़ू", verified: "सत्यापित", selectLanguage: "भाषा चुनू" },
  },
  doi: {
    brandTagline: "बागां थमां दुनिया तगर",
    nav: { market: "बजार", orders: "आर्डर", messages: "सन्देश", signIn: "लाग इन" },
    hero: { eyebrow: "डिजिटल अंब व्यापार", titleLine1: "ताजे भारतीय अंब", titleHighlight: "विश्व बजारां तगर।", exploreCta: "बजार दिक्खो" },
    common: { addToCart: "जोड़ो", verified: "सत्यापित", selectLanguage: "भाशा चुनो" },
  },
  brx: {
    brandTagline: "बिबारनिफ्राय बुहुमसिम",
    nav: { market: "हाथाइ", orders: "अर्डार", messages: "रादाब", signIn: "हाबनाय" },
    hero: { eyebrow: "डिजिटेल थाइजो हाथाइ", titleLine1: "गोथां थाइजो", titleHighlight: "बुहुमनि हाथाइसिम।", exploreCta: "हाथाइ नाय" },
    common: { selectLanguage: "राव सायख" },
  },
  sat: {
    brandTagline: "ᱵᱟᱜᱟᱱ ᱠᱷᱚᱱ ᱫᱷᱟᱹᱨᱛᱤ",
    nav: { market: "ᱦᱟᱴ", orders: "ᱚᱨᱰᱟᱨ", messages: "ᱠᱷᱚᱵᱚᱨ", signIn: "ᱵᱚᱞᱚᱱ" },
    hero: { eyebrow: "ᱰᱤᱡᱤᱴᱟᱞ ᱩᱞ ᱵᱮᱯᱟᱨ", titleLine1: "ᱵᱷᱟᱨᱚᱛ ᱵᱟᱜᱟᱱ ᱨᱮᱱᱟᱜ", titleHighlight: "ᱱᱟᱣᱟ ᱩᱞ.", exploreCta: "ᱦᱟᱴ ᱧᱮᱞ ᱢᱮ" },
    common: { selectLanguage: "ᱯᱟᱹᱨᱥᱤ ᱵᱟᱪᱷᱟᱣ ᱢᱮ" },
  },
};

function mergePack(base: TranslationPack, override?: DeepPartial<TranslationPack>): TranslationPack {
  if (!override) return base;
  return {
    brandTagline: override.brandTagline ?? base.brandTagline,
    nav: { ...base.nav, ...(override.nav ?? {}) },
    hero: { ...base.hero, ...(override.hero ?? {}) },
    categories: { ...base.categories, ...(override.categories ?? {}) },
    varieties: { ...base.varieties, ...(override.varieties ?? {}) } as Record<string, string>,
    notifications: { ...base.notifications, ...(override.notifications ?? {}) },
    common: { ...base.common, ...(override.common ?? {}) },
  };
}

export function getTranslationPack(code: LocaleCode): TranslationPack {
  if (code === "en") return EN_PACK;
  return mergePack(EN_PACK, PARTIAL_TRANSLATIONS[code]);
}
