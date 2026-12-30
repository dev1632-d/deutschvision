import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowRight, BookOpen, Bookmark, BookmarkCheck, Check, ChevronDown, ChevronLeft, ChevronRight,
  CircleHelp, Clock3, Crown, Flame, Focus, FolderOpen, Headphones, ImagePlus, Languages,
  LoaderCircle, LogIn, LogOut, Menu, Mic2, Play, Plus, ScanLine, Search, ShieldCheck, Sparkles,
  UserRound, Volume2, WandSparkles, X, Zap,
} from 'lucide-react';
import { categories, dailyWord, vocabulary } from './data';
import './style.css';

const cx = (...parts) => parts.filter(Boolean).join(' ');
const cap = value => value ? value[0].toUpperCase() + value.slice(1) : '';
const wordEmojiMap = {
  chair: '🪑', table: '🪵', door: '🚪', window: '🪟', bed: '🛏️', lamp: '💡', sofa: '🛋️', mirror: '🪞', clock: '🕰️', key: '🔑',
  cup: '☕', plate: '🍽️', fork: '🍴', spoon: '🥄', knife: '🔪', bottle: '🍼', pillow: '🛏️', blanket: '🧣', plant: '🪴', vase: '🏺',
  apple: '🍎', banana: '🍌', bread: '🍞', water: '💧', milk: '🥛', coffee: '☕', tea: '🍵', egg: '🥚', cheese: '🧀', tomato: '🍅',
  potato: '🥔', carrot: '🥕', orange: '🍊', strawberry: '🍓', rice: '🍚', pasta: '🍝', fish: '🐟', chicken: '🍗', cake: '🍰', juice: '🧃', butter: '🧈',
  'mobile phone': '📱', phone: '📱', laptop: '💻', television: '📺', headphones: '🎧', camera: '📷', keyboard: '⌨️', mouse: '🖱️', monitor: '🖥️', speaker: '🔊',
  tablet: '📲', charger: '🔌', radio: '📻', printer: '🖨️', 'remote control': '🎛️', 'game controller': '🎮', shirt: '👕', shoes: '👟', jacket: '🧥', watch: '⌚',
  trousers: '👖', dress: '👗', sock: '🧦', hat: '🧢', coat: '🧥', sweater: '🧶', scarf: '🧣', glove: '🧤', belt: '👖', handbag: '👜', sunglasses: '🕶️',
  book: '📚', pen: '🖊️', pencil: '✏️', notebook: '📓', bag: '🎒', eraser: '🩹', ruler: '📏', scissors: '✂️', paper: '📄', marker: '🖍️', glue: '🧴',
  folder: '📁', envelope: '✉️', desk: '🖥️', stapler: '📎', tree: '🌳', flower: '🌼', sun: '☀️', cloud: '☁️', mountain: '⛰️', river: '🌊', leaf: '🍃',
  rock: '🪨', bicycle: '🚲', car: '🚗', bus: '🚌', train: '🚆', umbrella: '☂️', ball: '⚽', backpack: '🎒', dog: '🐕', cat: '🐈', bird: '🐦', horse: '🐎',
};
const categoryEmojiMap = { Household: '🏠', 'Food & drinks': '🍎', Electronics: '💻', Clothing: '🧥', Stationery: '✏️', 'Nature & outdoors': '🌿', Other: '✨' };
const wordEmoji = word => {
  const english = String(word?.english || '').trim().toLocaleLowerCase();
  const exact = wordEmojiMap[english];
  if (exact) return exact;
  const related = Object.keys(wordEmojiMap).sort((a, b) => b.length - a.length).find(label => english.includes(label));
  return wordEmojiMap[related] || categoryEmojiMap[word?.category] || '✨';
};
let owlVisionPromise;
let florencePromise;
let translatorPromise;
const translatedObjectCache = new Map();
const owlExtraTerms = [
  ['Dog','Hund','DER','hoont','Hunde','Other'],['Cat','Katze','DIE','KAT-tseh','Katzen','Other'],['Bird','Vogel','DER','FOH-gel','Vögel','Nature & outdoors'],
  ['Horse','Pferd','DAS','pfert','Pferde','Other'],['Cow','Kuh','DIE','koo','Kühe','Other'],['Sheep','Schaf','DAS','shahf','Schafe','Other'],
  ['Elephant','Elefant','DER','eh-leh-FAHNT','Elefanten','Other'],['Bear','Bär','DER','bair','Bären','Other'],['Zebra','Zebra','DAS','TSEH-brah','Zebras','Other'],
  ['Giraffe','Giraffe','DIE','gih-RAH-feh','Giraffen','Other'],['Handbag','Handtasche','DIE','HANT-tah-sheh','Handtaschen','Clothing'],
  ['Suitcase','Koffer','DER','KOF-er','Koffer','Other'],['Frisbee','Frisbee','DIE','FRIZ-bee','Frisbees','Other'],['Skis','Ski','DER','shee','Ski','Nature & outdoors'],
  ['Snowboard','Snowboard','DAS','SNOH-bort','Snowboards','Nature & outdoors'],['Kite','Drachen','DER','DRAH-khen','Drachen','Nature & outdoors'],['Skateboard','Skateboard','DAS','SKAYT-bort','Skateboards','Nature & outdoors'],
  ['Surfboard','Surfbrett','DAS','ZURF-bret','Surfbretter','Nature & outdoors'],['Tennis racket','Tennisschläger','DER','TEN-is-shlay-ger','Tennisschläger','Other'],['Wine glass','Weinglas','DAS','VYNE-glahs','Weingläser','Household'],
  ['Bowl','Schüssel','DIE','SHEW-sel','Schüsseln','Household'],['Sandwich','Sandwich','DAS','SAND-vich','Sandwiches','Food & drinks'],['Broccoli','Brokkoli','DER','BROK-oh-lee','Brokkoli','Food & drinks'],
  ['Hot dog','Hotdog','DER','HOT-dok','Hotdogs','Food & drinks'],['Pizza','Pizza','DIE','PIT-sah','Pizzen','Food & drinks'],['Donut','Donut','DER','DOH-nat','Donuts','Food & drinks'],
  ['Toilet','Toilette','DIE','toy-LET-eh','Toiletten','Household'],['Microwave','Mikrowelle','DIE','MEE-kroh-vel-eh','Mikrowellen','Electronics'],['Oven','Ofen','DER','OH-fen','Öfen','Household'],
  ['Toaster','Toaster','DER','TOHS-ter','Toaster','Electronics'],['Sink','Spüle','DIE','SPEW-leh','Spülen','Household'],['Refrigerator','Kühlschrank','DER','KEWL-shrank','Kühlschränke','Electronics'],
  ['Motorcycle','Motorrad','DAS','MOH-toh-raht','Motorräder','Nature & outdoors'],['Airplane','Flugzeug','DAS','FLOOK-tsoyk','Flugzeuge','Nature & outdoors'],['Truck','Lastwagen','DER','LAHST-vah-gen','Lastwagen','Nature & outdoors'],
  ['Boat','Boot','DAS','boht','Boote','Nature & outdoors'],['Traffic light','Ampel','DIE','AM-pel','Ampeln','Nature & outdoors'],['Fire hydrant','Hydrant','DER','hew-DRANT','Hydranten','Nature & outdoors'],
  ['Stop sign','Stoppschild','DAS','SHTOP-shilt','Stoppschilder','Nature & outdoors'],['Parking meter','Parkuhr','DIE','PARK-oor','Parkuhren','Nature & outdoors'],['Bench','Bank','DIE','bahnk','Bänke','Nature & outdoors'],
  ['Teddy bear','Teddybär','DER','TED-ee-bair','Teddybären','Other'],['Hair dryer','Haartrockner','DER','HAHR-trok-ner','Haartrockner','Electronics'],['Toothbrush','Zahnbürste','DIE','TSAHN-bewrs-teh','Zahnbürsten','Household'],
  ['Tie','Krawatte','DIE','krah-VAH-teh','Krawatten','Clothing'],['Motorbike','Motorrad','DAS','MOH-toh-raht','Motorräder','Nature & outdoors'],['Stove','Herd','DER','hairt','Herde','Household'],
  ['Wallet','Geldbörse','DIE','GELT-bur-zeh','Geldbörsen','Other'],['Watch','Uhr','DIE','oor','Uhren','Clothing'],['Glasses','Brille','DIE','BRIL-eh','Brillen','Clothing'],
  ['Curtain','Vorhang','DER','FOR-hang','Vorhänge','Household'],['Carpet','Teppich','DER','TEP-ikh','Teppiche','Household'],['Cabinet','Schrank','DER','shrank','Schränke','Household'],['Bookshelf','Bücherregal','DAS','BEW-kher-reh-gahl','Bücherregale','Household'],['Wardrobe','Kleiderschrank','DER','KLY-der-shrank','Kleiderschränke','Household'],
  ['Drawer','Schublade','DIE','SHOO-blah-deh','Schubladen','Household'],['Light bulb','Glühbirne','DIE','GLEW-beer-neh','Glühbirnen','Household'],['Candle','Kerze','DIE','KER-tseh','Kerzen','Household'],['Picture frame','Bilderrahmen','DER','BIL-der-rah-men','Bilderrahmen','Household'],['Basket','Korb','DER','korb','Körbe','Household'],
  ['Broom','Besen','DER','BAY-zen','Besen','Household'],['Vacuum cleaner','Staubsauger','DER','SHTOWB-zow-ger','Staubsauger','Household'],['Washing machine','Waschmaschine','DIE','VAHSH-mah-shee-neh','Waschmaschinen','Household'],['Iron','Bügeleisen','DAS','BEW-gel-eye-zen','Bügeleisen','Household'],['Towel','Handtuch','DAS','HANT-tookh','Handtücher','Household'],
  ['Soap','Seife','DIE','ZY-feh','Seifen','Household'],['Comb','Kamm','DER','kahm','Kämme','Household'],['Hairbrush','Haarbürste','DIE','HAHR-bewrs-teh','Haarbürsten','Household'],['Toilet paper','Toilettenpapier','DAS','toy-LET-en-pah-peer','Toilettenpapiere','Household'],['Faucet','Wasserhahn','DER','VAH-ser-hahn','Wasserhähne','Household'],
  ['Shower','Dusche','DIE','DOO-sheh','Duschen','Household'],['Bathtub','Badewanne','DIE','BAH-deh-vah-neh','Badewannen','Household'],['Mug','Becher','DER','BEH-kher','Becher','Household'],['Drinking glass','Trinkglas','DAS','TRINK-glahs','Trinkgläser','Household'],['Frying pan','Pfanne','DIE','PFAH-neh','Pfannen','Household'],
  ['Cooking pot','Kochtopf','DER','KOKH-topf','Kochtöpfe','Household'],['Cutting board','Schneidebrett','DAS','SHNY-deh-bret','Schneidebretter','Household'],['Kettle','Wasserkocher','DER','VAH-ser-kokh-er','Wasserkocher','Electronics'],['Blender','Mixer','DER','MIK-ser','Mixer','Electronics'],['Trash can','Mülleimer','DER','MEWL-eye-mer','Mülleimer','Household'],
  ['Cucumber','Gurke','DIE','GOOR-keh','Gurken','Food & drinks'],['Grape','Weintraube','DIE','VYNE-trow-beh','Weintrauben','Food & drinks'],['Lemon','Zitrone','DIE','tsee-TROH-neh','Zitronen','Food & drinks'],['Pear','Birne','DIE','BEER-neh','Birnen','Food & drinks'],['Peach','Pfirsich','DER','PFEER-zikh','Pfirsiche','Food & drinks'],
  ['Avocado','Avocado','DIE','ah-voh-KAH-doh','Avocados','Food & drinks'],['Onion','Zwiebel','DIE','TSVEE-bel','Zwiebeln','Food & drinks'],['Garlic','Knoblauch','DER','KNOHP-lowkh','Knoblauchzehen','Food & drinks'],['Mushroom','Pilz','DER','piltz','Pilze','Food & drinks'],['Corn','Mais','DER','mys','Maissorten','Food & drinks'],
  ['Bell pepper','Paprika','DIE','pah-PREE-kah','Paprika','Food & drinks'],['Watermelon','Wassermelone','DIE','VAH-ser-meh-LOH-neh','Wassermelonen','Food & drinks'],['Pineapple','Ananas','DIE','AH-nah-nahs','Ananas','Food & drinks'],['Sausage','Wurst','DIE','voorst','Würste','Food & drinks'],['Yogurt','Joghurt','DER','YOH-goort','Joghurts','Food & drinks'],
  ['Cable','Kabel','DAS','KAH-bel','Kabel','Electronics'],['Plug','Stecker','DER','SHTEK-er','Stecker','Electronics'],['Router','Router','DER','ROO-ter','Router','Electronics'],['Microphone','Mikrofon','DAS','mee-kroh-FOHN','Mikrofone','Electronics'],['Webcam','Webcam','DIE','WEB-kam','Webcams','Electronics'],
  ['Game console','Spielkonsole','DIE','SHPeel-kon-ZOH-leh','Spielkonsolen','Electronics'],['Flashlight','Taschenlampe','DIE','TAH-shen-lahm-peh','Taschenlampen','Electronics'],['Battery','Batterie','DIE','bah-teh-REE','Batterien','Electronics'],['Helmet','Helm','DER','helm','Helme','Clothing'],['Boots','Stiefel','DER','SHTEE-fel','Stiefel','Clothing'],
  ['Cap','Kappe','DIE','KAH-peh','Kappen','Clothing'],['Ring','Ring','DER','ring','Ringe','Clothing'],['Necklace','Halskette','DIE','HALS-ket-eh','Halsketten','Clothing'],['Earring','Ohrring','DER','OHR-ring','Ohrringe','Clothing'],['Jeans','Jeans','DIE','jeens','Jeans','Clothing'],
  ['Tissue','Taschentuch','DAS','TAH-shen-tookh','Taschentücher','Other'],['Paper towel','Küchenpapier','DAS','KEW-khen-pah-peer','Küchenpapiere','Household'],['Butterfly','Schmetterling','DER','SHMET-er-ling','Schmetterlinge','Nature & outdoors'],['Bee','Biene','DIE','BEE-neh','Bienen','Nature & outdoors'],['Spider','Spinne','DIE','SHPIN-eh','Spinnen','Nature & outdoors'],
  ['Frog','Frosch','DER','frosh','Frösche','Nature & outdoors'],['Duck','Ente','DIE','EN-teh','Enten','Nature & outdoors'],['Rabbit','Kaninchen','DAS','kah-NEEN-khen','Kaninchen','Nature & outdoors'],['Turtle','Schildkröte','DIE','SHILT-krew-teh','Schildkröten','Nature & outdoors'],['Snake','Schlange','DIE','SHLANG-eh','Schlangen','Nature & outdoors'],
  ['Snail','Schnecke','DIE','SHNEK-eh','Schnecken','Nature & outdoors'],['Shell','Muschel','DIE','MOO-shel','Muscheln','Nature & outdoors'],['Feather','Feder','DIE','FAY-der','Federn','Nature & outdoors'],['Cactus','Kaktus','DER','KAK-toos','Kakteen','Nature & outdoors'],['Pine cone','Tannenzapfen','DER','TAH-nen-tsap-fen','Tannenzapfen','Nature & outdoors'],
  ['Watering can','Gießkanne','DIE','GEES-kan-eh','Gießkannen','Nature & outdoors'],['Shovel','Schaufel','DIE','SHOW-fel','Schaufeln','Nature & outdoors'],['Wheelbarrow','Schubkarre','DIE','SHOOP-kar-eh','Schubkarren','Nature & outdoors'],['Mailbox','Briefkasten','DER','BREEF-kas-ten','Briefkästen','Other'],['Drone','Drohne','DIE','DROH-neh','Drohnen','Electronics'],
  ['Taxi','Taxi','DAS','TAK-see','Taxis','Nature & outdoors'],['Van','Lieferwagen','DER','LEE-fer-vah-gen','Lieferwagen','Nature & outdoors'],['Tractor','Traktor','DER','TRAK-tor','Traktoren','Nature & outdoors'],['Ambulance','Krankenwagen','DER','KRANK-en-vah-gen','Krankenwagen','Nature & outdoors'],['Fire truck','Feuerwehrwagen','DER','FOY-er-vair-vah-gen','Feuerwehrwagen','Nature & outdoors'],
];
const owlTerms = [...vocabulary, ...owlExtraTerms.map(([english, german, article, pronunciation, plural, category], index) => ({
  id: `owl-extra-${index}`, english, german, article, pronunciation, plural, category,
}))];
// OWLv2 accepts plain text labels. Synonyms improve recall for everyday names
// without changing the German vocabulary entry shown to the learner.
const owlAliases = {
  'mobile phone': ['phone', 'smartphone', 'cell phone', 'cellphone'], laptop: ['laptop computer'], television: ['tv', 'tv screen'],
  headphones: ['headset'], shoes: ['shoe', 'sneakers', 'trainers'], trousers: ['pants'],
  handbag: ['purse', 'tote bag'], bag: ['shopping bag'], notebook: ['exercise book'], sofa: ['couch'], cup: ['tea cup'],
  bottle: ['water bottle'], bicycle: ['bike'], car: ['automobile', 'auto'], umbrella: ['rain umbrella'],
};
const owlPromptMap = new Map();
for (const word of owlTerms) {
  const labels = [word.english, ...(owlAliases[word.english.toLowerCase()] || [])];
  for (const label of labels) owlPromptMap.set(label.toLowerCase(), word);
}
const owlPrompts = [...new Set([...owlPromptMap.keys()])];

