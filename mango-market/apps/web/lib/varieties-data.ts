export type VarietyCategory = "Indian Commercial" | "Hybrid" | "Exotic";
export type KeepingQuality = "Excellent" | "Good" | "Medium" | "Moderate" | "Poor";

export interface MangoVarietyGuideItem {
  id: string;
  name: string;
  aliases?: string[];
  category: "Indian Commercial" | "Hybrid";
  states: string[];
  purpose: string;
  keepingQuality?: KeepingQuality;
  description: string;
  keyNotes?: string;
  parentage?: string;
  institute?: string;
  metrics?: string;
  image?: string;
  swatchClass: string;
}

export interface ExoticVarietyGroup {
  id: string;
  country: string;
  purpose: string;
  varieties: string[];
  accentClass: string;
}

export const VARIETY_REFERENCE_PDF = "/assets/aistudio/man013_84a90519.pdf";

export const INDIAN_COMMERCIAL_VARIETIES: MangoVarietyGuideItem[] = [
  {
    id: "var-alphonso",
    name: "Alphonso",
    aliases: ["Happus"],
    category: "Indian Commercial",
    states: ["Maharashtra", "Gujarat", "Karnataka", "Madhya Pradesh"],
    purpose: "Export, Pulping & Canning",
    keepingQuality: "Excellent",
    description:
      "Fruit medium in size, ovate oblique in shape, orange yellow in colour; juice is moderate-abundant; excellent keeping quality, good for pulping and canning; mainly exported as fresh fruit to other countries.",
    keyNotes: "Flesh develops spongy tissue.",
    image: "/images/alphonso.jpg",
    swatchClass: "from-amber-400 to-orange-500",
  },
  {
    id: "var-bangalora",
    name: "Bangalora",
    aliases: ["Totapuri"],
    category: "Indian Commercial",
    states: ["Andhra Pradesh", "Karnataka", "Tamil Nadu"],
    purpose: "Processing",
    keepingQuality: "Good",
    description:
      "Fruits medium-large, oblong shaped with pointed base with golden yellow colour; good keeping quality; used for processing; heavy and regular bearing variety.",
    keyNotes: "Heavy & regular bearing; susceptible to bacterial spot.",
    image: "/images/totapuri.jpg",
    swatchClass: "from-yellow-300 to-amber-500",
  },
  {
    id: "var-banganapalli",
    name: "Banganapalli",
    aliases: ["Baneshan", "Safeda"],
    category: "Indian Commercial",
    states: ["Andhra Pradesh", "Tamil Nadu"],
    purpose: "Canning & Table",
    keepingQuality: "Good",
    description:
      "Variety suited for dry areas; fruit large sized, obliquely oval in shape, golden yellow in colour; good keeping quality; good for canning.",
    keyNotes: "Suited for dry areas; biennial in habit.",
    image: "/images/banganapalli.jpg",
    swatchClass: "from-yellow-400 to-amber-400",
  },
  {
    id: "var-bombai",
    name: "Bombai",
    aliases: ["Malda"],
    category: "Indian Commercial",
    states: ["Bihar", "West Bengal", "Madhya Pradesh"],
    purpose: "Table & Regional",
    keepingQuality: "Medium",
    description:
      "Variety is alternate bearer; fruit medium, ovate and yellow in colour; keeping quality medium.",
    keyNotes: "Alternate bearer.",
    swatchClass: "from-amber-300 to-yellow-500",
  },
  {
    id: "var-bombay-green",
    name: "Bombay Green",
    category: "Indian Commercial",
    states: ["Uttar Pradesh", "Haryana"],
    purpose: "Early Season Table",
    keepingQuality: "Medium",
    description:
      "Fruit size is medium, shape ovate oblong with spinach green colour; keeping quality is medium; early season variety; biennial in habit.",
    keyNotes: "Highly susceptible to both vegetative and floral malformation.",
    swatchClass: "from-emerald-400 to-lime-600",
  },
  {
    id: "var-dashehari",
    name: "Dashehari",
    category: "Indian Commercial",
    states: ["Uttar Pradesh", "Haryana", "Punjab"],
    purpose: "Table Purpose",
    keepingQuality: "Good",
    description:
      "Best varieties of the country; fruit size is small-medium, shape is elongated with yellow fruit colour, flesh is fibreless; good keeping quality; mainly used for table purpose.",
    keyNotes:
      "Susceptible to mango malformation. Dashehari-51 is a regular bearing and yielding clone.",
    image: "/images/dashehari.jpg",
    swatchClass: "from-lime-400 to-yellow-500",
  },
  {
    id: "var-fernandin",
    name: "Fernandin",
    category: "Indian Commercial",
    states: ["Goa"],
    purpose: "Table Purpose",
    keepingQuality: "Medium",
    description:
      "Fruit size medium-large, fruit shape oval to obliquely oval and fruit colour is yellow with a blush of red on shoulders; medium keeping quality; mostly used for table purpose.",
    swatchClass: "from-yellow-400 to-rose-500",
  },
  {
    id: "var-himsagar",
    name: "Himsagar",
    category: "Indian Commercial",
    states: ["West Bengal", "Bihar"],
    purpose: "Table Purpose",
    keepingQuality: "Good",
    description:
      "Fruit is medium sized ovate fruit with yellow colour; good keeping quality; early season variety and mostly used for table purpose.",
    keyNotes: "Early season variety.",
    image: "/images/himsagar.jpg",
    swatchClass: "from-yellow-300 to-orange-400",
  },
  {
    id: "var-kesar",
    name: "Kesar",
    category: "Indian Commercial",
    states: ["Gujarat"],
    purpose: "Pulping & Juice Concentrates",
    keepingQuality: "Good",
    description:
      "Fruit medium oblong with a red blush on the shoulders; good keeping quality; ideal for pulping and juice concentrates; early season variety.",
    keyNotes: "Early season variety.",
    image: "/images/kesar.jpg",
    swatchClass: "from-orange-400 to-red-500",
  },
  {
    id: "var-kishen-bhog",
    name: "Kishen Bhog",
    category: "Indian Commercial",
    states: ["West Bengal", "Bihar"],
    purpose: "Table & Regional",
    keepingQuality: "Good",
    description:
      "Fruit medium oval oblique with yellow colour; keeping quality is good; bearing heavy.",
    keyNotes: "Heavy bearing.",
    swatchClass: "from-yellow-300 to-amber-500",
  },
  {
    id: "var-langra",
    name: "Langra",
    category: "Indian Commercial",
    states: [
      "Uttar Pradesh",
      "Bihar",
      "Haryana",
      "Madhya Pradesh",
      "Odisha",
      "West Bengal",
      "Punjab",
    ],
    purpose: "Table Purpose",
    keepingQuality: "Poor",
    description:
      "Trees vigorous and spreading; fruit medium, ovate in shape with lettuce green colour; poor keeping quality; skin is very thin and pulp is very sweet; alternate bearing variety mostly used for table purpose.",
    keyNotes: "Very thin skin, sweet pulp; alternate bearing.",
    image: "/images/langra.jpg",
    swatchClass: "from-green-400 to-lime-600",
  },
  {
    id: "var-mankur",
    name: "Mankur",
    category: "Indian Commercial",
    states: ["Goa", "Maharashtra"],
    purpose: "Table Purpose",
    keepingQuality: "Poor",
    description:
      "The variety develops black spots on the skin in rainy season. Fruit is medium ovate and yellow in colour. Fruit quality is very good but keeping quality is poor.",
    keyNotes: "Develops black spots on skin in rainy season.",
    swatchClass: "from-yellow-400 to-amber-600",
  },
  {
    id: "var-mulgoa",
    name: "Mulgoa",
    category: "Indian Commercial",
    states: ["Tamil Nadu", "Karnataka"],
    purpose: "Table Purpose",
    keepingQuality: "Good",
    description:
      "Fruit is large roundish-oblique in shape and yellow in colour; high fruit quality and good keeping quality.",
    swatchClass: "from-amber-300 to-orange-400",
  },
  {
    id: "var-neelum",
    name: "Neelum",
    category: "Indian Commercial",
    states: ["Tamil Nadu", "Karnataka", "Odisha"],
    purpose: "Table & Transport",
    keepingQuality: "Good",
    description:
      "Fruit is medium ovate-oblique in shape and saffron yellow in colour; good keeping quality; high yielding and regular bearing; ideal variety for transporting to distant places. Mostly used for table purpose.",
    keyNotes: "High yielding, regular bearing; ideal for distant transport.",
    image: "/images/neelum.jpg",
    swatchClass: "from-amber-400 to-orange-500",
  },
  {
    id: "var-chausa",
    name: "Samarbehisht Chausa",
    aliases: ["Chausa"],
    category: "Indian Commercial",
    states: ["Uttar Pradesh", "Punjab"],
    purpose: "Table & Processing",
    keepingQuality: "Medium",
    description:
      "Fruit large, ovate to oval oblique in shape and light yellow in colour, flesh fibrous; medium keeping quality; extremely sweet in taste; alternate bearing variety; shows apical dominance. Mostly grown for table and processing purpose.",
    keyNotes: "Extremely sweet; alternate bearing; shows apical dominance.",
    image: "/images/chausa.jpg",
    swatchClass: "from-yellow-200 to-amber-400",
  },
  {
    id: "var-suvernarekha",
    name: "Suvernarekha",
    category: "Indian Commercial",
    states: ["Andhra Pradesh", "Odisha"],
    purpose: "Table Purpose",
    keepingQuality: "Good",
    description:
      "Fruit medium ovate oblong fruit, green in colour with prominent red blush on the shoulders; good keeping quality; bearing is heavy.",
    keyNotes: "Heavy bearing; prominent red blush on shoulders.",
    image: "/images/suvernarekha.jpg",
    swatchClass: "from-emerald-400 to-rose-500",
  },
  {
    id: "var-vanraj",
    name: "Vanraj",
    category: "Indian Commercial",
    states: ["Gujarat"],
    purpose: "Table Purpose",
    keepingQuality: "Good",
    description:
      "Fruit medium, ovate oblong in shape with a blush of jasper red on the shoulders; good keeping quality.",
    swatchClass: "from-amber-400 to-red-500",
  },
];

