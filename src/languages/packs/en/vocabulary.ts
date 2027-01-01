import type { VocabularyPackData } from '@/core/vocabulary/types';

const SUCCESS_PHRASES = [
  { speechText: 'Yay! You did it!', speechRate: 0.95, speechPitch: 1.15 },
  { speechText: 'Wonderful job!', speechRate: 0.95, speechPitch: 1.15 },
  { speechText: 'Hooray! You found it!', speechRate: 0.95, speechPitch: 1.15 },
];

const RETRY_PHRASES = [
  { speechText: 'Good try! Let’s try again.', speechRate: 0.9, speechPitch: 1.1 },
  { speechText: 'Almost! Have another look.', speechRate: 0.9, speechPitch: 1.1 },
];

export const ENGLISH_FRUITS: VocabularyPackData = {
  categories: [
    { id: 'sweet', label: 'Sweet', color: '#EC4899' },
    { id: 'citrus', label: 'Juicy', color: '#F97316' },
  ],
  items: [
    { id: 'apple', categoryId: 'sweet', name: 'Apple', description: 'A crisp, sweet red fruit with a green leaf.', imageAssetId: 'vocab-fruits-apple', imagePath: '/assets/vocab/fruits/apple.svg', imageAlt: 'Smiling red apple', audio: { speechText: 'Apple' }, color: '#EF4444', darkColor: '#B91C1C', tint: '#FFE8E8' },
    { id: 'banana', categoryId: 'sweet', name: 'Banana', description: 'A soft yellow fruit you peel before eating.', imageAssetId: 'vocab-fruits-banana', imagePath: '/assets/vocab/fruits/banana.svg', imageAlt: 'Yellow smiling banana', audio: { speechText: 'Banana' }, color: '#EAB308', darkColor: '#A16207', tint: '#FFFBE0' },
    { id: 'orange', categoryId: 'citrus', name: 'Orange', description: 'A round, juicy fruit full of sunshine.', imageAssetId: 'vocab-fruits-orange', imagePath: '/assets/vocab/fruits/orange.svg', imageAlt: 'Juicy orange fruit', audio: { speechText: 'Orange' }, color: '#F97316', darkColor: '#C2410C', tint: '#FFF3E0' },
    { id: 'grapes', categoryId: 'sweet', name: 'Grapes', description: 'Little purple berries that grow in happy bunches.', imageAssetId: 'vocab-fruits-grapes', imagePath: '/assets/vocab/fruits/grapes.svg', imageAlt: 'Bunch of purple grapes', audio: { speechText: 'Grapes' }, color: '#8B5CF6', darkColor: '#6D28D9', tint: '#F3EEFF' },
    { id: 'strawberry', categoryId: 'sweet', name: 'Strawberry', description: 'A bright red berry with tiny yellow seeds.', imageAssetId: 'vocab-fruits-strawberry', imagePath: '/assets/vocab/fruits/strawberry.svg', imageAlt: 'Sweet red strawberry', audio: { speechText: 'Strawberry' }, color: '#F43F5E', darkColor: '#BE123C', tint: '#FFF0F3' },
    { id: 'watermelon', categoryId: 'citrus', name: 'Watermelon', description: 'A big green fruit that is pink and juicy inside.', imageAssetId: 'vocab-fruits-watermelon', imagePath: '/assets/vocab/fruits/watermelon.svg', imageAlt: 'Watermelon slice', audio: { speechText: 'Watermelon' }, color: '#22C55E', darkColor: '#15803D', tint: '#ECFCF2' },
    { id: 'mango', categoryId: 'citrus', name: 'Mango', description: 'A golden tropical fruit that tastes sweet and yummy.', imageAssetId: 'vocab-fruits-mango', imagePath: '/assets/vocab/fruits/mango.svg', imageAlt: 'Golden sweet mango', audio: { speechText: 'Mango' }, color: '#F59E0B', darkColor: '#B45309', tint: '#FFF8E1' },
    { id: 'pineapple', categoryId: 'citrus', name: 'Pineapple', description: 'A spiky yellow fruit wearing a leafy green crown.', imageAssetId: 'vocab-fruits-pineapple', imagePath: '/assets/vocab/fruits/pineapple.svg', imageAlt: 'Tropical pineapple', audio: { speechText: 'Pineapple' }, color: '#CA8A04', darkColor: '#854D0E', tint: '#FFFBE6' },
  ],
  quiz: {
    listenPromptTemplate: 'Listen and tap the {{item}}',
    matchNamePrompt: 'Which fruit is this?',
    matchSoundPromptTemplate: 'Which fruit is this?',
    quizPromptTemplate: 'Find the {{item}}',
    successPhrases: SUCCESS_PHRASES,
    retryPhrases: RETRY_PHRASES,
  },
};

