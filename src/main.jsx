import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowRight, BookOpen, Bookmark, BookmarkCheck, Check, ChevronDown, ChevronLeft, ChevronRight,
  CircleHelp, Clock3, Compass, Crown, Flame, Focus, FolderOpen, Headphones, ImagePlus, Languages,
  Leaf, LoaderCircle, Menu, Mic2, Play, Plus, ScanLine, Search, Settings2, ShieldCheck, Sparkles,
  Volume2, WandSparkles, X, Zap,
} from 'lucide-react';
import { categories, dailyWord, vocabulary } from './data';
import './style.css';

const cx = (...parts) => parts.filter(Boolean).join(' ');
const cap = value => value ? value[0].toUpperCase() + value.slice(1) : '';
let owlVisionPromise;
let florencePromise;
let translatorPromise;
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
  const dimensions = await new Promise(resolve => {
    const image = new Image();
    image.onload = () => resolve({ width: image.naturalWidth, height: image.naturalHeight });
    image.onerror = () => resolve(null);
    image.src = dataUrl;
  });
  const predictions = await detector(dataUrl, owlPrompts, { top_k: 24, threshold: 0.08 });
  const candidates = predictions.map(prediction => {
    const box = prediction.box || {};
    const area = Math.max(0, (box.xmax - box.xmin) * (box.ymax - box.ymin));
    const centerX = (box.xmin + box.xmax) / 2;
    const centerY = (box.ymin + box.ymax) / 2;
    const dx = dimensions?.width ? centerX / dimensions.width - 0.5 : 0;
    const dy = dimensions?.height ? centerY / dimensions.height - 0.5 : 0;
    const centerDistance = Math.hypot(dx, dy) * Math.SQRT2;
    return { prediction, word: owlPromptMap.get(String(prediction.label).toLowerCase()), area, centerDistance };
  }).filter(candidate => candidate.word && Number(candidate.prediction.score) >= 0.08 && candidate.centerDistance <= 0.42);
  const largestArea = Math.max(1, ...candidates.map(candidate => candidate.area));
  // Rank by both detector confidence and visible size so a large foreground
  // object wins over a small background detail with a slightly higher score.
  const rank = candidate => candidate.prediction.score * 0.75
    + Math.sqrt(candidate.area / largestArea) * 0.15
    + (1 - candidate.centerDistance) * 0.1;
  candidates.sort((a, b) => rank(b) - rank(a));
  const best = candidates[0];
  if (!best || best.prediction.score < 0.14) return null;
  let selected = best;
  if (best.word.english === 'Tablet') {
    const box = best.prediction.box || {};
    const aspect = (box.xmax - box.xmin) / Math.max(1, box.ymax - box.ymin);
    const mobileCandidate = candidates.find(candidate => candidate.word.english === 'Mobile phone'
      && candidate.prediction.score >= best.prediction.score * 0.55);
    if (mobileCandidate || aspect >= 1.9) selected = { ...best, word: owlPromptMap.get('mobile phone') };
  }
  return { ...selected.word, confidence: selected.prediction.score, recognition: 'OWLv2' };
}

function normalizeObjectText(value) {
  return String(value || '').toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim().replace(/\s+/g, ' ');
}

function findLibraryWord(caption) {
  const primary = extractObjectPhrase(caption);
  if (!primary) return null;
  const normalizedCaption = ` ${normalizeObjectText(primary)} `;
  const labels = [...owlPromptMap.keys()].sort((a, b) => b.length - a.length);
  for (const label of labels) {
    const normalizedLabel = normalizeObjectText(label);
    if (normalizedLabel && normalizedCaption.includes(` ${normalizedLabel} `)) return owlPromptMap.get(label);
  }
  return null;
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
  const genericNouns = new Set(['person', 'people', 'man', 'woman', 'child', 'someone', 'group', 'animal', 'object', 'thing', 'item', 'stuff', 'something', 'shape', 'background', 'surface', 'photo', 'picture', 'image']);
  if (!phrase || genericNouns.has(phrase.split(' ').at(-1))) return '';
  return phrase;
}