function boxIoU(a = {}, b = {}) {
  const left = Math.max(a.xmin || 0, b.xmin || 0);
  const top = Math.max(a.ymin || 0, b.ymin || 0);
  const right = Math.min(a.xmax || 0, b.xmax || 0);
  const bottom = Math.min(a.ymax || 0, b.ymax || 0);
  const intersection = Math.max(0, right - left) * Math.max(0, bottom - top);
  const areaA = Math.max(0, (a.xmax || 0) - (a.xmin || 0)) * Math.max(0, (a.ymax || 0) - (a.ymin || 0));
  const areaB = Math.max(0, (b.xmax || 0) - (b.xmin || 0)) * Math.max(0, (b.ymax || 0) - (b.ymin || 0));
  return intersection / Math.max(1, areaA + areaB - intersection);
}

async function identifyWithOwl(dataUrl, setStage) {
  setStage('Loading OWLv2 on this device… first scan may take a little longer');
  const { pipeline, env } = await import('@huggingface/transformers');
  env.allowLocalModels = false;
  env.useBrowserCache = true;
  if (env.backends?.onnx?.wasm) env.backends.onnx.wasm.numThreads = 0;
  if (!owlVisionPromise) owlVisionPromise = pipeline('zero-shot-object-detection', 'Xenova/owlv2-base-patch16', { dtype: 'q4' });
  let detector;
  try { detector = await owlVisionPromise; }
  catch (error) { owlVisionPromise = undefined; throw error; }
  setStage('Checking the image with OWLv2…');
  const predictions = await detector(dataUrl, owlPrompts, { top_k: 80, threshold: 0.1 });
  const candidates = predictions.map(prediction => ({
    prediction,
    word: owlPromptMap.get(String(prediction.label).toLowerCase()),
  })).filter(candidate => candidate.word && Number(candidate.prediction.score) >= 0.16);
  candidates.sort((a, b) => Number(b.prediction.score) - Number(a.prediction.score));

  const found = new Map();
  for (const candidate of candidates) {
    let word = candidate.word;
    const box = candidate.prediction.box || {};
    if (word.english === 'Tablet') {
      const aspect = (box.xmax - box.xmin) / Math.max(1, box.ymax - box.ymin);
      const phone = candidates.find(item => item.word.english === 'Mobile phone'
        && item.prediction.score >= candidate.prediction.score * 0.55);
      if (phone || aspect >= 1.9) word = owlPromptMap.get('mobile phone');
    }
    const key = normalizeObjectText(word.english);
    const prior = found.get(key);
    if (!prior) {
      found.set(key, { ...word, confidence: Number(candidate.prediction.score), recognition: 'OWLv2', boxes: [box] });
      continue;
    }
    if (prior.boxes.every(oldBox => boxIoU(oldBox, box) < 0.35)) prior.boxes.push(box);
    prior.confidence = Math.max(prior.confidence, Number(candidate.prediction.score));
  }
  return [...found.values()].slice(0, 12).map(({ boxes, ...word }) => ({ ...word, count: boxes.length }));
}