export const ENGLISH_VEGETABLES: VocabularyPackData = {
  categories: [
    { id: 'crunchy', label: 'Crunchy', color: '#22C55E' },
    { id: 'garden', label: 'Garden', color: '#F97316' },
  ],
  items: [
    { id: 'carrot', categoryId: 'crunchy', name: 'Carrot', description: 'A crunchy orange veggie bunnies love to munch.', imageAssetId: 'vocab-vegetables-carrot', imagePath: '/assets/vocab/vegetables/carrot.svg', imageAlt: 'Crunchy orange carrot', audio: { speechText: 'Carrot' }, color: '#F97316', darkColor: '#C2410C', tint: '#FFF4E6' },
    { id: 'tomato', categoryId: 'garden', name: 'Tomato', description: 'A round, bright red garden favorite.', imageAssetId: 'vocab-vegetables-tomato', imagePath: '/assets/vocab/vegetables/tomato.svg', imageAlt: 'Bright red tomato', audio: { speechText: 'Tomato' }, color: '#EF4444', darkColor: '#B91C1C', tint: '#FFF0F0' },
    { id: 'potato', categoryId: 'garden', name: 'Potato', description: 'A cozy brown veggie that grows under the soil.', imageAssetId: 'vocab-vegetables-potato', imagePath: '/assets/vocab/vegetables/potato.svg', imageAlt: 'Friendly brown potato', audio: { speechText: 'Potato' }, color: '#A97155', darkColor: '#784E37', tint: '#FAF2E6' },
    { id: 'broccoli', categoryId: 'crunchy', name: 'Broccoli', description: 'A healthy veggie that looks like a tiny green tree.', imageAssetId: 'vocab-vegetables-broccoli', imagePath: '/assets/vocab/vegetables/broccoli.svg', imageAlt: 'Little green broccoli tree', audio: { speechText: 'Broccoli' }, color: '#16A34A', darkColor: '#166534', tint: '#ECFDF5' },
    { id: 'corn', categoryId: 'garden', name: 'Corn', description: 'Sweet yellow kernels wrapped in green leaves.', imageAssetId: 'vocab-vegetables-corn', imagePath: '/assets/vocab/vegetables/corn.svg', imageAlt: 'Sunny yellow corn cob', audio: { speechText: 'Corn' }, color: '#EAB308', darkColor: '#A16207', tint: '#FFFBEB' },
    { id: 'pea', categoryId: 'crunchy', name: 'Peas', description: 'Little round green peas tucked inside a pod.', imageAssetId: 'vocab-vegetables-pea', imagePath: '/assets/vocab/vegetables/pea.svg', imageAlt: 'Happy green pea pod', audio: { speechText: 'Peas' }, color: '#22C55E', darkColor: '#15803D', tint: '#F0FDF4' },
    { id: 'cucumber', categoryId: 'crunchy', name: 'Cucumber', description: 'A cool, crisp green veggie for yummy snacks.', imageAssetId: 'vocab-vegetables-cucumber', imagePath: '/assets/vocab/vegetables/cucumber.svg', imageAlt: 'Crisp green cucumber', audio: { speechText: 'Cucumber' }, color: '#10B981', darkColor: '#047857', tint: '#EAFBF0' },
    { id: 'pumpkin', categoryId: 'garden', name: 'Pumpkin', description: 'A big, round orange veggie that loves autumn.', imageAssetId: 'vocab-vegetables-pumpkin', imagePath: '/assets/vocab/vegetables/pumpkin.svg', imageAlt: 'Round orange pumpkin', audio: { speechText: 'Pumpkin' }, color: '#EA580C', darkColor: '#9A3412', tint: '#FFF4E6' },
  ],
  quiz: {
    listenPromptTemplate: 'Listen and tap the {{item}}',
    matchNamePrompt: 'Which vegetable is this?',
    matchSoundPromptTemplate: 'Which vegetable is this?',
    quizPromptTemplate: 'Find the {{item}}',
    successPhrases: SUCCESS_PHRASES,
    retryPhrases: RETRY_PHRASES,
  },
};