export const HYBRID_MANGO_VARIETIES: MangoVarietyGuideItem[] = [
  {
    id: "hyb-malika",
    name: "Malika",
    category: "Hybrid",
    states: ["Delhi (NCT)", "Uttar Pradesh", "Karnataka"],
    parentage: "Neelum × Dashehari",
    institute: "Indian Agricultural Research Institute (IARI), New Delhi",
    purpose: "Table Purpose",
    keepingQuality: "Good",
    description:
      "Fruit large, oblong elliptical yellow in colour; fruit and keeping quality is good and is mostly used for table purpose.",
    image: "/images/malika.jpg",
    swatchClass: "from-yellow-400 to-amber-500",
  },
  {
    id: "hyb-amrapali",
    name: "Amrapali",
    category: "Hybrid",
    states: ["Delhi (NCT)", "Uttar Pradesh", "Bihar", "West Bengal"],
    parentage: "Dashehari × Neelum",
    institute: "Indian Agricultural Research Institute (IARI), New Delhi",
    purpose: "High-Density Planting & Table",
    metrics: "Average yield: 16 tonnes/hectare",
    description:
      "Dwarf, regular bearing and late maturing variety; suitable for high density planting; flesh is fibreless; average yield 16 tonnes/hectare.",
    keyNotes: "Late maturing; dwarf habit ideal for high-density orchards.",
    image: "/images/amrapali.jpg",
    swatchClass: "from-orange-400 to-amber-600",
  },
  {
    id: "hyb-ratna",
    name: "Ratna",
    category: "Hybrid",
    states: ["Maharashtra", "Karnataka", "Goa"],
    parentage: "Neelum × Alphonso",
    institute: "Konkan Krishi Vidyapith, Maharashtra",
    purpose: "Table & Export",
    description:
      "Tree moderately vigorous, precocious, fruits are medium sized, attractive in colour and free from spongy tissue.",
    keyNotes: "Free from spongy tissue; precocious bearer.",
    swatchClass: "from-amber-400 to-orange-600",
  },
  {
    id: "hyb-sindhu",
    name: "Sindhu",
    category: "Hybrid",
    states: ["Maharashtra", "Karnataka"],
    parentage: "Ratna × Alphonso (back-cross)",
    institute: "Konkan Krishi Vidyapith, Maharashtra",
    purpose: "Table & Pulp",
    description:
      "Regular bearer, fruits medium sized, fibreless, free from spongy tissue with high pulp to stone ratio and very thin and small stone.",
    keyNotes: "High pulp-to-stone ratio; very thin, small stone.",
    swatchClass: "from-orange-300 to-rose-500",
  },
  {
    id: "hyb-arka-aruna",
    name: "Arka Aruna",
    category: "Hybrid",
    states: ["Karnataka", "Andhra Pradesh", "Tamil Nadu"],
    parentage: "Banganapalli × Alphonso",
    institute: "Indian Institute of Horticulture Research (IIHR), Bangalore",
    purpose: "Table Purpose",
    keepingQuality: "Moderate",
    metrics: "Avg weight: 500g · Stone: 35g · TSS: 20° Brix",
    description:
      "Plants are dwarf regular bearing; fruits oblong; skin is thin, rough and dull yellow in colour with slight red blush; pulp is soft, pale yellow in colour; free from spongy tissue and fibre, stone is small (35g), TSS 20° Brix; average fruit weight is 500g. Keeping quality is moderate and mostly used for table purpose.",
    keyNotes: "Free from spongy tissue and fibre; dwarf regular bearer.",
    swatchClass: "from-yellow-300 to-rose-400",
  },
  {
    id: "hyb-arka-neelkiran",
    name: "Arka Neelkiran",
    category: "Hybrid",
    states: ["Karnataka", "Tamil Nadu", "Maharashtra"],
    parentage: "Alphonso × Neelum",
    institute: "Indian Institute of Horticulture Research (IIHR), Bangalore",
    purpose: "Table & Export",
    keepingQuality: "Good",
    metrics: "Avg weight: 270–280g",
    description:
      "Tree is semi-vigorous in nature; fruit is elliptical, medium size golden yellow in colour, average weight 270–280g; free from fibre and spongy tissue; keeping quality is good.",
    keyNotes: "Free from fibre and spongy tissue.",
    swatchClass: "from-amber-400 to-yellow-500",
  },
];

