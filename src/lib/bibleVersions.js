/*
 * Centralized Bible version configuration.
 * source: "bolls" = bolls.life API (chapter reading + offline download)
 * source: "youversion" = YouVersion API via backend proxy (compare only)
 *
 * Bolls.life versions use short_name as id.
 * YouVersion versions use numeric id and are used for single-verse compare.
 */

// ── Bolls.life translations (used for main reading + offline) ──
export const BOLLS_VERSIONS = [
  // Spanish — BTX3 is the primary reading translation.
  { id: "BTX3", name: "Biblia Textual 3ra Edición", lang: "es", source: "bolls" },
  { id: "RV1960", name: "Reina Valera 1960", lang: "es", source: "bolls" },
  { id: "NVI",    name: "Nueva Versión Internacional", lang: "es", source: "bolls" },
  { id: "LBLA",   name: "La Biblia de las Américas", lang: "es", source: "bolls" },
  { id: "PDT",    name: "Palabra de Dios para Todos", lang: "es", source: "bolls" },
  // English (verified on Bolls.life)
  { id: "KJV",    name: "King James Version", lang: "en", source: "bolls" },
  { id: "AMP",    name: "Amplified Bible", lang: "en", source: "bolls" },
  { id: "NIV",    name: "New International Version", lang: "en", source: "bolls" },
  { id: "NIV2011",name: "NIV 2011", lang: "en", source: "bolls" },
  { id: "ESV",    name: "English Standard Version", lang: "en", source: "bolls" },
  { id: "NASB",   name: "New American Standard", lang: "en", source: "bolls" },
  { id: "NLT",    name: "New Living Translation", lang: "en", source: "bolls" },
  { id: "NKJV",   name: "New King James Version", lang: "en", source: "bolls" },
  { id: "MSG",    name: "The Message", lang: "en", source: "bolls" },
  { id: "BSB",    name: "Berean Standard Bible", lang: "en", source: "bolls" },
  { id: "LSB",    name: "Legacy Standard Bible", lang: "en", source: "bolls" },
  { id: "NET",    name: "New English Translation", lang: "en", source: "bolls" },
  { id: "CSB17",  name: "Christian Standard Bible", lang: "en", source: "bolls" },
  { id: "MEV",    name: "Modern English Version", lang: "en", source: "bolls" },
  { id: "NABRE",  name: "New American Bible (Rev.)", lang: "en", source: "bolls" },
  { id: "LXXE",   name: "Septuagint (English)", lang: "en", source: "bolls" },
];

// ── YouVersion translations (for verse compare feature) ──
export const YOUVERSION_VERSIONS = [
  // Spanish — popular YouVersion Bible versions
  { id: "yv_128",  yvId: 128,  name: "Nueva Traducción Viviente (NTV)", lang: "es", source: "youversion" },
  { id: "yv_103",  yvId: 103,  name: "Nueva Biblia de las Américas (NBLA)", lang: "es", source: "youversion" },
  { id: "yv_89",   yvId: 89,   name: "La Biblia de las Américas (LBLA)", lang: "es", source: "youversion" },
  { id: "yv_149",  yvId: 149,  name: "Reina Valera Contemporánea (RVC)", lang: "es", source: "youversion" },
  { id: "yv_176",  yvId: 176,  name: "Biblia Reina Valera 1995 (RVR95)", lang: "es", source: "youversion" },
  { id: "yv_61",   yvId: 61,   name: "Reina Valera 1960 (RVR60 YV)", lang: "es", source: "youversion" },
  { id: "yv_116",  yvId: 116,  name: "Nueva Versión Internacional (NVI YV)", lang: "es", source: "youversion" },
  { id: "yv_202",  yvId: 202,  name: "Dios Habla Hoy (DHH)", lang: "es", source: "youversion" },
  { id: "yv_218",  yvId: 218,  name: "Traducción en Lenguaje Actual (TLA)", lang: "es", source: "youversion" },
  { id: "yv_105",  yvId: 105,  name: "Palabra de Dios para Todos (PDT YV)", lang: "es", source: "youversion" },
  { id: "yv_474",  yvId: 474,  name: "Biblia La Palabra (BLP)", lang: "es", source: "youversion" },
  // English
  { id: "yv_111",  yvId: 111,  name: "New International Version (NIV YV)", lang: "en", source: "youversion" },
  { id: "yv_3034", yvId: 3034, name: "Berean Standard Bible (BSB YV)", lang: "en", source: "youversion" },
];

// ── Combined list for display ──
export const ALL_VERSIONS = [...BOLLS_VERSIONS, ...YOUVERSION_VERSIONS];

// ── Default reading versions (Bolls only — they return verse-by-verse) ──
export const READING_VERSIONS = BOLLS_VERSIONS;

// ── Compare versions (all sources) ──
export const COMPARE_VERSIONS = BOLLS_VERSIONS;

// ── USFM book codes for YouVersion API ──
export const BOOK_USFM = {
  1:"GEN",2:"EXO",3:"LEV",4:"NUM",5:"DEU",6:"JOS",7:"JDG",8:"RUT",
  9:"1SA",10:"2SA",11:"1KI",12:"2KI",13:"1CH",14:"2CH",15:"EZR",16:"NEH",
  17:"EST",18:"JOB",19:"PSA",20:"PRO",21:"ECC",22:"SNG",23:"ISA",24:"JER",
  25:"LAM",26:"EZK",27:"DAN",28:"HOS",29:"JOL",30:"AMO",31:"OBA",32:"JON",
  33:"MIC",34:"NAM",35:"HAB",36:"ZEP",37:"HAG",38:"ZEC",39:"MAL",
  40:"MAT",41:"MRK",42:"LUK",43:"JHN",44:"ACT",45:"ROM",46:"1CO",47:"2CO",
  48:"GAL",49:"EPH",50:"PHP",51:"COL",52:"1TH",53:"2TH",54:"1TI",55:"2TI",
  56:"TIT",57:"PHM",58:"HEB",59:"JAS",60:"1PE",61:"2PE",62:"1JN",63:"2JN",
  64:"3JN",65:"JUD",66:"REV",
};