async function captionImage(dataUrl, setStage) {
  setStage('Looking closely at the image… first open-world scan downloads a local model');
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
  setStage('Describing the main object in the image…');
  const image = await runtime.RawImage.fromURL(dataUrl);
  const task = '<MORE_DETAILED_CAPTION>';
  const prompts = runtime.processor.construct_prompts(task);
  const [visionInputs, textInputs] = await Promise.all([
    runtime.processor(image), Promise.resolve(runtime.tokenizer(prompts)),
  ]);
  const generatedIds = await runtime.model.generate({ ...textInputs, ...visionInputs, max_new_tokens: 100 });
  const generatedText = runtime.tokenizer.batch_decode(generatedIds, { skip_special_tokens: false })[0];
  const result = runtime.processor.post_process_generation(generatedText, task, image.size);
  return String(result?.[task] || '').trim();
}

async function translateObjectLocally(english, setStage) {
  if (!english) return null;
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
  return {
    id: `open-world-${Date.now()}`, english: cap(english), german: match[2].trim(), article,
    pronunciation: '', plural: '', category: 'Other', confidence: 0.62, recognition: 'On-device open-world',
  };
}

async function identifyOpenWorld(dataUrl, setStage) {
  const caption = await captionImage(dataUrl, setStage);
  if (!caption) return { caption: '', word: null, english: '' };
  const libraryWord = findLibraryWord(caption);
  if (libraryWord) return { caption, word: { ...libraryWord, confidence: 0.72, recognition: 'Image caption + vocabulary library' }, english: libraryWord.english };
  const english = extractObjectPhrase(caption);
  if (!english) return { caption, word: null, english: '' };
  try {
    const word = await translateObjectLocally(english, setStage);
    if (word) return { caption, word, english };
  } catch (error) {
    console.warn('On-device English to German translation could not start:', error);
  }
  return { caption, word: null, english };
}