export const ENGLISH_VEHICLES: VocabularyPackData = {
  categories: [
    { id: 'road', label: 'Road', color: '#EF4444' },
    { id: 'sky', label: 'Sky', color: '#0EA5E9' },
    { id: 'water', label: 'Water', color: '#14B8A6' },
  ],
  items: [
    { id: 'car', categoryId: 'road', name: 'Car', description: 'A four-wheel ride that drives on roads.', imageAssetId: 'vocab-vehicles-car', imagePath: '/assets/vocab/vehicles/car.svg', imageAlt: 'Red toy car', audio: { speechText: 'Car' }, color: '#EF4444', darkColor: '#B91C1C', tint: '#FFEFEF' },
    { id: 'bus', categoryId: 'road', name: 'Bus', description: 'A big friendly ride that carries lots of friends.', imageAssetId: 'vocab-vehicles-bus', imagePath: '/assets/vocab/vehicles/bus.svg', imageAlt: 'Yellow school bus', audio: { speechText: 'Bus' }, color: '#EAB308', darkColor: '#A16207', tint: '#FFF9DB' },
    { id: 'train', categoryId: 'road', name: 'Train', description: 'Choo-choo! A long train rolls smoothly on tracks.', imageAssetId: 'vocab-vehicles-train', imagePath: '/assets/vocab/vehicles/train.svg', imageAlt: 'Colorful choo-choo train', audio: { speechText: 'Train' }, color: '#3B82F6', darkColor: '#1D4ED8', tint: '#EEF2FF' },
    { id: 'airplane', categoryId: 'sky', name: 'Airplane', description: 'Zoom! It flies high above the fluffy clouds.', imageAssetId: 'vocab-vehicles-airplane', imagePath: '/assets/vocab/vehicles/airplane.svg', imageAlt: 'Blue flying airplane', audio: { speechText: 'Airplane' }, color: '#0EA5E9', darkColor: '#0369A1', tint: '#EBF8FF' },
    { id: 'boat', categoryId: 'water', name: 'Boat', description: 'A cheerful sailboat floating gently on the water.', imageAssetId: 'vocab-vehicles-boat', imagePath: '/assets/vocab/vehicles/boat.svg', imageAlt: 'Sailboat on blue water', audio: { speechText: 'Boat' }, color: '#14B8A6', darkColor: '#0F766E', tint: '#E6FAFF' },
    { id: 'bicycle', categoryId: 'road', name: 'Bicycle', description: 'Pedal your feet to ride a fun two-wheel bike.', imageAssetId: 'vocab-vehicles-bicycle', imagePath: '/assets/vocab/vehicles/bicycle.svg', imageAlt: 'Green kid bicycle', audio: { speechText: 'Bicycle' }, color: '#10B981', darkColor: '#047857', tint: '#ECFDF5' },
    { id: 'truck', categoryId: 'road', name: 'Truck', description: 'A strong helper that carries big loads safely.', imageAssetId: 'vocab-vehicles-truck', imagePath: '/assets/vocab/vehicles/truck.svg', imageAlt: 'Orange dump truck', audio: { speechText: 'Truck' }, color: '#F97316', darkColor: '#C2410C', tint: '#FFF1EC' },
    { id: 'helicopter', categoryId: 'sky', name: 'Helicopter', description: 'Spin, spin, spin! It lifts right up into the sky.', imageAssetId: 'vocab-vehicles-helicopter', imagePath: '/assets/vocab/vehicles/helicopter.svg', imageAlt: 'Purple toy helicopter', audio: { speechText: 'Helicopter' }, color: '#8B5CF6', darkColor: '#6D28D9', tint: '#F3EEFF' },
  ],
  quiz: {
    listenPromptTemplate: 'Listen and tap the {{item}}',
    matchNamePrompt: 'Which vehicle is this?',
    matchSoundPromptTemplate: 'Which vehicle is this?',
    quizPromptTemplate: 'Find the {{item}}',
    successPhrases: SUCCESS_PHRASES,
    retryPhrases: RETRY_PHRASES,
  },
};

