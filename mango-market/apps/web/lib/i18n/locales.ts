export type LocaleCode =
  | "en"
  | "hi"
  | "kn"
  | "te"
  | "ta"
  | "ml"
  | "mr"
  | "bn"
  | "gu"
  | "pa"
  | "or"
  | "as"
  | "ur"
  | "kok"
  | "mni"
  | "ne"
  | "sa"
  | "sd"
  | "ks"
  | "mai"
  | "doi"
  | "brx"
  | "sat";

export interface LocaleMeta {
  code: LocaleCode;
  englishName: string;
  nativeName: string;
  dir: "ltr" | "rtl";
  intlLocale: string;
  script: string;
  reviewStatus: "reviewed" | "core_draft" | "partial_fallback";
}

/**
 * All 23 supported languages: English + all 22 Eighth Schedule Indian languages.
 * Note: Critical payment, legal, and contractual terms remain in reviewed English
 * until formally reviewed by qualified legal translators for each locale.
 */
export const SUPPORTED_LOCALES: LocaleMeta[] = [
  { code: "en", englishName: "English", nativeName: "English", dir: "ltr", intlLocale: "en-IN", script: "Latin", reviewStatus: "reviewed" },
  { code: "hi", englishName: "Hindi", nativeName: "हिन्दी", dir: "ltr", intlLocale: "hi-IN", script: "Devanagari", reviewStatus: "core_draft" },
  { code: "kn", englishName: "Kannada", nativeName: "ಕನ್ನಡ", dir: "ltr", intlLocale: "kn-IN", script: "Kannada", reviewStatus: "core_draft" },
  { code: "te", englishName: "Telugu", nativeName: "తెలుగు", dir: "ltr", intlLocale: "te-IN", script: "Telugu", reviewStatus: "core_draft" },
  { code: "ta", englishName: "Tamil", nativeName: "தமிழ்", dir: "ltr", intlLocale: "ta-IN", script: "Tamil", reviewStatus: "core_draft" },
  { code: "ml", englishName: "Malayalam", nativeName: "മലയാളം", dir: "ltr", intlLocale: "ml-IN", script: "Malayalam", reviewStatus: "core_draft" },
  { code: "mr", englishName: "Marathi", nativeName: "मराठी", dir: "ltr", intlLocale: "mr-IN", script: "Devanagari", reviewStatus: "core_draft" },
  { code: "bn", englishName: "Bengali", nativeName: "বাংলা", dir: "ltr", intlLocale: "bn-IN", script: "Bengali", reviewStatus: "core_draft" },
  { code: "gu", englishName: "Gujarati", nativeName: "ગુજરાતી", dir: "ltr", intlLocale: "gu-IN", script: "Gujarati", reviewStatus: "core_draft" },
  { code: "pa", englishName: "Punjabi", nativeName: "ਪੰਜਾਬੀ", dir: "ltr", intlLocale: "pa-IN", script: "Gurmukhi", reviewStatus: "core_draft" },
  { code: "or", englishName: "Odia", nativeName: "ଓଡ଼ିଆ", dir: "ltr", intlLocale: "or-IN", script: "Odia", reviewStatus: "core_draft" },
  { code: "as", englishName: "Assamese", nativeName: "অসমীয়া", dir: "ltr", intlLocale: "as-IN", script: "Bengali-Assamese", reviewStatus: "partial_fallback" },
  { code: "ur", englishName: "Urdu", nativeName: "اردو", dir: "rtl", intlLocale: "ur-IN", script: "Perso-Arabic", reviewStatus: "core_draft" },
  { code: "kok", englishName: "Konkani", nativeName: "कोंकणी", dir: "ltr", intlLocale: "kok-IN", script: "Devanagari", reviewStatus: "partial_fallback" },
  { code: "mni", englishName: "Manipuri", nativeName: "মৈতৈলোন্ / ꯃꯩꯇꯩꯂꯣꯟ", dir: "ltr", intlLocale: "mni-IN", script: "Meitei Mayek", reviewStatus: "partial_fallback" },
  { code: "ne", englishName: "Nepali", nativeName: "नेपाली", dir: "ltr", intlLocale: "ne-IN", script: "Devanagari", reviewStatus: "partial_fallback" },
  { code: "sa", englishName: "Sanskrit", nativeName: "संस्कृतम्", dir: "ltr", intlLocale: "sa-IN", script: "Devanagari", reviewStatus: "partial_fallback" },
  { code: "sd", englishName: "Sindhi", nativeName: "سنڌي", dir: "rtl", intlLocale: "sd-IN", script: "Arabic", reviewStatus: "partial_fallback" },
  { code: "ks", englishName: "Kashmiri", nativeName: "کٲشُر", dir: "rtl", intlLocale: "ks-IN", script: "Perso-Arabic", reviewStatus: "partial_fallback" },
  { code: "mai", englishName: "Maithili", nativeName: "मैथिली", dir: "ltr", intlLocale: "mai-IN", script: "Devanagari", reviewStatus: "partial_fallback" },
  { code: "doi", englishName: "Dogri", nativeName: "डोगरी", dir: "ltr", intlLocale: "doi-IN", script: "Devanagari", reviewStatus: "partial_fallback" },
  { code: "brx", englishName: "Bodo", nativeName: "बर'/बड़ो", dir: "ltr", intlLocale: "brx-IN", script: "Devanagari", reviewStatus: "partial_fallback" },
  { code: "sat", englishName: "Santali", nativeName: "ᱥᱟᱱᱛᱟᱲᱤ", dir: "ltr", intlLocale: "sat-IN", script: "Ol Chiki", reviewStatus: "partial_fallback" },
];

export const LOCALE_MAP: Record<LocaleCode, LocaleMeta> = Object.fromEntries(
  SUPPORTED_LOCALES.map((l) => [l.code, l])
) as Record<LocaleCode, LocaleMeta>;