function normalizeObjectText(value) {
  return String(value || '').toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim().replace(/\s+/g, ' ');
}

function findLibraryWords(description) {
  const normalizedDescription = ` ${normalizeObjectText(description)} `;
  const matches = new Map();
  const labels = [...owlPromptMap.entries()].sort((a, b) => b[0].length - a[0].length);
  for (const [label, word] of labels) {
    const normalizedLabel = normalizeObjectText(label);
    if (normalizedLabel && normalizedDescription.includes(` ${normalizedLabel} `)) matches.set(word.id, word);
  }
  return [...matches.values()];
}

function extractObjectPhrase(caption) {
  let phrase = normalizeObjectText(caption);
  phrase = phrase.replace(/^(?:there is|there are|this is|here is|a photo of|a picture of|an image of|the image shows|the photo shows)\s+/, '');
  const action = /\b(?:holding|wearing|carrying|using|eating|drinking|playing with|looking at|riding|driving)\b/g;
  const actions = [...phrase.matchAll(action)];
  if (actions.length) phrase = phrase.slice(actions[actions.length - 1].index + actions[actions.length - 1][0].length).trim();
  phrase = phrase.replace(/^(?:a|an|the|some)\s+/, '');
  phrase = phrase.split(/\b(?:with|on|in|at|beside|next to|near|against|under|over|while|and|that|which)\b/)[0].trim();
  phrase = phrase.replace(/\b(?:is|are|was|were)\b.*$/, '').trim();
  const words = phrase.split(' ').filter(Boolean).slice(0, 5);
  phrase = words.join(' ').replace(/^(?:a|an|the|some)\s+/, '').trim();
  const genericNouns = new Set(['person', 'people', 'man', 'woman', 'child', 'someone', 'group', 'animal', 'object', 'thing', 'item', 'stuff', 'something', 'shape', 'background', 'surface', 'photo', 'picture', 'image', 'hand', 'face', 'arm', 'leg', 'finger', 'skin', 'human']);
  if (!phrase || genericNouns.has(phrase.split(' ').at(-1))) return '';
  return phrase;
}

