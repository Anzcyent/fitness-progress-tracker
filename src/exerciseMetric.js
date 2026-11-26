// Hareketin tekrarla mı yoksa süreyle mi ölçüleceğini adından belirler.
// Kullanıcıya mod seçtirilmez; kurallar tek bir yerde toplanır.

export const normalizeName = (name) =>
  (name || "")
    .toLowerCase()
    .replace(/i\u0307/g, "i")
    .replace(/[ıİ]/g, "i")
    .replace(/[şŞ]/g, "s")
    .replace(/[ğĞ]/g, "g")
    .replace(/[üÜ]/g, "u")
    .replace(/[öÖ]/g, "o")
    .replace(/[çÇ]/g, "c");

export const hasAny = (text, terms) =>
  terms.some((term) => text.includes(term));

// Süreyle ölçülmesi istenen hareketlerin açık listesi. Genel kurallar
// "mountain climber", "jumping jack" gibi adları tekrar sayardı; bu liste
// onları kronometre + DYN moduna geçirir. Tekil/çoğul ve tire/boşluk
// farkları normalize edilerek karşılaştırılır.
const TIME_BASED_EXERCISES = [
  "Plank", "Side Plank", "Reverse Plank",
  "Mountain Climbers", "High Knees", "Jumping Jacks", "Burpees",
  "Wall Sit",
  "Dead Bug Hold", "Hollow Body Hold", "Superman Hold",
  "Glute Bridge Hold", "Bird Dog Hold", "Leg Raises Hold",
  "Bear Crawl Hold", "Squat Hold", "Lying Leg Hold",
  "Flutter Kicks", "Bicycle Crunches", "Russian Twists",
  "Shoulder Taps", "Fast Feet", "Skater Hops", "Jump Squats",
  "Standing Knee Raises",
];

const canonicalKey = (name) =>
  normalizeName(name)
    .replace(/[^a-z0-9]/g, "")
    .replace(/(lar|ler)$/, "")
    .replace(/s$/, "");

const TIME_BASED_KEYS = new Set(TIME_BASED_EXERCISES.map(canonicalKey));

// İzometrik tutuşu doğrudan anlatan kökler / bileşik adlar.
const HOLD_TERMS = [
  "plank", "planche", "wall sit", "wallsit", "wall squat",
  "hollow", "l-sit", "lsit", "v-sit", "vsit", "boat pose",
];

// "Statik tutuş" niyetini açıkça belirten sözcükler.
// Bunlar varsa dinamik bir eylem kelimesi olsa bile süre modu kazanır
// (örn. "push-up hold" bir tekrar değil, tutuş hareketidir).
const STATIC_TERMS = [
  "izometrik", "isometric", "statik", "static", "sabit",
  "hold", "tut", "tutus", "sabit tut",
];

// Hareketin tekrarla yapıldığını gösteren dinamik eylem kelimeleri.
// "plank jack" veya "hollow rock" gibi adları süre modundan çıkarır.
const DYNAMIC_TERMS = [
  "jack", "jump", "hop", "pulse", "tap", "walk", "march",
  "climb", "crunch", "twist", "curl", "press", "raise",
  "sit-up", "situp", "push-up", "pushup", "squat", "burpee",
  "lift", "swing", "row", "kick", "scissor", "cycle", "rock",
  "shake", "snatch", "thruster", "clean", "jerk", "pull",
  "dip", "planche push",
];

// Adda yazılmış "30 sn", "1:00", "60 saniye", "2 dk" gibi bir süre ipucu.
const DURATION_RE =
  /\d+\s*(sn|saniye|sec|secs|second|seconds|dk|dakika|min|minute|minutes|s)\b|\b(sn|saniye|sec|dk|dakika|min)\s*\d+|\b\d{1,2}:\d{2}\b/;

export const isTimeBasedExercise = (name) => {
  const n = normalizeName(name).trim();
  if (!n) return false;

  if (TIME_BASED_KEYS.has(canonicalKey(n))) return true;

  const hold = hasAny(n, HOLD_TERMS);
  const staticIntent = hasAny(n, STATIC_TERMS);
  if (!hold && !staticIntent) return false;

  // Açık tutuş ifadesi her zaman kazanır: "plank jack hold" → süre.
  if (staticIntent) return true;

  // Dinamik bir eylem varsa varsayılan tekrardır; ancak adında süre
  // yazılmışsa kullanıcı açıkça süre istemiş sayılır.
  const dynamic = hasAny(n, DYNAMIC_TERMS);
  if (dynamic && !DURATION_RE.test(n)) return false;

  return true;
};

export const getExerciseMetric = (name) =>
  isTimeBasedExercise(name) ? "time" : "reps";
