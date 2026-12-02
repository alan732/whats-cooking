import type { Difficulty, Equipment, MealType, Recipe, RecipeStep } from "@/types";
import { INGREDIENT_MAP } from "./ingredients";

// Equipment requirement sets: OR of ANDs. A recipe is makeable if ANY inner set is fully owned.
const NOCOOK: Equipment[][] = [[]];
const KETTLE: Equipment[][] = [["kettle"]];
const MICRO: Equipment[][] = [["microwave"]];
const RICE: Equipment[][] = [["riceCooker"]];
const STOVE: Equipment[][] = [["gas"], ["induction"]];
const OVENISH: Equipment[][] = [["oven"], ["airFryer"]];

type Ing = [id: string, qty: number, flag?: "o" | "s"]; // o = optional, s = pantry staple (assumed on hand)
type Step = string | [text: string, timerSec?: number, warning?: string];
interface Def {
  id: string; name: string; desc: string; cuisine: Recipe["cuisine"]; meals: MealType[]; diff: Difficulty;
  prep: number; cook: number; serv: number; eq: Equipment[][]; ing: Ing[]; steps: Step[];
  subs?: [string, string[]][]; tags: Recipe["tags"]; leftover?: string[]; storage?: string; safety?: string;
}

function R(d: Def): Recipe {
  return {
    id: d.id, name: d.name, description: d.desc, image: `/recipes/${d.id}.jpg`, cuisine: d.cuisine,
    mealTypes: d.meals, difficulty: d.diff, prepMin: d.prep, cookMin: d.cook, servings: d.serv, equipment: d.eq,
    ingredients: d.ing.map(([ingredientId, qty, f]) => {
      const info = INGREDIENT_MAP[ingredientId];
      if (!info) throw new Error(`Recipe ${d.id}: unknown ingredient "${ingredientId}"`);
      return { ingredientId, qty, unit: info.unit, optional: f === "o" || undefined, pantryStaple: f === "s" || undefined };
    }),
    steps: d.steps.map((s): RecipeStep => (typeof s === "string" ? { text: s } : { text: s[0], timerSeconds: s[1], warning: s[2] })),
    substitutions: (d.subs ?? []).map(([ingredientId, alts]) => ({ ingredientId, alternatives: alts.map((label) => ({ label })) })),
    tags: d.tags, leftoverOf: d.leftover, storageNote: d.storage, safetyNote: d.safety,
  };
}

const HOT = "Boiling water and steam can scald. Pour away from you and use a dry cloth to hold hot bowls.";
const MW = "Use only microwave-safe containers (no metal). Steam is very hot: open lids away from your face.";