async function captionImage(dataUrl, setStage) {
  setStage('Finding visible objects… first open-world scan downloads a local model');
  const { Florence2ForConditionalGeneration, AutoProcessor, AutoTokenizer, RawImage, env } = await import('@huggingface/transformers');
  env.allowLocalModels = false;
  env.useBrowserCache = true;
  if (env.backends?.onnx?.wasm) env.backends.onnx.wasm.numThreads = 0;
  const modelId = 'onnx-community/Florence-2-base-ft';
  if (!florencePromise) {
    florencePromise = (async () => {
      const webGpu = typeof navigator !== 'undefined' && !!navigator.gpu;
      const [processor, tokenizer] = await Promise.all([
        AutoProcessor.from_pretrained(modelId), AutoTokenizer.from_pretrained(modelId),
      ]);
      let model;
      if (webGpu) {
        try {
          model = await Florence2ForConditionalGeneration.from_pretrained(modelId, {
            device: 'webgpu',
            dtype: { embed_tokens: 'fp16', vision_encoder: 'fp16', encoder_model: 'q4', decoder_model_merged: 'q4' },
          });
        } catch (error) {
          console.warn('Florence-2 WebGPU initialization failed; using the CPU model:', error);
        }
      }
      if (!model) model = await Florence2ForConditionalGeneration.from_pretrained(modelId, { dtype: 'q4' });
      return { model, processor, tokenizer, RawImage };
    })();
  }
  let runtime;
  try { runtime = await florencePromise; }
  catch (error) { florencePromise = undefined; throw error; }
  setStage('Finding objects across the whole image…');
  const image = await runtime.RawImage.fromURL(dataUrl);
  const task = '<DENSE_REGION_CAPTION>';
  const prompts = runtime.processor.construct_prompts(task);
  const [visionInputs, textInputs] = await Promise.all([
    runtime.processor(image), Promise.resolve(runtime.tokenizer(prompts)),
  ]);
  const generatedIds = await runtime.model.generate({ ...textInputs, ...visionInputs, max_new_tokens: 256 });
  const generatedText = runtime.tokenizer.batch_decode(generatedIds, { skip_special_tokens: false })[0];
  const result = runtime.processor.post_process_generation(generatedText, task, image.size);
  const regions = result?.[task] || {};
  const labels = Array.isArray(regions.labels) ? regions.labels.map(label => String(label || '').trim()).filter(Boolean) : [];
  if (labels.length) return { labels, boxes: Array.isArray(regions.bboxes) ? regions.bboxes : [], caption: labels.join('. ') };

  const captionTask = '<MORE_DETAILED_CAPTION>';
  const captionPrompts = runtime.processor.construct_prompts(captionTask);
  const captionIds = await runtime.model.generate({ ...runtime.tokenizer(captionPrompts), ...visionInputs, max_new_tokens: 100 });
  const captionText = runtime.tokenizer.batch_decode(captionIds, { skip_special_tokens: false })[0];
  const captionResult = runtime.processor.post_process_generation(captionText, captionTask, image.size);
  const caption = String(captionResult?.[captionTask] || '').trim();
  return { labels: caption ? [caption] : [], boxes: [], caption };
}

async function translateObjectLocally(english, setStage) {
  if (!english) return null;
  const cacheKey = normalizeObjectText(english);
  if (translatedObjectCache.has(cacheKey)) return translatedObjectCache.get(cacheKey);
  setStage(`Looking up “${english}” in German…`);
  const { pipeline, env } = await import('@huggingface/transformers');
  env.allowLocalModels = false;
  env.useBrowserCache = true;
  if (env.backends?.onnx?.wasm) env.backends.onnx.wasm.numThreads = 0;
  if (!translatorPromise) translatorPromise = pipeline('translation', 'Xenova/opus-mt-en-de', { dtype: 'q8' });
  let translator;
  try { translator = await translatorPromise; }
  catch (error) { translatorPromise = undefined; throw error; }
  const output = await translator(`the ${english}`, { max_new_tokens: 32 });
  const translated = String(output?.[0]?.translation_text || '').replace(/[.!?]+$/, '').trim();
  // Ask for a definite noun phrase so grammatical gender can be read directly
  // from der/die/das. If the model omits it, don't invent an article.
  const match = translated.match(/^(der|die|das)\s+(.+)$/i);
  if (!match) return null;
  const article = match[1].toUpperCase();
  const word = {
    id: `open-world-${cacheKey.replace(/ /g, '-')}`, english: cap(english), german: match[2].trim(), article,
    pronunciation: '', plural: '', category: 'Other', confidence: 0.62, recognition: 'On-device open-world',
  };
  translatedObjectCache.set(cacheKey, word);
  return word;
}

async function identifyOpenWorld(dataUrl, setStage) {
  const regionResult = await captionImage(dataUrl, setStage);
  const objects = new Map();
  const labels = regionResult.labels || [];
  for (const label of labels.slice(0, 10)) {
    const knownWords = findLibraryWords(label);
    for (const word of knownWords) objects.set(normalizeObjectText(word.english), {
      ...word, confidence: 0.76, recognition: 'Florence-2 + vocabulary library',
    });
    if (knownWords.length) continue;
    const english = extractObjectPhrase(label);
    if (!english || objects.has(normalizeObjectText(english))) continue;
    try {
      const word = await translateObjectLocally(english, setStage);
      if (word) objects.set(normalizeObjectText(word.english), word);
    } catch (error) {
      console.warn('On-device English to German translation could not start:', error);
    }
  }
  return { caption: regionResult.caption || '', objects: [...objects.values()], english: [...objects.values()][0]?.english || '' };
}

function mergeObjectWords(...groups) {
  const objects = new Map();
  for (const word of groups.flat()) {
    if (!word?.english || !word?.german || !['DER', 'DIE', 'DAS'].includes(String(word.article || '').toUpperCase())) continue;
    const key = normalizeObjectText(word.english);
    if (!objects.has(key)) objects.set(key, { ...word, article: String(word.article).toUpperCase() });
    else objects.get(key).count = Math.max(Number(objects.get(key).count || 1), Number(word.count || 1));
  }
  return [...objects.values()].slice(0, 12);
}

const PROFILES_KEY = 'deutschvision-profiles-v1';
const ACTIVE_PROFILE_KEY = 'deutschvision-active-profile-v1';
const profileSavedKey = profileId => `deutschvision-profile-${profileId}-saved-v1`;

function readProfiles() {
  try {
    const profiles = JSON.parse(localStorage.getItem(PROFILES_KEY) || '[]');
    return Array.isArray(profiles) ? profiles.filter(profile => profile?.id && profile?.name && profile?.salt && profile?.passwordHash) : [];
  } catch { return []; }
}

function readProfileSaved(profileId) {
  if (!profileId) return [];
  try {
    const words = JSON.parse(localStorage.getItem(profileSavedKey(profileId)) || '[]');
    return Array.isArray(words) ? words : [];
  } catch { return []; }
}

function readActiveProfile() {
  try {
    const profileId = localStorage.getItem(ACTIVE_PROFILE_KEY);
    return readProfiles().find(profile => profile.id === profileId) || null;
  } catch { return null; }
}

function encodeBase64(bytes) {
  return btoa(Array.from(bytes, byte => String.fromCharCode(byte)).join(''));
}

async function derivePasswordHash(password, salt) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: Uint8Array.from(atob(salt), char => char.charCodeAt(0)), iterations: 160000, hash: 'SHA-256' }, key, 256);
  return encodeBase64(new Uint8Array(bits));
}

