export const translations = [
  {
    id: "asv",
    code: "ASV",
    name: "American Standard Version",
    language: "English",
    speech: "en",
    file: "/asv.json",
    available: true,
    credit: "American Standard Version (1901) · Public-domain text.",
    details:
      "Existing edition. Text distributed via Scrollmapper; repository attribution retained.",
  },
  {
    id: "kjv",
    code: "KJV",
    name: "King James Version",
    language: "English",
    speech: "en",
    file: "/kjv.json",
    available: true,
    credit:
      "King James Version (1769) · Public domain in the United States; UK Crown rights may apply.",
    details:
      "Complete 66-book text from Scrollmapper. Check territory-specific rights before distribution in the UK.",
  },
  {
    id: "oycb",
    code: "OYCB",
    name: "Open Yoruba Contemporary Bible",
    nativeName: "Bíbélì Mímọ́ ní Èdè Yorùbá Òde-Òní",
    language: "Yorùbá",
    speech: "yo",
    file: "/oycb.json",
    available: true,
    credit:
      "Open Yoruba Contemporary Bible · © 2009, 2017 Biblica, Inc. · CC BY-SA 4.0. The original work by Biblica, Inc. is available for free at www.biblica.com and open.bible. Adapted as plain verse text; headings, footnotes and styling omitted.",
    details:
      "The openly licensed OYCB edition is offered for your YCB request. It is labeled OYCB, not presented as the separately distributed YCB edition. Verse numbers and Yoruba diacritics are retained. Data and adaptations remain CC BY-SA 4.0.",
    license: "/licenses/oycb.txt",
  },
  {
    id: "nkjv",
    code: "NKJV",
    name: "New King James Version",
    language: "English",
  },
  { id: "msg", code: "MSG", name: "The Message", language: "English" },
  {
    id: "gnt",
    code: "GNT",
    name: "Good News Translation",
    language: "English",
  },
  { id: "amp", code: "AMP", name: "Amplified Bible", language: "English" },
  {
    id: "nlt",
    code: "NLT",
    name: "New Living Translation",
    language: "English",
  },
  {
    id: "gw",
    code: "GW",
    name: "GOD’S WORD",
    language: "English",
    details:
      "Your “THE WORD” and “God’s word” requests refer to this single translation.",
  },
  { id: "erv", code: "ERV", name: "Easy-to-Read Version", language: "English" },
];
export function getTranslation(id) {
  return (
    translations.find((t) => t.id === id && t.available) || translations[0]
  );
}
export function verseKey(id, b, c, v) {
  return id === "asv" ? `${b}:${c}:${v}` : `${id}:${b}:${c}:${v}`;
}
export function normalizeSearch(text) {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLocaleLowerCase()
    .replace(/[’‘]/g, "'");
}
export function verseText(text) {
  return (
    text ||
    "This verse is not supplied in this edition. No text has been substituted."
  );
}