export const ENGLISH_OBJECTS: VocabularyPackData = {
  categories: [
    { id: 'home', label: 'At Home', color: '#8B5CF6' },
    { id: 'play', label: 'Play & Go', color: '#0EA5E9' },
  ],
  items: [
    { id: 'cup', categoryId: 'home', name: 'Cup', description: 'A little cup for sipping water or warm milk.', imageAssetId: 'vocab-objects-cup', imagePath: '/assets/vocab/objects/cup.svg', imageAlt: 'Blue drinking cup', audio: { speechText: 'Cup' }, color: '#0EA5E9', darkColor: '#0369A1', tint: '#E6F9FF' },
    { id: 'book', categoryId: 'home', name: 'Book', description: 'Open a book to discover pictures and stories.', imageAssetId: 'vocab-objects-book', imagePath: '/assets/vocab/objects/book.svg', imageAlt: 'Open picture book', audio: { speechText: 'Book' }, color: '#F97316', darkColor: '#C2410C', tint: '#FFF3E6' },
    { id: 'chair', categoryId: 'home', name: 'Chair', description: 'A cozy wooden seat for resting or reading.', imageAssetId: 'vocab-objects-chair', imagePath: '/assets/vocab/objects/chair.svg', imageAlt: 'Wooden little chair', audio: { speechText: 'Chair' }, color: '#B45309', darkColor: '#78350F', tint: '#FAF2E8' },
    { id: 'ball', categoryId: 'play', name: 'Ball', description: 'A bouncy round toy to roll, toss, and catch.', imageAssetId: 'vocab-objects-ball', imagePath: '/assets/vocab/objects/ball.svg', imageAlt: 'Colorful bouncy ball', audio: { speechText: 'Ball' }, color: '#3B82F6', darkColor: '#1D4ED8', tint: '#EFF6FF' },
    { id: 'spoon', categoryId: 'home', name: 'Spoon', description: 'A shiny spoon for scooping soup and yummy fruit.', imageAssetId: 'vocab-objects-spoon', imagePath: '/assets/vocab/objects/spoon.svg', imageAlt: 'Shiny silver spoon', audio: { speechText: 'Spoon' }, color: '#64748B', darkColor: '#475569', tint: '#F1F5F9' },
    { id: 'clock', categoryId: 'home', name: 'Clock', description: 'Tick-tock! A friendly clock helps us tell time.', imageAssetId: 'vocab-objects-clock', imagePath: '/assets/vocab/objects/clock.svg', imageAlt: 'Smiling wall clock', audio: { speechText: 'Clock' }, color: '#EF4444', darkColor: '#B91C1C', tint: '#FEF2F2' },
    { id: 'umbrella', categoryId: 'play', name: 'Umbrella', description: 'Keeps us nice and dry when raindrops fall.', imageAssetId: 'vocab-objects-umbrella', imagePath: '/assets/vocab/objects/umbrella.svg', imageAlt: 'Purple striped umbrella', audio: { speechText: 'Umbrella' }, color: '#8B5CF6', darkColor: '#6D28D9', tint: '#F5F3FF' },
    { id: 'shoe', categoryId: 'play', name: 'Shoe', description: 'A comfy sneaker for running and jumping outside.', imageAssetId: 'vocab-objects-shoe', imagePath: '/assets/vocab/objects/shoe.svg', imageAlt: 'Pink little sneaker', audio: { speechText: 'Shoe' }, color: '#EC4899', darkColor: '#BE185D', tint: '#FDF2F8' },
  ],
  quiz: {
    listenPromptTemplate: 'Listen and tap the {{item}}',
    matchNamePrompt: 'Which object is this?',
    matchSoundPromptTemplate: 'Which object is this?',
    quizPromptTemplate: 'Find the {{item}}',
    successPhrases: SUCCESS_PHRASES,
    retryPhrases: RETRY_PHRASES,
  },
};