export const EXOTIC_MANGO_GROUPS: ExoticVarietyGroup[] = [
  {
    id: "exo-pakistan",
    country: "Pakistan",
    purpose: "Table Purpose",
    varieties: ["Fazli", "Suvernarekha", "Gulab Khas", "Langra", "Alphonso"],
    accentClass: "border-emerald-200 bg-emerald-50/50",
  },
  {
    id: "exo-brazil",
    country: "Brazil",
    purpose: "Table & Processing Purpose",
    varieties: ["Embrapa Roxa 141", "Embrapa Alfa 142"],
    accentClass: "border-amber-200 bg-amber-50/50",
  },
  {
    id: "exo-usa",
    country: "USA",
    purpose: "Table & Processing Purpose",
    varieties: ["Haden", "Irwin", "Tommy Atkins", "Keitt"],
    accentClass: "border-sky-200 bg-sky-50/50",
  },
  {
    id: "exo-west-indies",
    country: "West Indies",
    purpose: "Table Purpose",
    varieties: ["Julie Peter"],
    accentClass: "border-purple-200 bg-purple-50/50",
  },
];

export const ALL_INDIAN_AND_HYBRID_VARIETIES: MangoVarietyGuideItem[] = [
  ...INDIAN_COMMERCIAL_VARIETIES,
  ...HYBRID_MANGO_VARIETIES,
];

export const ALL_EXOTIC_VARIETY_NAMES: string[] = EXOTIC_MANGO_GROUPS.flatMap(
  (g) => g.varieties
);
