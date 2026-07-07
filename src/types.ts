export interface Angle {
  id: number;
  title: string;
  trigger: string;
  summary: string;
}

export interface ScriptLine {
  timeRange: string;
  visualCue: string;
  spokenDialogue: string;
}

export interface PackageData {
  seoKeywords: string[];
  hookStrategy: string;
  retentionStrategy: string;
  script: ScriptLine[];
  captionShort: string;
  captionStory: string;
  hashtags: string[];
  commentPolarizing: string;
  commentValue: string;
}

export const PRESET_IDEAS = [
  {
    title: "Tips Tabungan Gen Z",
    idea: "Tips menabung cerdas buat anak muda/Gen Z yang gajinya pas-pasan biar bisa beli rumah di umur 25 tahun tanpa bantuan orang tua.",
    niche: "Personal Finance & Productivity",
    tone: "High-Energy & Fast-Paced"
  },
  {
    title: "Kesalahan Masak Nasi Goreng",
    idea: "3 kesalahan fatal yang sering dilakukan pas masak nasi goreng di rumah yang bikin rasanya lembek dan hambar dibanding tukang nasgor keliling.",
    niche: "Food & Cooking",
    tone: "Informative & Analytical"
  },
  {
    title: "A Day as a Software Engineer",
    idea: "Realitas lucu di balik layar kehidupan software engineer WFH, dari ngopi seharian sampai panik nyari bug sederhana pas mendekati deadline.",
    niche: "Comedy & Entertainment",
    tone: "Storytelling & Emotional"
  },
  {
    title: "Membongkar Trik Psikologi Retail",
    idea: "Kenapa kasir supermarket selalu nanya 'Mau tambah tebus murah tebus hemat coklat ini sekalian kak?' - membongkar trik psikologi upselling.",
    niche: "Education & Business",
    tone: "Conversational & Casual"
  }
];

export const NICHES = [
  "Tech & Gadget",
  "Personal Finance & Productivity",
  "Food & Cooking",
  "Beauty & Fashion",
  "Comedy & Entertainment",
  "Education & Business",
  "Fitness & Health",
  "Travel & Lifestyle"
];

export const TONES = [
  "High-Energy & Fast-Paced",
  "Cinematic & Dramatic",
  "Conversational & Casual",
  "Warm & Friendly",
  "Informative & Analytical",
  "Storytelling & Emotional",
  "Sarcastic & Witty"
];
