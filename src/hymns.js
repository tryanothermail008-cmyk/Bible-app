// Historical text variants transcribed from the named sources; no music/recordings bundled.
const source = "https://largeprintmaker.com/large-print-hymns/";
export const hymns = [
  {
    id: "amazing-grace",
    title: "Amazing Grace",
    author: "John Newton",
    year: 1779,
    topic: "Grace",
    reference: "Ephesians 2:8–9",
    b: 48,
    c: 1,
    source,
    lyrics: `Amazing grace! (how sweet the sound!)
That saved a wretch like me!
I once was lost, but now am found,—
Was blind, but now I see.

'Twas grace that taught my heart to fear,
And grace my fears relieved;
How precious did that grace appear
The hour I first believed!

Through many dangers, toils, and snares.
I have already come;
'Tis grace has brought me safe thus far,
And grace will lead me home.

The Lord has promised good to me,—
His word my hope secures;
He will my shield and portion be
As long as life endures.

Yes, when this flesh and heart shall fail,
And mortal life shall cease,
I shall possess, within the veil,
A life of joy and peace.

The earth shall soon dissolve like snow,
The sun forbear to shine;
But God, who call'd me here below,
Will be for ever mine.`,
  },
  {
    id: "abide-with-me",
    title: "Abide with Me",
    author: "Henry F. Lyte",
    year: 1847,
    topic: "Comfort",
    reference: "Luke 24:29",
    b: 41,
    c: 23,
    source,
    lyrics: `Abide with me, fast falls the eventide;
The darkness deepens; Lord with me abide!
When other helpers fail, and comforts flee,
Help of the helpless, O abide with me!

Swift to its close ebbs out life's little day;
Earth's joys grow dim, its glories pass away;
Change and decay in all around I see;
O Thou who changest not, abide with me.

I need Thy presence every passing hour;
What but Thy grace can foil the tempter's power?
Who like Thyself my guide and stay can be?
Through cloud and sunshine, O abide with me!

I fear no foe, with Thee at hand to bless,
Ills have no weight, and tears no bitterness;
Where is death's sting? where, grave, thy victory?
I triumph still, if Thou abide with me!

Hold Thou Thy cross before my closing eyes;
Shine through the gloom, and point me to the skies,
Heaven's morning breaks, and earth's vain shadows flee;
In life and death, O Lord, abide with me!`,
  },
  {
    id: "rock-of-ages",
    title: "Rock of Ages",
    author: "Augustus M. Toplady",
    year: 1776,
    topic: "Grace",
    reference: "Psalm 18:2",
    b: 18,
    c: 17,
    source,
    lyrics: `Rock of Ages, cleft for me,
Let me hide myself in thee;
Let the water and the blood,
From thy riven side which flowed,
Be of sin the double cure,
Cleanse me from its guilt and power.

Could my zeal no respite know,
Could my tears forever flow,
All for sin could not atone,
Thou must save, and thou alone;
Nothing in my hand I bring,
Simply to thy cross I cling.

While I draw this fleeting breath,
When my eyelids close in death,
When I soar to worlds unknown
See thee on thy judgment throne,—
Rock of Ages, cleft for me,
Let me hide myself in thee.`,
  },
  {
    id: "what-a-friend",
    title: "What a Friend We Have in Jesus",
    author: "Joseph M. Scriven",
    year: 1865,
    topic: "Prayer",
    reference: "Philippians 4:6–7",
    b: 49,
    c: 3,
    source,
    lyrics: `What a friend we have in Jesus,
All our sins and griefs to bear;
What a privilege to carry
Everything to God in prayer.
Oh, what peace we often forfeit,
Oh, what needless pain we bear
All because we do not carry
Everything to God in prayer.

Have we trials and temptations?
Is there trouble anywhere?
We should never be discouraged,
Take it to the Lord in prayer.
Can we find a Friend so faithful,
Who will all our sorrows share?
Jesus knows our every weakness,
Take it to the Lord in prayer.

Are we weak and heavy laden,
Cumbered with a load of care?
Precious Saviour, still our refuge,
Take it to the Lord in prayer.
Do thy friends despise, forsake thee?
Take it to the Lord in prayer:
In his arms he'll take and shield thee,
Thou wilt find a solace there.`,
  },
  {
    id: "it-is-well",
    title: "It Is Well with My Soul",
    author: "Horatio G. Spafford",
    year: 1876,
    topic: "Comfort",
    reference: "John 14:27",
    b: 42,
    c: 13,
    source,
    lyrics: `When peace like a river attendeth my way,
When sorrows like sea-billows roll;
Whatever my lot, Thou hast taught me to say:
'It is well, it is well with my soul!'

It is well with my soul!
It is well, it is well with my soul!

Though Satan should buffet, though trials should come,
Let this blest assurance control,
That Christ hath regarded my helpless estate,
And hath shed His own blood for my soul!

My sin—oh, the bliss of this glorious thought!—
My sin, not in part, but the whole,
Is nail'd to His cross, and I bear it no more:
Praise the Lord, praise the Lord, O my soul!`,
  },
  {
    id: "be-thou-my-vision",
    title: "Be Thou My Vision",
    author: "Mary E. Byrne; Eleanor H. Hull",
    year: 1912,
    topic: "Guidance",
    reference: "Colossians 3:1–17",
    b: 50,
    c: 2,
    source: "https://hymnary.org/hymn/LUYH2013/859",
    lyrics: `Be thou my vision, O Lord of my heart;
naught be all else to me, save that thou art–
thou my best thought, by day or by night;
waking or sleeping, thy presence my light.

Be thou my wisdom, and thou my true word;
I ever with thee and thou with me, Lord.
Thou my great Father; thine own may I be,
thou in me dwelling and I one with thee.

Riches I heed not, nor vain, empty praise;
thou mine inheritance, now and always:
thou and thou only first in my heart,
high King of heaven, my treasure thou art.

High King of heaven, my victory won,
may I reach heaven’s joys, O bright heaven’s sun!
Heart of my own heart, whatever befall,
still be my vision, O Ruler of all.`,
  },
];
export const fold = (text) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[’‘]/g, "'");
export function searchHymns(query, topic = "all") {
  const terms = fold(query).trim().split(/\s+/).filter(Boolean);
  return hymns.filter(
    (h) =>
      (topic === "all" || h.topic === topic) &&
      terms.every((t) =>
        fold([h.title, h.author, h.topic, h.lyrics].join(" ")).includes(t),
      ),
  );
}
export const tokens = (text) =>
  fold(text).match(/[\p{L}\p{N}]+(?:'[\p{L}\p{N}]+)*/gu) || [];
export function concordance(bible, word, book = "all") {
  const query = tokens(word);
  if (query.length !== 1)
    return { rows: [], occurrences: 0, invalid: !!word.trim() };
  const rows = [];
  let occurrences = 0;
  bible.forEach((entry, b) => {
    if (book !== "all" && b !== Number(book)) return;
    entry.chapters.forEach((chapter, c) =>
      chapter.forEach((text, v) => {
        if (!text) return;
        const count = tokens(text).filter((t) => t === query[0]).length;
        if (count) {
          rows.push({
            b,
            c,
            v,
            text,
            count,
            label: `${entry.name} ${c + 1}:${v + 1}`,
          });
          occurrences += count;
        }
      }),
    );
  });
  return { rows, occurrences, invalid: false };
}