export const RECIPES: Recipe[] = [
  // ---------- NO-COOK ----------
  R({ id: "masala-cucumber-sandwich", name: "Masala Cucumber Sandwich", desc: "Crunchy, tangy and ready in minutes. No heat needed.",
    cuisine: "streetFood", meals: ["breakfast", "snack"], diff: "easy", prep: 8, cook: 0, serv: 1, eq: NOCOOK,
    ing: [["bread", 4], ["cucumber", 1], ["tomato", 1], ["onion", 1, "o"], ["butter", 2, "o"], ["chaatMasala", 1, "s"], ["salt", 1, "s"]],
    steps: ["Wash the cucumber and tomato. Slice thinly.", "Lightly butter the bread if you like.", "Layer cucumber, tomato and onion on two slices.",
      "Sprinkle chaat masala and salt, then top with the other slices and press gently.", "Cut diagonally and eat fresh."],
    subs: [["butter", ["Peanut butter", "A thin layer of curd (hung)"]], ["cucumber", ["Boiled potato slices", "Carrot, grated"]]],
    tags: ["hostel", "noCook", "quick", "budget"], storage: "Best eaten immediately; soggy after an hour." }),
  R({ id: "peanut-butter-banana-toast", name: "Peanut Butter Banana Toast", desc: "Filling, sweet and protein-rich breakfast or snack.",
    cuisine: "continental", meals: ["breakfast", "snack"], diff: "easy", prep: 4, cook: 0, serv: 1, eq: NOCOOK,
    ing: [["bread", 2], ["peanutButter", 2], ["banana", 1], ["honey", 1, "o"]],
    steps: ["Spread peanut butter on both slices.", "Slice the banana and layer on top.", "Drizzle honey if using. Eat right away."],
    subs: [["peanutButter", ["Almond butter", "Butter plus a pinch of sugar"]]], tags: ["hostel", "noCook", "quick", "highProtein"],
    safety: "Contains peanuts and gluten. Never share with someone who has a peanut allergy." }),
  R({ id: "curd-rice", name: "Quick Curd Rice", desc: "Cool, comforting and the best way to rescue leftover rice.",
    cuisine: "southIndian", meals: ["lunch", "dinner"], diff: "easy", prep: 7, cook: 0, serv: 1, eq: NOCOOK,
    ing: [["cookedRice", 200], ["curd", 150], ["cucumber", 1, "o"], ["greenChilli", 1, "o"], ["coriander", 1, "o"], ["salt", 1, "s"]],
    steps: ["Mash the rice lightly with the back of a spoon.", "Mix in curd and salt until creamy. Add a splash of water if too thick.",
      "Stir in chopped cucumber, chilli and coriander.", "Rest 5 minutes for the flavours to meet, then eat."],
    subs: [["curd", ["Plant-based curd (for vegan)", "Buttermilk"]]], tags: ["hostel", "noCook", "leftover", "budget"], leftover: ["cookedRice"],
    safety: "Only use rice that was cooled and refrigerated within 1-2 hours of cooking. If rice sat out for hours, don't eat it.",
    storage: "Eat fresh. Don't store for later." }),
  R({ id: "chana-chaat", name: "Chana Chaat", desc: "Protein-packed street-style salad with lemon and spice.",
    cuisine: "streetFood", meals: ["snack", "lunch"], diff: "easy", prep: 10, cook: 0, serv: 2, eq: NOCOOK,
    ing: [["chana", 250], ["onion", 1], ["tomato", 1], ["cucumber", 1, "o"], ["lemon", 1], ["chaatMasala", 2, "s"], ["greenChilli", 1, "o"], ["coriander", 2, "o"], ["salt", 1, "s"]],
    steps: ["Drain the boiled chickpeas well.", "Chop onion, tomato, cucumber and chilli finely.", "Mix everything in a bowl.",
      "Squeeze lemon, add chaat masala and salt. Toss and taste."],
    subs: [["chana", ["Boiled kala chana", "Boiled moong sprouts", "Boiled rajma"]]], tags: ["hostel", "noCook", "highProtein", "budget"],
    safety: "Use chickpeas boiled until soft, or canned ones. Raw or undercooked chickpeas are unsafe." }),
  R({ id: "jhalmuri-bhel", name: "Jhalmuri (Puffed Rice Bhel)", desc: "Crunchy, tangy Kolkata street snack, vegan and under ₹20.",
    cuisine: "streetFood", meals: ["snack"], diff: "easy", prep: 8, cook: 0, serv: 1, eq: NOCOOK,
    ing: [["puffedRice", 60], ["onion", 1], ["tomato", 1], ["cucumber", 1, "o"], ["peanuts", 20, "o"], ["lemon", 1], ["chaatMasala", 1, "s"], ["greenChilli", 1, "o"], ["salt", 1, "s"]],
    steps: ["Chop onion, tomato, cucumber and chilli.", "Add puffed rice to a bowl with the chopped veg and peanuts.",
      "Add lemon juice, chaat masala and salt.", "Toss quickly and eat immediately so it stays crunchy."],
    subs: [["peanuts", ["Roasted chana", "Sev (gluten-free besan sev)"]]], tags: ["hostel", "noCook", "quick", "budget"] }),
  R({ id: "banana-curd-bowl", name: "Banana Curd Bowl", desc: "A cooling, quick breakfast with natural sweetness.",
    cuisine: "other", meals: ["breakfast", "snack"], diff: "easy", prep: 5, cook: 0, serv: 1, eq: NOCOOK,
    ing: [["curd", 200], ["banana", 1], ["almonds", 10, "o"], ["honey", 1, "o"], ["sugar", 1, "o"]],
    steps: ["Spoon curd into a bowl.", "Slice the banana over it.", "Top with chopped almonds and a little honey or sugar."],
    subs: [["curd", ["Plant-based yoghurt (for vegan)"]]], tags: ["hostel", "noCook", "quick", "budget"] }),
  R({ id: "tuna-sandwich", name: "Tuna Salad Sandwich", desc: "A protein-rich no-cook lunch for pescatarians and non-vegetarians.",
    cuisine: "continental", meals: ["lunch", "snack"], diff: "easy", prep: 8, cook: 0, serv: 2, eq: NOCOOK,
    ing: [["tuna", 1], ["bread", 4], ["onion", 1], ["cucumber", 1, "o"], ["lemon", 1], ["salt", 1, "s"]],
    steps: ["Drain the tuna well.", "Finely chop onion and cucumber. Mix with tuna, lemon juice and salt.", "Spread on bread and close the sandwiches."],
    tags: ["hostel", "noCook", "highProtein"], safety: "Use a freshly opened can. Don't keep opened tuna for more than a few hours without a fridge.",
    storage: "Eat the same day." }),

  // ---------- KETTLE ----------
  R({ id: "kettle-poha", name: "Instant Kettle Poha", desc: "Soft, lemony poha made with just hot water, no stove at all.",
    cuisine: "other", meals: ["breakfast"], diff: "easy", prep: 5, cook: 8, serv: 1, eq: KETTLE,
    ing: [["poha", 80], ["onion", 1], ["tomato", 1, "o"], ["peanuts", 15, "o"], ["greenChilli", 1, "o"], ["lemon", 1], ["turmeric", 1, "s"], ["salt", 1, "s"], ["sugar", 1, "s"]],
    steps: [["Boil water in the kettle.", undefined, HOT], "Rinse the poha in a sieve until soft, then drain. Move to a heat-proof bowl.",
      ["Pour a little hot water over the poha, cover, and rest.", 300, HOT], "Fluff with a fork. Stir in chopped onion, tomato, chilli, peanuts, turmeric, salt and a pinch of sugar.", "Finish with lemon juice."],
    subs: [["peanuts", ["Roasted chana", "Sunflower seeds"]]], tags: ["hostel", "quick", "budget"],
    safety: "Only boil plain water in the kettle. Never cook food inside it." }),
  R({ id: "kettle-masala-oats", name: "Kettle Masala Oats", desc: "Savoury oats in 6 minutes. No stove, one bowl.",
    cuisine: "other", meals: ["breakfast", "snack"], diff: "easy", prep: 4, cook: 6, serv: 1, eq: KETTLE,
    ing: [["oats", 50], ["onion", 1, "o"], ["tomato", 1, "o"], ["greenChilli", 1, "o"], ["turmeric", 1, "s"], ["chilliPowder", 1, "s"], ["salt", 1, "s"]],
    steps: [["Boil water in the kettle.", undefined, HOT], "Put oats, chopped veg and spices in a bowl.",
      ["Pour in hot water until just covered. Cover and wait.", 300, HOT], "Stir well. Add a little more hot water if too thick."],
    subs: [["oats", ["Poha", "Broken wheat (dalia) - needs longer cooking"]]], tags: ["hostel", "quick", "budget", "highProtein"],
    safety: "Only boil plain water in the kettle. Never cook food inside it." }),
  R({ id: "loaded-kettle-noodles", name: "Loaded Kettle Noodles", desc: "Instant noodles upgraded with fresh veg, made with no stove.",
    cuisine: "chinese", meals: ["snack", "dinner"], diff: "easy", prep: 4, cook: 6, serv: 1, eq: KETTLE,
    ing: [["instantNoodles", 1], ["tomato", 1], ["onion", 1, "o"], ["greenChilli", 1, "o"], ["coriander", 1, "o"], ["ketchup", 1, "o"]],
    steps: [["Boil water in the kettle.", undefined, HOT], "Break noodles into a large heat-proof bowl. Add chopped veg and the tastemaker.",
      ["Pour hot water just over the noodles. Cover with a plate.", 300, HOT], "Stir, drain extra water if needed, and finish with coriander."],
    tags: ["hostel", "quick", "budget"], safety: "Only boil plain water in the kettle. Never cook food inside it." }),

  // ---------- MICROWAVE ----------
  R({ id: "microwave-mug-omelette", name: "Microwave Mug Omelette", desc: "Fluffy masala omelette cooked in a mug in 2 minutes.",
    cuisine: "other", meals: ["breakfast", "snack"], diff: "easy", prep: 5, cook: 2, serv: 1, eq: MICRO,
    ing: [["egg", 2], ["onion", 1, "o"], ["tomato", 1, "o"], ["greenChilli", 1, "o"], ["coriander", 1, "o"], ["salt", 1, "s"], ["oil", 1, "s"]],
    steps: ["Grease a microwave-safe mug with a drop of oil.", "Whisk eggs, salt and chopped veg in the mug.",
      ["Microwave for 45 seconds. Stir.", 45, MW], ["Microwave another 30-45 seconds until fully set with no liquid egg.", 40, MW], "Check it is cooked all the way through. Eat hot."],
    tags: ["hostel", "quick", "highProtein"], safety: "Never microwave eggs in the shell. Eggs must be fully set, with no runny parts.", storage: "Eat immediately." }),
  R({ id: "microwave-upma", name: "Microwave Veg Upma", desc: "Soft sooji upma with no stirring pan.",
    cuisine: "southIndian", meals: ["breakfast"], diff: "medium", prep: 8, cook: 8, serv: 2, eq: MICRO,
    ing: [["sooji", 100], ["onion", 1], ["tomato", 1, "o"], ["peas", 40, "o"], ["greenChilli", 1, "o"], ["oil", 2, "s"], ["salt", 1, "s"]],
    steps: ["In a large microwave-safe bowl, mix oil, chopped onion, chilli and peas.", ["Microwave 2 minutes, uncovered.", 120, MW],
      "Add sooji and mix. Microwave 2 more minutes, stirring once.", ["Carefully add 250 ml hot water and salt. Stir well.", undefined, "Hot water will bubble. Add slowly."],
      ["Cover loosely and microwave 3 minutes. Let it stand 2 minutes, then fluff.", 180, MW]],
    tags: ["hostel", "budget"] }),

  // ---------- RICE COOKER ----------
  R({ id: "rice-cooker-veg-pulao", name: "Rice Cooker Veg Pulao", desc: "One-pot fragrant pulao. Press start and wait.",
    cuisine: "northIndian", meals: ["lunch", "dinner"], diff: "easy", prep: 10, cook: 25, serv: 2, eq: RICE,
    ing: [["rice", 150], ["peas", 50], ["carrot", 1], ["onion", 1], ["cumin", 1, "s"], ["garamMasala", 1, "s"], ["oil", 1, "s"], ["salt", 1, "s"]],
    steps: ["Rinse rice until the water runs clear.", "Add oil, cumin and sliced onion to the cooker pot (use Cook mode if it has one) and stir for 2 minutes.",
      "Add rice, peas, chopped carrot, garam masala, salt and 300 ml water.", ["Close the lid and switch on. Wait until it switches to Warm.", 1500], "Rest 5 minutes, fluff with a fork."],
    subs: [["peas", ["Sweet corn", "Chopped beans"]]], tags: ["hostel", "budget"], storage: "Refrigerate within 1-2 hours; reheat until steaming hot, once only." }),
  R({ id: "rice-cooker-khichdi", name: "Rice Cooker Khichdi", desc: "Comforting dal-rice one-pot. Gentle on the stomach.",
    cuisine: "gujarati", meals: ["lunch", "dinner"], diff: "easy", prep: 8, cook: 30, serv: 2, eq: RICE,
    ing: [["rice", 100], ["moongDal", 60], ["turmeric", 1, "s"], ["cumin", 1, "s"], ["salt", 1, "s"], ["ghee", 1, "o"]],
    steps: ["Rinse rice and moong dal together 2-3 times.", "Add to the cooker with 500 ml water, turmeric, cumin and salt.",
      ["Close the lid and switch on. Cook until it switches to Warm.", 1800], "Stir well. Add a little hot water if you want it softer. Top with ghee if you like."],
    subs: [["moongDal", ["Masoor dal (split red lentils)"]]], tags: ["hostel", "budget", "highProtein"], storage: "Refrigerate within 1-2 hours; use within a day." }),

  // ---------- STOVE ----------
  R({ id: "kanda-poha", name: "Kanda Poha", desc: "Maharashtrian classic, fluffy and lemony in 15 minutes.",
    cuisine: "other", meals: ["breakfast"], diff: "easy", prep: 5, cook: 10, serv: 2, eq: STOVE,
    ing: [["poha", 150], ["onion", 2], ["potato", 1, "o"], ["peanuts", 20, "o"], ["mustardSeeds", 1], ["greenChilli", 2, "o"], ["turmeric", 1, "s"], ["lemon", 1], ["oil", 2, "s"], ["salt", 1, "s"], ["coriander", 2, "o"]],
    steps: ["Rinse poha in a sieve until soft. Drain and let it rest.", "Heat oil. Add mustard seeds, peanuts and chilli.", ["Add chopped onion (and potato) and cook until soft.", 240],
      "Add turmeric, salt and the poha. Mix gently.", ["Cover and steam on low heat.", 120], "Finish with lemon juice and coriander."],
    subs: [["peanuts", ["Roasted chana"]], ["potato", ["Peas", "Carrot"]]], tags: ["quick", "budget"] }),
  R({ id: "egg-bhurji", name: "Egg Bhurji", desc: "Spicy Indian scrambled eggs, perfect with bread or roti.",
    cuisine: "streetFood", meals: ["breakfast", "dinner"], diff: "easy", prep: 5, cook: 8, serv: 2, eq: STOVE,
    ing: [["egg", 4], ["onion", 1], ["tomato", 1], ["greenChilli", 1, "o"], ["coriander", 2, "o"], ["turmeric", 1, "s"], ["chilliPowder", 1, "s"], ["oil", 2, "s"], ["salt", 1, "s"]],
    steps: ["Heat oil. Cook chopped onion and chilli until golden.", ["Add tomato, turmeric, chilli powder and salt. Cook until soft.", 180],
      "Lower heat, crack in the eggs and stir.", ["Scramble until fully set with no liquid egg.", 120, "Eggs must be fully cooked."], "Top with coriander. Serve with bread or roti."],
    tags: ["quick", "highProtein", "budget"], storage: "Best eaten fresh. Refrigerate leftovers within 2 hours and eat within a day." }),
  R({ id: "dal-tadka", name: "Dal Tadka", desc: "Everyday toor dal with a sizzling garlic-cumin tempering.",
    cuisine: "northIndian", meals: ["lunch", "dinner"], diff: "medium", prep: 10, cook: 35, serv: 3, eq: STOVE,
    ing: [["toorDal", 100], ["onion", 1], ["tomato", 2], ["garlic", 4], ["cumin", 1, "s"], ["turmeric", 1, "s"], ["chilliPowder", 1, "s"], ["oil", 2, "s"], ["salt", 1, "s"], ["coriander", 2, "o"]],
    steps: ["Wash dal and boil with 3 cups water and turmeric until very soft.", ["Simmer, stirring now and then, mashing the dal lightly.", 1800, "Hot liquid splashes. Keep the lid ajar and stay nearby."],
      "Heat oil in a small pan. Add cumin and garlic until golden.", "Add onion and tomato; cook until mushy. Add chilli powder and salt.", "Pour the tadka into the dal, mix and simmer 3 minutes. Top with coriander."],
    subs: [["toorDal", ["Masoor dal (cooks faster)", "Moong dal"]]], tags: ["budget", "highProtein"], storage: "Refrigerate within 2 hours; keeps 2 days. Reheat until steaming." }),
  R({ id: "paneer-bhurji", name: "Paneer Bhurji", desc: "Spiced scrambled paneer. Quick, rich and high in protein.",
    cuisine: "northIndian", meals: ["lunch", "dinner"], diff: "easy", prep: 8, cook: 10, serv: 2, eq: STOVE,
    ing: [["paneer", 200], ["onion", 1], ["tomato", 1], ["capsicum", 1, "o"], ["greenChilli", 1, "o"], ["turmeric", 1, "s"], ["garamMasala", 1, "s"], ["oil", 2, "s"], ["salt", 1, "s"], ["coriander", 2, "o"]],
    steps: ["Crumble the paneer.", "Heat oil. Cook onion, chilli and capsicum until soft.", ["Add tomato, turmeric and salt. Cook until pulpy.", 180], "Add paneer and garam masala. Stir 2-3 minutes.", "Finish with coriander."],
    subs: [["paneer", ["Firm tofu (for vegan)", "Crumbled boiled egg"]]], tags: ["highProtein"], storage: "Refrigerate within 2 hours; eat within 2 days." }),
  R({ id: "veg-fried-rice", name: "Veg Fried Rice", desc: "Turn leftover rice into a quick Indo-Chinese dinner.",
    cuisine: "chinese", meals: ["lunch", "dinner"], diff: "easy", prep: 8, cook: 8, serv: 2, eq: STOVE,
    ing: [["cookedRice", 300], ["carrot", 1], ["capsicum", 1], ["onion", 1], ["greenChilli", 1, "o"], ["soySauce", 2], ["oil", 2, "s"], ["salt", 1, "s"]],
    steps: ["Chop all vegetables small.", "Heat oil on high. Stir-fry onion, carrot and capsicum for 2 minutes.", "Add cooked rice, soy sauce and a pinch of salt.",
      ["Toss on high heat until steaming hot throughout.", 180]],
    subs: [["soySauce", ["Salt plus a little vinegar", "Tamari for gluten-free"]]], tags: ["leftover", "quick"], leftover: ["cookedRice"],
    safety: "Use rice cooled and refrigerated within 1-2 hours of cooking. Reheat only once and make sure it is steaming hot." }),
  R({ id: "besan-chilla", name: "Besan Chilla", desc: "Savoury gram-flour pancakes. Vegan, gluten-free and fast.",
    cuisine: "northIndian", meals: ["breakfast", "snack"], diff: "easy", prep: 8, cook: 10, serv: 2, eq: STOVE,
    ing: [["besan", 100], ["onion", 1], ["tomato", 1, "o"], ["greenChilli", 1, "o"], ["coriander", 2, "o"], ["turmeric", 1, "s"], ["oil", 2, "s"], ["salt", 1, "s"]],
    steps: ["Mix besan, salt, turmeric and about 120 ml water into a smooth, pourable batter.", "Stir in chopped onion, tomato, chilli and coriander.",
      "Heat a lightly oiled pan. Pour a ladle of batter and spread thin.", ["Cook until golden underneath, flip and cook the other side.", 180], "Repeat with remaining batter."],
    tags: ["quick", "budget", "highProtein"] }),
  R({ id: "tomato-pasta", name: "Simple Tomato Pasta", desc: "Garlicky red-sauce pasta from pantry basics.",
    cuisine: "italian", meals: ["lunch", "dinner"], diff: "easy", prep: 8, cook: 18, serv: 2, eq: STOVE,
    ing: [["pasta", 200], ["tomato", 4], ["onion", 1], ["garlic", 3], ["capsicum", 1, "o"], ["chilliPowder", 1, "s"], ["sugar", 1, "s"], ["oil", 2, "s"], ["salt", 2, "s"]],
    steps: [["Boil pasta in salted water until just tender, then drain.", 600, "Boiling water: handle the pot carefully when draining."], "Heat oil. Cook garlic and onion until soft.",
      ["Add chopped tomato, chilli, salt and sugar. Cook until saucy.", 480], "Add pasta and toss to coat."],
    subs: [["pasta", ["Cooked rice", "Boiled macaroni"]]], tags: ["budget"] }),
  R({ id: "simple-chicken-curry", name: "Simple Chicken Curry", desc: "Home-style curry with onion, tomato and basic masalas.",
    cuisine: "northIndian", meals: ["lunch", "dinner"], diff: "medium", prep: 15, cook: 35, serv: 3, eq: STOVE,
    ing: [["chicken", 400], ["onion", 2], ["tomato", 2], ["ginger", 10], ["garlic", 5], ["garamMasala", 1, "s"], ["turmeric", 1, "s"], ["chilliPowder", 2, "s"], ["oil", 3, "s"], ["salt", 2, "s"]],
    steps: ["Heat oil. Cook onion until deep golden.", "Add ginger, garlic and spices. Cook 1 minute.", ["Add tomato and cook until oil separates.", 300],
      "Add chicken and stir to coat.", ["Cover and cook on medium-low until the chicken is cooked through (no pink inside, juices clear).", 1500, "Chicken must be cooked through (about 75°C inside)."], "Finish with garam masala."],
    tags: ["highProtein"], safety: "Wash hands and tools after touching raw chicken. Never reuse the same board for veg.",
    storage: "Refrigerate within 2 hours; eat within 2 days. Reheat until steaming hot, once only." }),
  R({ id: "bread-upma", name: "Masala Bread Upma", desc: "Turn stale bread into a savoury breakfast.",
    cuisine: "streetFood", meals: ["breakfast", "snack"], diff: "easy", prep: 5, cook: 8, serv: 2, eq: STOVE,
    ing: [["bread", 6], ["onion", 1], ["tomato", 1], ["mustardSeeds", 1], ["greenChilli", 1, "o"], ["turmeric", 1, "s"], ["oil", 2, "s"], ["salt", 1, "s"]],
    steps: ["Tear bread into small pieces.", "Heat oil and splutter mustard seeds. Add onion, chilli and tomato; cook until soft.", "Add turmeric and salt.",
      ["Add bread, sprinkle a little water and toss gently.", 120], "Serve hot."],
    tags: ["leftover", "quick", "budget"], leftover: ["bread"], safety: "Do not use bread with visible mould. Discard the whole slice." }),
  R({ id: "masala-roti-scramble", name: "Masala Roti Scramble", desc: "Leftover rotis tossed with onion, tomato and spice.",
    cuisine: "northIndian", meals: ["breakfast", "dinner"], diff: "easy", prep: 5, cook: 8, serv: 2, eq: STOVE,
    ing: [["roti", 4], ["onion", 1], ["tomato", 1], ["greenChilli", 1, "o"], ["turmeric", 1, "s"], ["chilliPowder", 1, "s"], ["oil", 2, "s"], ["salt", 1, "s"]],
    steps: ["Shred the rotis into bite-size pieces.", "Heat oil. Cook onion and chilli until soft, then add tomato and spices.", ["Add roti pieces and toss until hot.", 180], "Serve warm."],
    tags: ["leftover", "quick", "budget"], leftover: ["roti"], safety: "Use rotis stored covered in the fridge for no more than a day or two. Skip any that smell sour." }),

  // ---------- OVEN / AIR FRYER ----------
  R({ id: "air-fryer-masala-fries", name: "Masala Potato Fries", desc: "Crispy spiced potato wedges with very little oil.",
    cuisine: "streetFood", meals: ["snack"], diff: "easy", prep: 10, cook: 20, serv: 2, eq: [["airFryer"], ["oven"]],
    ing: [["potato", 3], ["oil", 1, "s"], ["chilliPowder", 1, "s"], ["chaatMasala", 1, "s"], ["salt", 1, "s"]],
    steps: ["Cut potatoes into wedges. Rinse and pat dry.", "Toss with oil, chilli powder and salt.", ["Cook in a preheated air fryer at 190°C (or oven at 220°C), shaking halfway, until golden.", 1200, "Appliance surfaces get very hot."],
      "Sprinkle with chaat masala."],
    tags: ["budget"] }),
  R({ id: "chilli-cheese-toast", name: "Chilli Cheese Toast", desc: "Crisp, melty and ready in 10 minutes.",
    cuisine: "streetFood", meals: ["breakfast", "snack"], diff: "easy", prep: 5, cook: 6, serv: 1, eq: OVENISH,
    ing: [["bread", 2], ["cheese", 2], ["capsicum", 1, "o"], ["onion", 1, "o"], ["greenChilli", 1, "o"], ["butter", 1, "o"]],
    steps: ["Butter the bread lightly. Top with chopped veg and cheese.", ["Toast in oven or air fryer at 180°C until the cheese melts and the edges crisp.", 360, "Appliance surfaces get very hot."], "Let cool for a minute before eating."],
    tags: ["quick"] }),
];

export const RECIPE_MAP: Record<string, Recipe> = Object.fromEntries(RECIPES.map((r) => [r.id, r]));