function makeProfileId() {
  return crypto.randomUUID?.() || `profile-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function blobAsDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('This image could not be read. Please choose another photo.'));
    reader.readAsDataURL(blob);
  });
}

function App() {
  const [profiles, setProfiles] = useState(readProfiles);
  const [activeProfile, setActiveProfile] = useState(readActiveProfile);
  const [authMode, setAuthMode] = useState(() => readProfiles().length ? 'login' : 'signup');
  const [authName, setAuthName] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [tab, setTab] = useState('scan');
  const [category, setCategory] = useState('All words');
  const [search, setSearch] = useState('');
  const [saved, setSaved] = useState(() => readProfileSaved(readActiveProfile()?.id));
  const [cameraOn, setCameraOn] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanStage, setScanStage] = useState('');
  const [preview, setPreview] = useState('');
  const [results, setResults] = useState([]);
  const [error, setError] = useState('');
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizChoice, setQuizChoice] = useState('');
  const [quizScore, setQuizScore] = useState(0);
  const [quizRound, setQuizRound] = useState(1);
  const [mobileMenu, setMobileMenu] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileRef = useRef(null);
  const scanningRef = useRef(false);
  const scanSequenceRef = useRef(0);

  useEffect(() => {
    if (activeProfile?.id) localStorage.setItem(profileSavedKey(activeProfile.id), JSON.stringify(saved));
  }, [saved, activeProfile?.id]);
  useEffect(() => {
    if (cameraOn && streamRef.current && videoRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [cameraOn, tab]);
  useEffect(() => { scanningRef.current = scanning; }, [scanning]);
  useEffect(() => () => stopCamera(), []);

  const matches = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return vocabulary.filter(item => (category === 'All words' || item.category === category)
      && (!query || `${item.english} ${item.german} ${item.article} ${item.plural}`.toLocaleLowerCase().includes(query)));
  }, [search, category]);

  const quizItems = useMemo(() => {
    const offset = quizIndex % vocabulary.length;
    const target = vocabulary[(offset * 7 + 13) % vocabulary.length];
    const picks = [target, ...[17, 31, 56].map(step => vocabulary[(offset * 7 + 13 + step) % vocabulary.length])];
    return { target, options: picks.sort((a, b) => (a.id.charCodeAt(0) + offset) % 7 - (b.id.charCodeAt(0) + offset) % 7) };
  }, [quizIndex]);

  function stopCamera() {
    streamRef.current?.getTracks().forEach(track => track.stop());
    streamRef.current = null;
    setCameraOn(false);
  }

  async function startCamera() {
    scanSequenceRef.current += 1;
    scanningRef.current = false;
    setScanning(false); setScanStage(''); setPreview(''); setResults([]);
    setError('');
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('Camera access is not available in this browser. Try uploading a photo instead.');
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
      streamRef.current = stream;
      setCameraOn(true);
    } catch (e) {
      setError(e.name === 'NotAllowedError' ? 'Camera permission was blocked. Allow camera access in your browser, or upload a photo to continue.' : (e.message || 'Could not open your camera. Please try an image upload.'));
    }
  }

  function canvasFile(source, mimeType = 'image/jpeg') {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const scale = Math.min(1, 1440 / Math.max(source.videoWidth || source.naturalWidth || source.width, source.videoHeight || source.naturalHeight || source.height));
      const width = Math.round((source.videoWidth || source.naturalWidth || source.width) * scale);
      const height = Math.round((source.videoHeight || source.naturalHeight || source.height) * scale);
      if (!width || !height) return reject(new Error('This image could not be read. Try a different photo.'));
      canvas.width = width; canvas.height = height;
      canvas.getContext('2d').drawImage(source, 0, 0, width, height);
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Could not prepare that photo.')), 'image/jpeg', 0.84);
    });
  }

  async function identify(source, mimeType = 'image/jpeg') {
    const requestId = ++scanSequenceRef.current;
    scanningRef.current = true;
    setScanning(true); setScanStage('Preparing your photo…'); setError(''); setResults([]);
    try {
      const blob = source instanceof Blob ? source : await canvasFile(source, mimeType);
      const dataUrl = await blobAsDataUrl(blob);
      if (requestId !== scanSequenceRef.current) return;
      morphUpdate(() => setPreview(dataUrl));
      let openWorld = { caption: '', objects: [], english: '' };
      let captionError;
      try {
        openWorld = await identifyOpenWorld(dataUrl, setScanStage);
        if (requestId !== scanSequenceRef.current) return;
      } catch (localError) {
        captionError = localError;
        console.warn('On-device open-world recognition could not start:', localError);
      }

      let localObjects = openWorld.objects || [];
      try {
        const owlObjects = await identifyWithOwl(dataUrl, setScanStage);
        if (requestId !== scanSequenceRef.current) return;
        localObjects = mergeObjectWords(localObjects, owlObjects);
      } catch (localError) {
        console.warn('On-device OWLv2 recognition could not start:', localError);
      }
      if (localObjects.length) {
        morphUpdate(() => {
          setError('');
          setResults(localObjects.map((word, index) => ({ ...word, id: word.id || `scan-${Date.now()}-${index}` })));
        });
        stopCamera();
        return;
      }

      if (requestId !== scanSequenceRef.current) return;
      setScanStage('Checking the image with the server…');
      let response;
      try {
        response = await fetch('/api/identify', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: String(dataUrl).split(',')[1], mimeType: 'image/jpeg', caption: openWorld.caption }),
        });
      } catch {
        if (requestId !== scanSequenceRef.current) return;
        const detected = openWorld.english ? ` The image looks like “${openWorld.english},” but I couldn’t finish the German lookup.` : '';
        throw new Error(`${detected} The scan service could not be reached. Check your connection and try again.`);
      }
      if (requestId !== scanSequenceRef.current) return;
      const payload = await response.json();
      if (requestId !== scanSequenceRef.current) return;
      if (!response.ok) {
        const detected = openWorld.english ? ` I identified the image as “${openWorld.english}.”` : '';
        if (response.status === 401 && !openWorld.english) throw new Error('I couldn’t confidently name the objects in that image. Try a brighter photo with the objects clearly in view.');
        if (response.status === 503 && !openWorld.english) throw new Error('I couldn’t confidently name the objects in that image. Try a brighter photo with the objects clearly in view.');
        if (response.status === 401) throw new Error(`I identified the image, but couldn’t confirm a German noun and article offline.${detected} The server fallback key is invalid.`);
        if (response.status === 503) throw new Error(`I identified the image, but couldn’t confirm a German noun and article offline.${detected} The server fallback is not configured.`);
        if (response.status === 422 && captionError) throw new Error('I couldn’t confidently name any objects in that photo. Try brighter lighting and keep the objects in focus.');
        throw new Error(payload.error || 'I couldn’t identify objects in that photo. Try another image.');
      }
      const serverObjects = Array.isArray(payload.objects) ? payload.objects : [payload];
      const identifiedObjects = mergeObjectWords(serverObjects);
      if (!identifiedObjects.length) throw new Error('I couldn’t confidently name any objects in that photo. Try brighter lighting and keep the objects in focus.');
      morphUpdate(() => {
        setError('');
        setResults(identifiedObjects.map((word, index) => ({ ...word, id: word.id || `server-${Date.now()}-${index}`, category: word.category || 'Other' })));
      });
      stopCamera();
    } catch (e) {
      if (requestId === scanSequenceRef.current) setError(e.message || 'I couldn’t identify that one. Try another photo.');
    } finally {
      if (requestId === scanSequenceRef.current) {
        scanningRef.current = false;
        setScanning(false); setScanStage('');
      }
    }
  }

  function capture() {
    const video = videoRef.current;
    if (!video || video.readyState < 2 || !video.videoWidth) {
      setError('The camera is still getting ready. Wait a moment, then tap Capture objects.');
      return;
    }
    identify(video);
  }

  function retake() {
    scanSequenceRef.current += 1;
    scanningRef.current = false;
    setScanning(false); setScanStage(''); setPreview(''); setError(''); setResults([]);
  }

  async function onFileChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    scanSequenceRef.current += 1;
    scanningRef.current = false;
    setScanning(false); setScanStage(''); setError(''); setResults([]); setPreview('');
    setCameraOn(false); streamRef.current?.getTracks().forEach(track => track.stop()); streamRef.current = null;
    try { const blob = await canvasFile(await createImageBitmap(file), file.type); identify(blob); }
    catch (e) { setError(e.message || 'Could not open that image. Try a JPEG or PNG file.'); }
    event.target.value = '';
  }

  function speak(word) {
    if (!word || !('speechSynthesis' in window)) { setError('Text-to-speech is not available in this browser.'); return; }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(`${word.article ? `${word.article.toLowerCase()} ` : ''}${word.german}`);
    utterance.lang = 'de-DE'; utterance.rate = 0.84;
    const voice = window.speechSynthesis.getVoices().find(item => item.lang.toLowerCase().startsWith('de'));
    if (voice) utterance.voice = voice;
    window.speechSynthesis.speak(utterance);
  }

  function toggleSave(word) {
    const exists = saved.some(item => item.german.toLowerCase() === word.german.toLowerCase() && item.article === word.article);
    setSaved(exists ? saved.filter(item => !(item.german.toLowerCase() === word.german.toLowerCase() && item.article === word.article)) : [word, ...saved]);
  }

  function isSaved(word) { return saved.some(item => item.german.toLowerCase() === word.german.toLowerCase() && item.article === word.article); }

  async function submitAuth(event) {
    event.preventDefault();
    setAuthError('');
    const name = authName.trim().replace(/\s+/g, ' ');
    if (name.length < 2 || name.length > 32) { setAuthError('Choose a profile name between 2 and 32 characters.'); return; }
    if (authPassword.length < 8) { setAuthError('Use a password with at least 8 characters.'); return; }
    if (!window.crypto?.subtle) { setAuthError('Password protection is unavailable in this browser. Open the secure HTTPS version or use localhost.'); return; }

    setAuthBusy(true);
    try {
      const storedProfiles = readProfiles();
      const normalizedName = name.toLocaleLowerCase();
      if (authMode === 'signup') {
        if (storedProfiles.length >= 2) {
          setAuthError('This demo supports two local profiles. Log in with one of the existing profile names.');
          return;
        }
        if (storedProfiles.some(profile => profile.name.toLocaleLowerCase() === normalizedName)) {
          setAuthError('That profile name is already in use on this device. Choose another name or log in.');
          return;
        }
        const saltBytes = crypto.getRandomValues(new Uint8Array(16));
        const salt = encodeBase64(saltBytes);
        const profile = { id: makeProfileId(), name, salt, passwordHash: await derivePasswordHash(authPassword, salt), createdAt: new Date().toISOString() };
        const nextProfiles = [...storedProfiles, profile];
        localStorage.setItem(PROFILES_KEY, JSON.stringify(nextProfiles));
        let initialSaved = [];
        if (storedProfiles.length === 0) {
          try {
            const legacySaved = JSON.parse(localStorage.getItem('deutschvision-saved') || '[]');
            if (Array.isArray(legacySaved)) initialSaved = legacySaved;
          } catch { /* Ignore old invalid data. */ }
          localStorage.removeItem('deutschvision-saved');
        }
        localStorage.setItem(profileSavedKey(profile.id), JSON.stringify(initialSaved));
        localStorage.setItem(ACTIVE_PROFILE_KEY, profile.id);
        setProfiles(nextProfiles);
        setSaved(initialSaved);
        setActiveProfile(profile);
      } else {
        const profile = storedProfiles.find(item => item.name.toLocaleLowerCase() === normalizedName);
        if (!profile || await derivePasswordHash(authPassword, profile.salt) !== profile.passwordHash) {
          setAuthError('Profile name or password doesn’t match.');
          return;
        }
        localStorage.setItem(ACTIVE_PROFILE_KEY, profile.id);
        setProfiles(storedProfiles);
        setSaved(readProfileSaved(profile.id));
        setActiveProfile(profile);
      }
      setAuthPassword('');
      setTab('scan');
    } catch {
      setAuthError('Could not save this profile in your browser. Check storage settings and try again.');
    } finally {
      setAuthBusy(false);
    }
  }

  function logOut() {
    stopCamera();
    scanSequenceRef.current += 1;
    localStorage.removeItem(ACTIVE_PROFILE_KEY);
    setActiveProfile(null);
    setSaved([]);
    setResults([]); setPreview(''); setError(''); setSearch(''); setCategory('All words'); setTab('scan');
    setAuthMode('login'); setAuthName(''); setAuthPassword(''); setAuthError('');
  }

  function anotherScan() { setResults([]); setPreview(''); setError(''); startCamera(); }

  function chooseTab(next) {
    if (next !== tab) morphUpdate(() => setTab(next));
    setMobileMenu(false); setError('');
    if (next !== 'scan') stopCamera();
  }

  function morphUpdate(update) {
    if (typeof document.startViewTransition === 'function' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      try { document.startViewTransition(update); return; } catch { /* Use the CSS entrance animation as a fallback. */ }
    }
    update();
  }

  const navItems = [
    { id: 'scan', label: 'Camera scan', icon: ScanLine },
    { id: 'learn', label: 'Learn words', icon: BookOpen },
    { id: 'saved', label: 'My collection', icon: Bookmark },
    { id: 'quiz', label: 'Quick quiz', icon: CircleHelp },
  ];

  if (!activeProfile) return <AuthScreen
    mode={authMode}
    setMode={mode => { setAuthMode(mode); setAuthError(''); setAuthPassword(''); }}
    name={authName}
    setName={setAuthName}
    password={authPassword}
    setPassword={setAuthPassword}
    error={authError}
    busy={authBusy}
    onSubmit={submitAuth}
    profileCount={profiles.length}
  />;

  return <div className="app-shell">
    <aside className={cx('sidebar', mobileMenu && 'sidebar-open')}>
      <div className="brand-lockup">
        <div className="brand-mark"><span /><span /><span /></div>
        <span className="brand-name">Deutsch<span>Vision</span></span>
      </div>
      <div className="sidebar-section-label">YOUR SPACE</div>
      <nav className="side-nav">
        {navItems.map(item => <button key={item.id} className={cx('nav-item', tab === item.id && 'active')} onClick={() => chooseTab(item.id)}>
          <item.icon size={18} strokeWidth={tab === item.id ? 2.2 : 1.8} /><span>{item.label}</span>
          {item.id === 'saved' && saved.length > 0 && <span className="nav-count">{saved.length}</span>}
          {item.id === 'scan' && <span className="nav-live-dot" />}
        </button>)}
      </nav>
      <div className="sidebar-divider" />
      <div className="sidebar-section-label category-label">EXPLORE</div>
      <div className="side-categories">
        {categories.slice(1).map((item, i) => <button key={item} className={cx('side-category', category === item && tab === 'learn' && 'selected')} onClick={() => { setCategory(item); chooseTab('learn'); }}>
          <span className={`category-dot dot-${i}`} />{item}
        </button>)}
      </div>
      <div className="sidebar-bottom">
        <div className="streak-card"><div className="streak-icon"><Flame size={17} fill="currentColor" /></div><div><b>3 day streak</b><span>Keep your momentum</span></div><ChevronRight size={15} className="streak-arrow" /></div>
        <button className="profile-row profile-logout" onClick={logOut} title="Log out of this profile">
          <div className="avatar">{activeProfile.name.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase()}</div>
          <div className="profile-copy"><b>{activeProfile.name}</b><span>Local learner profile</span></div>
          <LogOut size={16} className="profile-settings" />
        </button>
      </div>
    </aside>

    <main className="main-content">
      <header className="topbar">
        <button className="mobile-menu" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Open menu"><Menu size={20} /></button>
        <div className="breadcrumb"><span>Workspace</span><ChevronRight size={14} /><b>{navItems.find(item => item.id === tab)?.label}</b></div>
        <div className="topbar-right">
          <div className="top-search"><Search size={16} /><input value={search} onChange={e => { setSearch(e.target.value); if (e.target.value) chooseTab('learn'); }} placeholder="Search German words..." /><kbd>⌘ K</kbd></div>
          <div className="top-divider" />
          <button className="streak-pill"><Flame size={15} fill="currentColor" /> 3 <span>day streak</span></button>
          <button className="help-button" aria-label="Help"><CircleHelp size={19} /></button>
        </div>
      </header>

      <div className="page-wrap" key={tab}>
        {tab === 'scan' && <>
          <div className="page-heading scan-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> YOUR EVERYDAY GERMAN</div><h1>See it. <em>Say it.</em> Learn it.</h1><p>Point your camera at something around you and discover its German name.</p></div><div className="heading-chip"><Sparkles size={15} /> AI-powered learning</div></div>
          <div className="scan-layout">
            <section className={cx('camera-panel', results.length > 0 && 'has-result')}>
              <div className="camera-topline"><div className="camera-label"><span className={cx('camera-status', cameraOn && 'on')} />{cameraOn ? 'CAMERA LIVE' : results.length ? 'SCAN COMPLETE' : 'READY TO DISCOVER'}</div><div className="camera-top-actions"><ShieldCheck size={15} /><span>Private & secure</span></div></div>
              <div className="viewfinder">
                {cameraOn && <video ref={videoRef} autoPlay muted playsInline className={cx('live-video', preview && 'live-video-hidden')} style={!preview ? { viewTransitionName: 'scan-frame' } : undefined} />}
                {preview ? <img className="captured-image" src={preview} alt="Captured object" style={{ viewTransitionName: 'scan-frame' }} /> : null}
                {!cameraOn && !preview && <div className="camera-idle">
                  <div className="viewfinder-grid" />
                  <div className="lens-orbit orbit-one" /><div className="lens-orbit orbit-two" />
                  <div className="lens-center"><Focus size={30} strokeWidth={1.3} /></div>
                  <div className="scan-hint"><ScanLine size={16} /> FRAME AN OBJECT TO BEGIN</div>
                  <span className="corner corner-tl" /><span className="corner corner-tr" /><span className="corner corner-bl" /><span className="corner corner-br" />
                </div>}
                {scanning && <div className="scan-overlay"><div className="scan-beam" /><div className="scan-loading"><span className="spin-icon"><LoaderCircle size={26} /></span><b>{scanStage || 'Taking a closer look…'}</b><span>Finding visible objects and German words</span></div><div className="scan-corner sc-tl" /><div className="scan-corner sc-tr" /><div className="scan-corner sc-bl" /><div className="scan-corner sc-br" /></div>}
                {cameraOn && <div className="live-pill"><span /> {preview ? 'Captured frame' : 'Live view'}</div>}
              </div>
              {error && <div className="error-banner"><div className="error-symbol">!</div><span>{error}</span><button onClick={() => setError('')} aria-label="Dismiss"><X size={16} /></button></div>}
              {!results.length ? <div className="camera-controls">
                <div className="control-copy"><b>{cameraOn ? (scanning ? 'Identifying your captured image' : preview ? 'Review your captured image' : 'Camera is ready') : 'Start with your camera'}</b><span>{cameraOn ? (preview ? 'Retake the frame or capture it again when you are ready.' : 'Frame one or more objects, then tap Capture objects.') : 'Or choose a photo from your device.'}</span></div>
                <div className="control-buttons">
                  {cameraOn ? <>{preview && !scanning && <button className="upload-button retake-button" onClick={retake}>Retake</button>}<button className="capture-button" onClick={capture} disabled={scanning}><span className="capture-ring"><span /></span><b>{scanning ? 'Identifying…' : 'Capture objects'}</b></button><button className="icon-button subtle" onClick={stopCamera} aria-label="Close camera"><X size={17} /></button></> : <>
                    <button className="primary-button" onClick={startCamera} disabled={scanning}><ScanLine size={17} /> LIVE CAMERA</button>
                    <button className="upload-button" onClick={() => fileRef.current?.click()} disabled={scanning}><ImagePlus size={17} /><span>Upload photo</span></button>
                  </>}
                </div>
                <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={onFileChange} hidden />
              </div> : <ResultCard words={results} isSaved={isSaved} onSave={toggleSave} onSpeak={speak} onAnother={anotherScan} />}
              <div className="vision-note vision-note-ready">
                <span className="vision-note-dot" />
                Florence-2 finds objects across the image, then OWLv2 checks for additional familiar objects. Unfamiliar object names are translated on-device.
              </div>
            </section>

            <aside className="scan-aside">
              <div className="daily-card">
                <div className="daily-top"><div className="daily-icon"><Sparkles size={17} /></div><span>WORD OF THE DAY</span><div className="daily-date">TODAY</div></div>
                <div className="daily-german"><span className="daily-emoji" aria-hidden="true">{wordEmoji(dailyWord)}</span>{dailyWord.german}<sup>{dailyWord.article.toLowerCase()}</sup></div>
                <div className="daily-english">{dailyWord.english} <span>·</span> noun</div>
                <div className="daily-pronunciation"><Volume2 size={14} /> /{dailyWord.pronunciation}/</div>
                <div className="daily-rule" />
                <div className="daily-example"><span>TRY THIS</span><p>“Das Fenster ist offen.”</p><small>The window is open.</small></div>
                <button className="daily-play" onClick={() => speak(dailyWord)}><Volume2 size={16} /> Hear this word</button>
              </div>
              <div className="quick-tip"><div className="tip-icon"><Zap size={16} fill="currentColor" /></div><div><b>A tiny tip</b><p>Every German noun has a gender. Learn the article with the word for a head start.</p></div></div>
            </aside>
          </div>
          <div className="below-scan"><div className="section-title-row"><div><h2>Pick up where you left off</h2><p>A few useful words to keep close.</p></div><button className="text-link" onClick={() => chooseTab('learn')}>Explore all words <ArrowRight size={15} /></button></div><div className="mini-word-row">{vocabulary.slice(0, 4).map(word => <WordTile key={word.id} word={word} onSpeak={() => speak(word)} onSave={() => toggleSave(word)} saved={isSaved(word)} />)}</div></div>
        </>}

        {tab === 'learn' && <>
          <div className="page-heading learn-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> YOUR WORD STUDIO</div><h1>Words for <em>the real world.</em></h1><p>Build your everyday German, one useful word at a time.</p></div><div className="word-count-pill"><BookOpen size={15} /> {matches.length} words</div></div>
          <div className="learn-toolbar"><div className="category-tabs">{categories.map(item => <button key={item} className={cx('category-tab', category === item && 'active')} onClick={() => setCategory(item)}>{item}</button>)}</div><button className="mode-button" onClick={() => chooseTab('quiz')}><Play size={14} fill="currentColor" /> Practice quiz</button></div>
          {matches.length ? <div className="word-grid">{matches.map(word => <WordCard key={word.id} word={word} saved={isSaved(word)} onSave={() => toggleSave(word)} onSpeak={() => speak(word)} />)}</div> : <div className="empty-state"><Search size={24} /><b>No words found</b><span>Try another English or German word.</span><button onClick={() => { setSearch(''); setCategory('All words'); }}>Clear search</button></div>}
        </>}

        {tab === 'saved' && <>
          <div className="page-heading learn-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> YOUR PERSONAL COLLECTION</div><h1>Words to <em>remember.</em></h1><p>Your saved discoveries, all in one place.</p></div><div className="word-count-pill"><BookmarkCheck size={15} /> {saved.length} saved</div></div>
          {saved.length ? <div className="word-grid">{saved.map((word, index) => <WordCard key={`${word.id}-${index}`} word={word} saved onSave={() => toggleSave(word)} onSpeak={() => speak(word)} />)}</div> : <div className="empty-state saved-empty"><div className="empty-bookmark"><Bookmark size={25} /></div><b>Your collection is waiting</b><span>Save a word from a scan or the word library and it will show up here.</span><button onClick={() => chooseTab('learn')}>Explore words <ArrowRight size={14} /></button></div>}
        </>}

        {tab === 'quiz' && <>
          <div className="page-heading quiz-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> QUICK PRACTICE</div><h1>Make it <em>stick.</em></h1><p>A little practice goes a long way. Find the German word.</p></div><div className="quiz-stats"><span><Flame size={15} fill="currentColor" /> 3 day streak</span><span><Crown size={15} /> {quizScore} correct</span></div></div>
          <div className="quiz-wrap"><div className="quiz-progress-row"><span>ROUND {String(quizRound).padStart(2, '0')}</span><div className="quiz-progress"><span style={{ width: `${((quizIndex % 5) + 1) * 20}%` }} /></div><span>{(quizIndex % 5) + 1} / 5</span></div>
            <div className="quiz-card"><div className="quiz-kicker"><span className="quiz-spark"><Sparkles size={15} /></span> TRANSLATE THIS WORD</div><h2><span className="quiz-word-emoji" aria-hidden="true">{wordEmoji(quizItems.target)}</span><span className="quiz-word-copy">{quizItems.target.english}<small>What is it in German?</small></span></h2><div className="quiz-options">{quizItems.options.map(option => { const correct = quizChoice && option.id === quizItems.target.id; const wrong = quizChoice === option.id && !correct; return <button key={option.id} className={cx('quiz-option', quizChoice && correct && 'correct', wrong && 'wrong', quizChoice && 'answered')} disabled={!!quizChoice} onClick={() => { setQuizChoice(option.id); if (option.id === quizItems.target.id) setQuizScore(n => n + 1); }}><span className="option-radio">{correct ? <Check size={15} /> : wrong ? <X size={15} /> : null}</span><span>{cap(option.article.toLowerCase())} {option.german}</span><span className="option-letter">{String.fromCharCode(65 + quizItems.options.indexOf(option))}</span></button>; })}</div>
              {quizChoice && <div className={cx('quiz-feedback', quizChoice === quizItems.target.id ? 'good' : 'try-again')}><div>{quizChoice === quizItems.target.id ? <Check size={16} /> : <span>↺</span>}</div><span><b>{quizChoice === quizItems.target.id ? 'Nice work!' : 'Not quite — keep going!'}</b><small>{quizChoice === quizItems.target.id ? 'You got it.' : `The answer is ${cap(quizItems.target.article.toLowerCase())} ${quizItems.target.german}.`}</small></span><button onClick={() => { if ((quizIndex + 1) % 5 === 0) setQuizRound(n => n + 1); setQuizIndex(n => n + 1); setQuizChoice(''); }}>Next word <ArrowRight size={14} /></button></div>}
            </div><div className="quiz-footnote"><ShieldCheck size={15} /> Short sessions help new words stay with you.</div>
          </div>
        </>}
      </div>
    </main>
  </div>;
}

function ResultCard({ words, isSaved, onSave, onSpeak, onAnother }) {
  return <div className="result-card">
    <div className="result-top"><div className="result-success"><span><Check size={13} /></span> {words.length} OBJECT{words.length === 1 ? '' : 'S'} IDENTIFIED</div></div>
    <div className="identified-object-list">{words.map((word, index) => {
      const saved = isSaved(word);
      return <article className="identified-object" key={`${word.id || word.english}-${index}`}>
        <div className="identified-object-heading"><span>OBJECT {String(index + 1).padStart(2, '0')}{word.count > 1 ? ` · ${word.count} VISIBLE` : ''}</span><button className={cx('icon-button save-icon', saved && 'saved')} onClick={() => onSave(word)} aria-label={saved ? `Remove ${word.english} from collection` : `Save ${word.english}`} >{saved ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}</button></div>
        <div className="result-grid"><div className="result-language"><span>ENGLISH</span><b><span className="result-emoji" aria-hidden="true">{wordEmoji(word)}</span>{word.english}</b></div><div className="result-arrow"><ArrowRight size={17} /></div><div className="result-language german-result"><span>GERMAN</span><b>{cap(word.article.toLowerCase())} {word.german}</b></div></div>
        <div className="result-details"><div><span>PRONUNCIATION</span><b className="pronunciation-text">{word.pronunciation ? `/${word.pronunciation}/` : 'Hear it below'}</b></div><div className="article-block"><span>ARTICLE</span><b className={`article-badge article-${word.article.toLowerCase()}`}>{word.article}</b></div>{word.plural && <div><span>PLURAL</span><b>{word.plural}</b></div>}</div>
        <button className="listen-button identified-listen" onClick={() => onSpeak(word)}><Volume2 size={17} /> Hear {word.german}</button>
      </article>;
    })}</div>
    <div className="result-actions"><button className="another-button" onClick={onAnother}><ScanLine size={16} /> Scan another image</button></div>
  </div>;
}

function AuthScreen({ mode, setMode, name, setName, password, setPassword, error, busy, onSubmit, profileCount }) {
  const signingUp = mode === 'signup';
  return <main className="auth-page">
    <div className="auth-brand"><div className="brand-mark"><span /><span /><span /></div><span className="brand-name">Deutsch<span>Vision</span></span></div>
    <section className="auth-layout">
      <div className="auth-intro">
        <div className="eyebrow"><span className="eyebrow-line" /> YOUR EVERYDAY GERMAN</div>
        <h1>Your words.<br /><em>Your progress.</em></h1>
        <p>Make a learner profile to keep your saved German words in your own collection on this device.</p>
        <div className="auth-feature-list">
          <div><span><BookmarkCheck size={17} /></span><div><b>Your own word collection</b><small>Saved words stay with the profile you use.</small></div></div>
          <div><span><UserRound size={17} /></span><div><b>Separate learner profiles</b><small>Share this browser without sharing collections.</small></div></div>
        </div>
      </div>
      <div className="auth-card">
        <div className="auth-card-icon"><UserRound size={21} /></div>
        <div className="auth-kicker">LEARN AT YOUR PACE</div>
        <h2>{signingUp ? 'Create your profile' : 'Welcome back'}</h2>
        <p className="auth-subtitle">{signingUp ? 'Choose a profile name and password to get started.' : 'Log in to open your personal word collection.'}</p>
        <form onSubmit={onSubmit} className="auth-form">
          <label htmlFor="profile-name">PROFILE NAME</label>
          <input id="profile-name" value={name} onChange={event => setName(event.target.value)} placeholder="For example, Alex" autoComplete="username" maxLength={32} required />
          <label htmlFor="profile-password">PASSWORD</label>
          <input id="profile-password" type="password" value={password} onChange={event => setPassword(event.target.value)} placeholder="At least 8 characters" autoComplete={signingUp ? 'new-password' : 'current-password'} minLength={8} required />
          {error && <div className="auth-error" role="alert">{error}</div>}
          <button className="auth-submit" type="submit" disabled={busy}>{busy ? 'Opening profile…' : signingUp ? 'Create profile' : 'Log in'} {signingUp ? <ArrowRight size={16} /> : <LogIn size={16} />}</button>
        </form>
        {profileCount < 2 ? <div className="auth-toggle">{signingUp ? 'Already have a profile?' : profileCount ? 'New to DeutschVision?' : 'First time here?'} <button type="button" onClick={() => setMode(signingUp ? 'login' : 'signup')}>{signingUp ? 'Log in' : 'Create a profile'}</button></div> : <div className="auth-limit-note">Two demo profiles are already set up in this browser.</div>}
        <div className="auth-local-note"><ShieldCheck size={15} /><span>Demo mode supports up to two profiles on this browser. Clearing browser data removes them.</span></div>
      </div>
    </section>
    <div className="auth-footer">A calmer way to build everyday German <span>·</span> DER · DIE · DAS</div>
  </main>;
}

function WordCard({ word, saved, onSave, onSpeak }) {
  const tone = String(word.category || 'Other').toLowerCase().replace(/[^a-z]+/g, '-');
  return <article className="word-card"><div className="word-card-top"><div className={`word-art art-${tone}`} style={{ viewTransitionName: `word-art-${String(word.id).replace(/[^a-z0-9-]/gi, '-')}` }} role="img" aria-label={`${word.english} illustration`}><span className="word-art-orbit" /><span className="word-art-emoji" aria-hidden="true">{wordEmoji(word)}</span><span className="word-art-glint" aria-hidden="true">✦</span><span className="word-art-category">{word.category}</span></div><button className={cx('word-save', saved && 'saved')} onClick={onSave} aria-label={saved ? 'Remove saved word' : 'Save word'}>{saved ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}</button></div><div className="word-english">{word.english}</div><div className="word-german"><span className={`article-dot article-${word.article.toLowerCase()}`}>{word.article.toLowerCase()}</span>{word.german}</div><div className="word-meta"><span>/{word.pronunciation}/</span><span className="meta-separator">·</span><span>plural: {word.plural}</span></div><div className="word-card-bottom"><span className="word-category-label">{word.category}</span><button onClick={onSpeak} aria-label={`Hear ${word.german}`}><Volume2 size={16} /></button></div></article>;
}

function WordTile({ word, onSpeak, onSave, saved }) {
  return <div className="mini-word"><div className="mini-word-icon"><span className="mini-word-emoji" aria-hidden="true">{wordEmoji(word)}</span><small>{word.article.toLowerCase()}</small></div><div className="mini-word-copy"><b>{word.german}</b><span>{word.english}</span></div><button onClick={onSpeak} aria-label="Hear pronunciation"><Volume2 size={15} /></button><button className={cx('mini-save', saved && 'saved')} onClick={onSave} aria-label="Save word">{saved ? <BookmarkCheck size={15} /> : <Plus size={15} />}</button></div>;
}

createRoot(document.getElementById('root')).render(<App />);