function readSaved() {
  try { return JSON.parse(localStorage.getItem('deutschvision-saved') || '[]'); }
  catch { return []; }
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
  const [tab, setTab] = useState('scan');
  const [category, setCategory] = useState('All words');
  const [search, setSearch] = useState('');
  const [saved, setSaved] = useState(readSaved);
  const [cameraOn, setCameraOn] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanStage, setScanStage] = useState('');
  const [preview, setPreview] = useState('');
  const [result, setResult] = useState(null);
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

  useEffect(() => localStorage.setItem('deutschvision-saved', JSON.stringify(saved)), [saved]);
  useEffect(() => {
    if (cameraOn && streamRef.current && videoRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [cameraOn, tab]);
  useEffect(() => { scanningRef.current = scanning; }, [scanning]);
  useEffect(() => {
    if (!cameraOn) return;
    let active = true;
    let timer;
    function scanLiveFrame() {
      if (!active) return;
      const video = videoRef.current;
      if (!video || video.readyState < 2 || !video.videoWidth) {
        timer = setTimeout(scanLiveFrame, 500);
        return;
      }
      identify(video);
    }
    timer = setTimeout(scanLiveFrame, 900);
    return () => { active = false; clearTimeout(timer); };
  }, [cameraOn]);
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
    setScanning(false); setScanStage(''); setPreview(''); setResult(null);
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
    setScanning(true); setScanStage('Preparing your photo…'); setError(''); setResult(null);
    try {
      const blob = source instanceof Blob ? source : await canvasFile(source, mimeType);
      const dataUrl = await blobAsDataUrl(blob);
      if (requestId !== scanSequenceRef.current) return;
      setPreview(dataUrl);
      let openWorld = { caption: '', word: null, english: '' };
      let captionError;
      try {
        openWorld = await identifyOpenWorld(dataUrl, setScanStage);
        if (requestId !== scanSequenceRef.current) return;
        if (openWorld.word) {
          setError('');
          setResult({ ...openWorld.word, id: `open-world-${Date.now()}` });
          stopCamera();
          return;
        }
      } catch (localError) {
        captionError = localError;
        console.warn('On-device open-world recognition could not start:', localError);
      }

      // OWLv2 remains a local library fallback if captioning itself could not
      // produce a usable description. It no longer overrides a real caption
      // with a weak, unrelated label from its fixed candidate list.
      if (!openWorld.caption || (!openWorld.english && captionError)) {
        try {
          const localWord = await identifyWithOwl(dataUrl, setScanStage);
          if (requestId !== scanSequenceRef.current) return;
          if (localWord) {
            setError('');
            setResult({ ...localWord, id: `owl-${Date.now()}` });
            stopCamera();
            return;
          }
        } catch (localError) {
          console.warn('On-device OWLv2 recognition could not start:', localError);
        }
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
        if (response.status === 401 && !openWorld.english) throw new Error('I couldn’t confidently name one main object in that image, so I didn’t guess a German word. Try a closer crop with one object in focus.');
        if (response.status === 503 && !openWorld.english) throw new Error('I couldn’t confidently name one main object in that image, so I didn’t guess a German word. Try a closer crop with one object in focus.');
        if (response.status === 401) throw new Error(`I identified the image, but couldn’t confirm a German noun and article offline.${detected} The server fallback key is invalid.`);
        if (response.status === 503) throw new Error(`I identified the image, but couldn’t confirm a German noun and article offline.${detected} The server fallback is not configured.`);
        if (response.status === 422 && captionError) throw new Error('I couldn’t confidently name one main object in that photo. Try a closer crop with one object in focus.');
        throw new Error(payload.error || 'I couldn’t identify that one. Try another photo.');
      }
      setError('');
      setResult({ ...payload, id: `scan-${Date.now()}`, category: payload.category || 'Other' });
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
    if (videoRef.current) identify(videoRef.current);
  }

  async function onFileChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    scanSequenceRef.current += 1;
    scanningRef.current = false;
    setScanning(false); setScanStage(''); setError(''); setResult(null); setPreview('');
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

  function anotherScan() { setResult(null); setPreview(''); setError(''); startCamera(); }

  function chooseTab(next) {
    setTab(next); setMobileMenu(false); setError('');
    if (next !== 'scan') stopCamera();
  }

  const navItems = [
    { id: 'scan', label: 'Camera scan', icon: ScanLine },
    { id: 'learn', label: 'Learn words', icon: BookOpen },
    { id: 'saved', label: 'My collection', icon: Bookmark },
    { id: 'quiz', label: 'Quick quiz', icon: CircleHelp },
  ];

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
        <div className="profile-row"><div className="avatar">DV</div><div className="profile-copy"><b>Language learner</b><span>Level A1 · Beginner</span></div><Settings2 size={17} className="profile-settings" /></div>
      </div>
    </aside>

    <main className="main-content">
      <header className="topbar">
        <button className="mobile-menu" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Open menu"><Menu size={20} /></button>
        <div className="breadcrumb"><span>Workspace</span><ChevronRight size={14} /><b>{navItems.find(item => item.id === tab)?.label}</b></div>
        <div className="topbar-right">
          <div className="top-search"><Search size={16} /><input value={search} onChange={e => { setSearch(e.target.value); if (e.target.value) setTab('learn'); }} placeholder="Search German words..." /><kbd>⌘ K</kbd></div>
          <div className="top-divider" />
          <button className="streak-pill"><Flame size={15} fill="currentColor" /> 3 <span>day streak</span></button>
          <button className="help-button" aria-label="Help"><CircleHelp size={19} /></button>
        </div>
      </header>

      <div className="page-wrap">
        {tab === 'scan' && <>
          <div className="page-heading scan-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> YOUR EVERYDAY GERMAN</div><h1>See it. <em>Say it.</em> Learn it.</h1><p>Point your camera at something around you and discover its German name.</p></div><div className="heading-chip"><Sparkles size={15} /> AI-powered learning</div></div>
          <div className="scan-layout">
            <section className={cx('camera-panel', result && 'has-result')}>
              <div className="camera-topline"><div className="camera-label"><span className={cx('camera-status', cameraOn && 'on')} />{cameraOn ? 'CAMERA LIVE' : result ? 'SCAN COMPLETE' : 'READY TO DISCOVER'}</div><div className="camera-top-actions"><ShieldCheck size={15} /><span>Private & secure</span></div></div>
              <div className="viewfinder">
                {cameraOn && !preview && <video ref={videoRef} autoPlay muted playsInline className="live-video" />}
                {preview ? <img className="captured-image" src={preview} alt="Captured object" /> : null}
                {!cameraOn && !preview && <div className="camera-idle">
                  <div className="viewfinder-grid" />
                  <div className="lens-orbit orbit-one" /><div className="lens-orbit orbit-two" />
                  <div className="lens-center"><Focus size={30} strokeWidth={1.3} /></div>
                  <div className="scan-hint"><ScanLine size={16} /> FRAME AN OBJECT TO BEGIN</div>
                  <span className="corner corner-tl" /><span className="corner corner-tr" /><span className="corner corner-bl" /><span className="corner corner-br" />
                </div>}
                {scanning && <div className="scan-overlay"><div className="scan-beam" /><div className="scan-loading"><span className="spin-icon"><LoaderCircle size={26} /></span><b>{scanStage || 'Taking a closer look…'}</b><span>Finding the right German word</span></div><div className="scan-corner sc-tl" /><div className="scan-corner sc-tr" /><div className="scan-corner sc-bl" /><div className="scan-corner sc-br" /></div>}
                {cameraOn && <div className="live-pill"><span /> {scanning ? 'Live view · checking' : 'Live view'}</div>}
              </div>
              {error && <div className="error-banner"><div className="error-symbol">!</div><span>{error}</span><button onClick={() => setError('')} aria-label="Dismiss"><X size={16} /></button></div>}
              {!result ? <div className="camera-controls">
                <div className="control-copy"><b>{cameraOn ? (scanning ? 'Looking at the live image' : 'Camera is ready') : 'Start with your camera'}</b><span>{cameraOn ? 'We scan once when the camera opens. Tap capture to try again.' : 'Or choose a photo from your device.'}</span></div>
                <div className="control-buttons">
                  {cameraOn ? <><button className="capture-button" onClick={capture} disabled={scanning}><span className="capture-ring"><span /></span><b>Capture object</b></button><button className="icon-button subtle" onClick={stopCamera} aria-label="Close camera"><X size={17} /></button></> : <>
                    <button className="primary-button" onClick={startCamera} disabled={scanning}><ScanLine size={17} /> LIVE CAMERA</button>
                    <button className="upload-button" onClick={() => fileRef.current?.click()} disabled={scanning}><ImagePlus size={17} /><span>Upload photo</span></button>
                  </>}
                </div>
                <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={onFileChange} hidden />
              </div> : <ResultCard word={result} saved={isSaved(result)} onSave={() => toggleSave(result)} onSpeak={() => speak(result)} onAnother={anotherScan} />}
              <div className="vision-note vision-note-ready">
                <span className="vision-note-dot" />
                Florence-2 describes the image and searches the library first. Vague labels are rejected; unfamiliar objects are translated on-device.
              </div>
            </section>

            <aside className="scan-aside">
              <div className="daily-card">
                <div className="daily-top"><div className="daily-icon"><Sparkles size={17} /></div><span>WORD OF THE DAY</span><div className="daily-date">TODAY</div></div>
                <div className="daily-german">{dailyWord.german}<sup>{dailyWord.article.toLowerCase()}</sup></div>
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
            <div className="quiz-card"><div className="quiz-kicker"><span className="quiz-spark"><Sparkles size={15} /></span> TRANSLATE THIS WORD</div><h2>{quizItems.target.english}<span>What is it in German?</span></h2><div className="quiz-options">{quizItems.options.map(option => { const correct = quizChoice && option.id === quizItems.target.id; const wrong = quizChoice === option.id && !correct; return <button key={option.id} className={cx('quiz-option', quizChoice && correct && 'correct', wrong && 'wrong', quizChoice && 'answered')} disabled={!!quizChoice} onClick={() => { setQuizChoice(option.id); if (option.id === quizItems.target.id) setQuizScore(n => n + 1); }}><span className="option-radio">{correct ? <Check size={15} /> : wrong ? <X size={15} /> : null}</span><span>{cap(option.article.toLowerCase())} {option.german}</span><span className="option-letter">{String.fromCharCode(65 + quizItems.options.indexOf(option))}</span></button>; })}</div>
              {quizChoice && <div className={cx('quiz-feedback', quizChoice === quizItems.target.id ? 'good' : 'try-again')}><div>{quizChoice === quizItems.target.id ? <Check size={16} /> : <span>↺</span>}</div><span><b>{quizChoice === quizItems.target.id ? 'Nice work!' : 'Not quite — keep going!'}</b><small>{quizChoice === quizItems.target.id ? 'You got it.' : `The answer is ${cap(quizItems.target.article.toLowerCase())} ${quizItems.target.german}.`}</small></span><button onClick={() => { if ((quizIndex + 1) % 5 === 0) setQuizRound(n => n + 1); setQuizIndex(n => n + 1); setQuizChoice(''); }}>Next word <ArrowRight size={14} /></button></div>}
            </div><div className="quiz-footnote"><ShieldCheck size={15} /> Short sessions help new words stay with you.</div>
          </div>
        </>}
      </div>
    </main>
  </div>;
}

function ResultCard({ word, saved, onSave, onSpeak, onAnother }) {
  return <div className="result-card"><div className="result-top"><div className="result-success"><span><Check size={13} /></span> OBJECT IDENTIFIED</div><button className={cx('icon-button save-icon', saved && 'saved')} onClick={onSave} aria-label={saved ? 'Remove from collection' : 'Save word'}>{saved ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}</button></div><div className="result-grid"><div className="result-language"><span>ENGLISH</span><b>{word.english}</b></div><div className="result-arrow"><ArrowRight size={17} /></div><div className="result-language german-result"><span>GERMAN</span><b>{cap(word.article.toLowerCase())} {word.german}</b></div></div><div className="result-details"><div><span>PRONUNCIATION</span><b className="pronunciation-text">{word.pronunciation ? `/${word.pronunciation}/` : 'Hear it below'}</b></div><div className="article-block"><span>ARTICLE</span><b className={`article-badge article-${word.article.toLowerCase()}`}>{word.article}</b></div>{word.plural && <div><span>PLURAL</span><b>{word.plural}</b></div>}</div><div className="result-actions"><button className="listen-button" onClick={onSpeak}><Volume2 size={17} /> Hear German pronunciation</button><button className="another-button" onClick={onAnother}><ScanLine size={16} /> Scan another object</button></div></div>;
}

function WordCard({ word, saved, onSave, onSpeak }) {
  return <article className="word-card"><div className="word-card-top"><span className={`word-category-icon icon-${word.category.split(' ')[0].toLowerCase()}`}><CategoryGlyph category={word.category} /></span><button className={cx('word-save', saved && 'saved')} onClick={onSave} aria-label={saved ? 'Remove saved word' : 'Save word'}>{saved ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}</button></div><div className="word-english">{word.english}</div><div className="word-german"><span className={`article-dot article-${word.article.toLowerCase()}`}>{word.article.toLowerCase()}</span>{word.german}</div><div className="word-meta"><span>/{word.pronunciation}/</span><span className="meta-separator">·</span><span>plural: {word.plural}</span></div><div className="word-card-bottom"><span className="word-category-label">{word.category}</span><button onClick={onSpeak} aria-label={`Hear ${word.german}`}><Volume2 size={16} /></button></div></article>;
}

function WordTile({ word, onSpeak, onSave, saved }) {
  return <div className="mini-word"><div className="mini-word-icon"><span>{word.article.toLowerCase()}</span></div><div className="mini-word-copy"><b>{word.german}</b><span>{word.english}</span></div><button onClick={onSpeak} aria-label="Hear pronunciation"><Volume2 size={15} /></button><button className={cx('mini-save', saved && 'saved')} onClick={onSave} aria-label="Save word">{saved ? <BookmarkCheck size={15} /> : <Plus size={15} />}</button></div>;
}

function CategoryGlyph({ category }) {
  if (category === 'Household') return <Compass size={17} />;
  if (category === 'Food & drinks') return <Leaf size={17} />;
  if (category === 'Electronics') return <Zap size={17} />;
  if (category === 'Clothing') return <Sparkles size={17} />;
  if (category === 'Stationery') return <BookOpen size={17} />;
  return <Compass size={17} />;
}

createRoot(document.getElementById('root')).render(<App />);
