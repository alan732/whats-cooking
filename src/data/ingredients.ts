import type { Allergen, IngredientInfo, Lang } from "@/types";

type Kind = "meat" | "fish" | "egg" | "dairy" | "honey";

/** Compact builder. Flags (vegan/vegetarian/allergens) derive from `kind` so they can't contradict. */
function I(
  id: string, name: string, hi: string, gu: string, category: IngredientInfo["category"],
  unit: IngredientInfo["unit"], price: number, defaultQty: number, opts: { kind?: Kind; al?: Allergen[] } = {}
): IngredientInfo {
  const k = opts.kind;
  const allergens: Allergen[] = [...(opts.al ?? [])];
  if (k === "dairy") allergens.push("milk");
  if (k === "egg") allergens.push("egg");
  if (k === "fish") allergens.push("fish");
  return {
    id, name, hi, gu, category, unit, pricePerUnit: price, defaultQty, allergens,
    vegan: !k,
    vegetarian: !(k === "meat" || k === "fish" || k === "egg"),
    containsEgg: k === "egg" ? true : undefined,
  };
}

// Prices are rough Indian retail estimates (INR per unit), NOT live prices. Hindi/Gujarati names need native review.
export const INGREDIENTS: IngredientInfo[] = [
  // staples
  I("salt", "Salt", "नमक", "મીઠું", "staple", "tsp", 0.05, 100),
  I("oil", "Cooking oil", "तेल", "તેલ", "staple", "tbsp", 1.5, 40),
  I("sugar", "Sugar", "चीनी", "ખાંડ", "staple", "tsp", 0.2, 100),
  I("turmeric", "Turmeric powder", "हल्दी", "હળદર", "spice", "tsp", 0.3, 50),
  I("chilliPowder", "Red chilli powder", "लाल मिर्च पाउडर", "લાલ મરચું", "spice", "tsp", 0.4, 50),
  I("cumin", "Cumin seeds", "जीरा", "જીરું", "spice", "tsp", 0.6, 50),
  I("garamMasala", "Garam masala", "गरम मसाला", "ગરમ મસાલો", "spice", "tsp", 0.8, 50),
  I("chaatMasala", "Chaat masala", "चाट मसाला", "ચાટ મસાલો", "spice", "tsp", 0.7, 50),
  I("mustardSeeds", "Mustard seeds", "राई", "રાઈ", "spice", "tsp", 0.4, 50, { al: ["mustard"] }),
  I("teaLeaves", "Tea leaves", "चाय पत्ती", "ચા પત્તી", "spice", "tsp", 0.5, 50),
  // grains
  I("rice", "Rice (raw)", "चावल", "ચોખા", "grain", "g", 0.08, 500),
  I("cookedRice", "Cooked rice (leftover)", "पका चावल", "રાંધેલા ભાત", "grain", "g", 0.05, 300),
  I("bread", "Bread", "ब्रेड", "બ્રેડ", "grain", "slice", 3, 8, { al: ["gluten"] }),
  I("roti", "Roti (leftover)", "रोटी", "રોટલી", "grain", "pcs", 4, 4, { al: ["gluten"] }),
  I("poha", "Poha (flattened rice)", "पोहा", "પૌંઆ", "grain", "g", 0.1, 250),
  I("puffedRice", "Puffed rice (murmura)", "मुरमुरे", "મમરા", "grain", "g", 0.1, 150),
  I("oats", "Rolled oats", "ओट्स", "ઓટ્સ", "grain", "g", 0.2, 250, { al: ["gluten"] }),
  I("sooji", "Semolina (sooji)", "सूजी", "રવો", "grain", "g", 0.07, 250, { al: ["gluten"] }),
  I("pasta", "Pasta", "पास्ता", "પાસ્તા", "grain", "g", 0.15, 250, { al: ["gluten"] }),
  I("instantNoodles", "Instant noodles (pack)", "इंस्टेंट नूडल्स", "ઇન્સ્ટન્ટ નૂડલ્સ", "snack", "pcs", 14, 2, { al: ["gluten"] }),
  I("besan", "Gram flour (besan)", "बेसन", "ચણાનો લોટ", "grain", "g", 0.1, 250),
  // vegetables & fruit
  I("onion", "Onion", "प्याज़", "ડુંગળી", "veg", "pcs", 4, 3),
  I("tomato", "Tomato", "टमाटर", "ટામેટા", "veg", "pcs", 4, 4),
  I("potato", "Potato", "आलू", "બટાકા", "veg", "pcs", 5, 4),
  I("cucumber", "Cucumber", "खीरा", "કાકડી", "veg", "pcs", 8, 2),
  I("carrot", "Carrot", "गाजर", "ગાજર", "veg", "pcs", 6, 3),
  I("capsicum", "Capsicum", "शिमला मिर्च", "કેપ્સિકમ", "veg", "pcs", 10, 2),
  I("greenChilli", "Green chilli", "हरी मिर्च", "લીલું મરચું", "veg", "pcs", 0.5, 6),
  I("coriander", "Fresh coriander", "हरा धनिया", "કોથમીર", "veg", "tbsp", 1, 6),
  I("peas", "Green peas", "मटर", "વટાણા", "veg", "g", 0.12, 200),
  I("ginger", "Ginger", "अदरक", "આદુ", "veg", "g", 0.15, 30),
  I("garlic", "Garlic cloves", "लहसुन", "લસણ", "veg", "pcs", 0.8, 10),
  I("lemon", "Lemon", "नींबू", "લીંબુ", "fruit", "pcs", 3, 2),
  I("banana", "Banana", "केला", "કેળું", "fruit", "pcs", 6, 3),
  // dairy, eggs, protein
  I("milk", "Milk", "दूध", "દૂધ", "dairy", "ml", 0.07, 500, { kind: "dairy" }),
  I("curd", "Curd (dahi)", "दही", "દહીં", "dairy", "g", 0.1, 200, { kind: "dairy" }),
  I("paneer", "Paneer", "पनीर", "પનીર", "dairy", "g", 0.4, 200, { kind: "dairy" }),
  I("butter", "Butter", "मक्खन", "માખણ", "dairy", "tsp", 1.2, 40, { kind: "dairy" }),
  I("ghee", "Ghee", "घी", "ઘી", "dairy", "tsp", 1.5, 40, { kind: "dairy" }),
  I("cheese", "Cheese slice", "चीज़ स्लाइस", "ચીઝ સ્લાઇસ", "dairy", "slice", 8, 4, { kind: "dairy" }),
  I("egg", "Egg", "अंडा", "ઈંડું", "protein", "pcs", 7, 6, { kind: "egg" }),
  I("chicken", "Chicken", "चिकन", "ચિકન", "protein", "g", 0.3, 250, { kind: "meat" }),
  I("tuna", "Canned tuna", "टूना", "ટુના", "protein", "pcs", 140, 1, { kind: "fish" }),
  I("honey", "Honey", "शहद", "મધ", "other", "tsp", 2, 20, { kind: "honey" }),
  // legumes, nuts, sauces
  I("toorDal", "Toor dal", "अरहर दाल", "તુવેર દાળ", "protein", "g", 0.15, 250),
  I("moongDal", "Moong dal", "मूंग दाल", "મગની દાળ", "protein", "g", 0.14, 250),
  I("chana", "Boiled chickpeas", "उबले छोले", "બાફેલા ચણા", "protein", "g", 0.1, 250),
  I("peanuts", "Peanuts", "मूंगफली", "સીંગદાણા", "protein", "g", 0.13, 100, { al: ["peanut"] }),
  I("peanutButter", "Peanut butter", "पीनट बटर", "પીનટ બટર", "other", "tbsp", 4, 20, { al: ["peanut"] }),
  I("almonds", "Almonds", "बादाम", "બદામ", "protein", "g", 0.9, 50, { al: ["treeNut"] }),
  I("soySauce", "Soy sauce", "सोया सॉस", "સોયા સોસ", "other", "tbsp", 2, 20, { al: ["soy", "gluten"] }),
  I("ketchup", "Tomato ketchup", "टोमेटो केचप", "ટોમેટો કેચઅપ", "other", "tbsp", 1.5, 20),
];

export const INGREDIENT_MAP: Record<string, IngredientInfo> = Object.fromEntries(INGREDIENTS.map((i) => [i.id, i]));

export const POPULAR_INGREDIENT_IDS = ["onion", "tomato", "potato", "rice", "egg", "bread", "milk", "curd", "oats", "instantNoodles"];

export function ingredientName(ing: IngredientInfo, lang: Lang): string {
  return (lang === "hi" ? ing.hi : lang === "gu" ? ing.gu : undefined) ?? ing.name;
}

export const UNIT_STEP: Record<IngredientInfo["unit"], number> = { g: 50, ml: 100, pcs: 1, tbsp: 1, tsp: 1, cup: 1, slice: 1 };
export const UNIT_LABEL: Record<IngredientInfo["unit"], string> = { g: "g", ml: "ml", pcs: "pc", tbsp: "tbsp", tsp: "tsp", cup: "cup", slice: "slice" };
