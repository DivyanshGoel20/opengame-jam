import type {
  BrowserPage,
  ChatThread,
  EmailMessage,
  FileNode,
  LaptopConfig,
  MusicTrack,
  NoteItem,
  PhotoItem,
  SocialPost,
} from '../types/os';

export const LAPTOP_CONFIG: LaptopConfig = {
  ownerName: 'Maya Lin',
  laptopName: 'MAYA-PC',
  lockPassword: '1042',
  lockHint: '1042',
};

export const INITIAL_FILES: FileNode[] = [
  // Root folders
  { id: 'desktop', name: 'Desktop', type: 'folder', parentId: null, modified: 'Dec 14, 11:20 PM' },
  { id: 'school-notes', name: 'School Notes', type: 'folder', parentId: null, modified: 'Dec 14, 08:15 PM' },
  { id: 'documents', name: 'Documents', type: 'folder', parentId: null, modified: 'Dec 14, 10:05 PM' },
  { id: 'downloads', name: 'Downloads', type: 'folder', parentId: null, modified: 'Dec 14, 09:41 PM' },
  { id: 'pictures', name: 'Pictures', type: 'folder', parentId: null, modified: 'Dec 14, 11:10 PM' },
  { id: 'recycle', name: 'Recycle Bin', type: 'folder', parentId: null, modified: 'Dec 14, 11:48 PM' },

  // School Notes folder contents
  {
    id: 'sn-bio',
    name: 'Bio_Chapter7_Notes.txt',
    type: 'text',
    parentId: 'school-notes',
    size: '4 KB',
    modified: 'Dec 14, 07:30 PM',
    content:
      'AP Biology — Chapter 7 Notes\n- Cellular respiration: glycolysis -> Krebs cycle -> ETC\n- Remember to turn in worksheet tomorrow morning.',
  },
  {
    id: 'sn-history',
    name: 'History_Essay_Outline.txt',
    type: 'text',
    parentId: 'school-notes',
    size: '6 KB',
    modified: 'Dec 14, 04:50 PM',
    content:
      '1920s Urban Transit Expansion\n\nI. Intro — Harbor City streetcar growth\nII. Commuter suburbs & working class neighborhoods\nIII. Decline in late 1940s',
  },
  {
    id: 'sn-guide',
    name: 'AP_Bio_Study_Guide.pdf',
    type: 'pdf',
    parentId: 'school-notes',
    size: '3.4 MB',
    modified: 'Dec 13, 08:44 PM',
    content:
      'AP BIO STUDY GUIDE (Shared by Chloe)\n\nReview chapters 6, 7, and 8.\nFocus on enzyme inhibition, ATP synthesis, and mitochondria membrane gradients.',
  },
  {
    id: 'sn-spanish',
    name: 'Spanish_Vocab_Ch4.txt',
    type: 'text',
    parentId: 'school-notes',
    size: '2 KB',
    modified: 'Dec 10, 03:15 PM',
    content:
      'Capítulo 4 Vocab:\n- el barrio = neighborhood\n- la biblioteca = library\n- caminar = to walk\n- recordar = to remember',
  },

  // Desktop files
  {
    id: 'dt-bio-pdf',
    name: 'Bio_Lab_Report.pdf',
    type: 'pdf',
    parentId: 'desktop',
    size: '1.8 MB',
    modified: 'Dec 14, 08:10 PM',
    content:
      'AP BIOLOGY LAB REPORT — CELLULAR RESPIRATION\nName: Maya Lin | Period 3\n\nAbstract:\nOxygen consumption in germinating peas was measured over 20 minutes using a respirometer...',
  },
  {
    id: 'dt-math-pdf',
    name: 'Math_Practice.pdf',
    type: 'pdf',
    parentId: 'desktop',
    size: '940 KB',
    modified: 'Dec 13, 06:45 PM',
    content:
      'PRE-CALCULUS UNIT 5 PRACTICE\n\n1. Find the exact value of sin(7π/6)\n2. Solve 2cos²(x) - 1 = 0 on [0, 2π)\n3. Graph y = -3sin(2x - π)',
  },
  {
    id: 'dt-wishlist',
    name: 'Wishlist_2026.txt',
    type: 'text',
    parentId: 'desktop',
    size: '1 KB',
    modified: 'Dec 11, 09:20 PM',
    content:
      'WINTER / BIRTHDAY WISHLIST\n- Sony WH-1000XM5 (silver)\n- Posca paint markers (pastel set)\n- Cozy oversized grey hoodie\n- Polaroid film pack',
  },
  {
    id: 'dt-art-poster',
    name: 'Art_Club_Poster.png',
    type: 'image',
    parentId: 'desktop',
    size: '2.7 MB',
    modified: 'Dec 12, 05:30 PM',
    photoId: 'photo-4',
  },

  // Documents
  {
    id: 'doc-schedule',
    name: 'december_schedule.txt',
    type: 'text',
    parentId: 'documents',
    size: '4 KB',
    modified: 'Dec 13, 04:12 PM',
    content:
      'DEC SCHEDULE\n- Mon: History essay due\n- Tue: Bio lab w/ Chloe\n- Wed: Library after school\n- Thu: Pick up art supplies\n- Fri: Art Club poster deadline',
  },
  {
    id: 'doc-homework',
    name: 'bio_homework.txt',
    type: 'text',
    parentId: 'documents',
    size: '3 KB',
    modified: 'Dec 14, 07:30 PM',
    content:
      'AP Biology — Chapter 7 Notes\n- Cellular respiration: glycolysis -> Krebs cycle -> ETC\n- Remember to turn in worksheet tomorrow morning.',
  },
  {
    id: 'doc-history',
    name: 'History_Essay_Draft.txt',
    type: 'text',
    parentId: 'documents',
    size: '12 KB',
    modified: 'Dec 14, 04:50 PM',
    content:
      '1920s Urban Transit Expansion\n\nDuring the 1920s, rapid suburbanization reshaped coastal cities like Harbor City. New streetcar lines connected residential blocks to downtown factories...',
  },
  {
    id: 'doc-spanish',
    name: 'Spanish_Vocab_Ch4.txt',
    type: 'text',
    parentId: 'documents',
    size: '2 KB',
    modified: 'Dec 10, 03:15 PM',
    content:
      'Capítulo 4 Vocab:\n- el barrio = neighborhood\n- la biblioteca = library\n- caminar = to walk\n- recordar = to remember',
  },
  {
    id: 'doc-books',
    name: 'Book_List_2026.txt',
    type: 'text',
    parentId: 'documents',
    size: '2 KB',
    modified: 'Dec 08, 10:05 PM',
    content:
      'TO READ:\n1. The Secret History (finished)\n2. Tomorrow, and Tomorrow, and Tomorrow\n3. Normal People\n4. Piranesi',
  },
  {
    id: 'vault-folder',
    name: 'Private_Backup.vault',
    type: 'vault',
    parentId: 'documents',
    size: '18.4 MB',
    modified: 'Dec 14, 11:39 PM',
    lockedPassword: '7391',
    passwordHint: 'Enter 4-digit PIN',
    content: 'Encrypted personal archive.',
  },

  // Downloads
  {
    id: 'dl-ticket',
    name: 'receipt_cafe_dec14.txt',
    type: 'text',
    parentId: 'downloads',
    size: '1 KB',
    modified: 'Dec 14, 05:18 PM',
    content:
      'BEAN & LEAF COFFEE\nOrder #412\nIced Matcha Latte — $5.75\nDec 14, 5:16 PM',
  },
  {
    id: 'dl-calendar',
    name: 'Oakridge_Winter_Calendar.pdf',
    type: 'pdf',
    parentId: 'downloads',
    size: '1.1 MB',
    modified: 'Dec 12, 11:02 AM',
    content:
      'OAKRIDGE HIGH SCHOOL — WINTER SCHEDULE\nDec 15–19: Finals Review Week\nDec 20: Winter Break Begins\nJan 05: Classes Resume',
  },
  {
    id: 'dl-study',
    name: 'AP_Bio_Study_Guide.pdf',
    type: 'pdf',
    parentId: 'downloads',
    size: '3.4 MB',
    modified: 'Dec 13, 08:44 PM',
    content:
      'AP BIO STUDY GUIDE (Shared by Chloe)\nReview chapters 6, 7, and 8. Focus on enzyme inhibition and ATP synthesis.',
  },
  {
    id: 'dl-syllabus',
    name: 'Art_Club_Guidelines.pdf',
    type: 'pdf',
    parentId: 'downloads',
    size: '620 KB',
    modified: 'Dec 09, 02:18 PM',
    content:
      'OAKRIDGE ART CLUB — WINTER SHOWCASE\nPoster dimensions: 18x24 inches\nSubmit PNG or PDF before Friday 3 PM.',
  },
  {
    id: 'dl-skins',
    name: 'Cozy_Wallpaper_Pack.zip',
    type: 'text',
    parentId: 'downloads',
    size: '24.8 MB',
    modified: 'Dec 07, 09:55 PM',
    content: '[Archive] Contains 12 aesthetic desktop wallpapers.',
  },

  // Pictures
  {
    id: 'pic-1',
    name: 'IMG_4091_desk.png',
    type: 'image',
    parentId: 'pictures',
    size: '3.2 MB',
    modified: 'Dec 14, 06:15 PM',
    photoId: 'photo-1',
  },
  {
    id: 'pic-2',
    name: 'IMG_4092_receipt.png',
    type: 'image',
    parentId: 'pictures',
    size: '4.1 MB',
    modified: 'Dec 14, 11:08 PM',
    photoId: 'photo-2',
  },
  {
    id: 'pic-3',
    name: 'IMG_4093_street.png',
    type: 'image',
    parentId: 'pictures',
    size: '3.8 MB',
    modified: 'Dec 14, 08:25 PM',
    photoId: 'photo-3',
  },
  {
    id: 'pic-4',
    name: 'Art_Club_Poster.png',
    type: 'image',
    parentId: 'pictures',
    size: '2.7 MB',
    modified: 'Dec 12, 05:30 PM',
    photoId: 'photo-4',
  },
  {
    id: 'pic-5',
    name: 'Coffee_With_Chloe.png',
    type: 'image',
    parentId: 'pictures',
    size: '2.9 MB',
    modified: 'Dec 11, 04:12 PM',
    photoId: 'photo-5',
  },

  // Recycle Bin
  {
    id: 'trash-note',
    name: 'old_list.txt',
    type: 'text',
    parentId: 'recycle',
    size: '1 KB',
    modified: 'Dec 12, 09:10 PM',
    deleted: true,
    content: 'Buy new notebook, headphones charger, bus pass.',
  },
  {
    id: 'trash-essay',
    name: 'History_Essay_v1_BAD.txt',
    type: 'text',
    parentId: 'recycle',
    size: '5 KB',
    modified: 'Dec 13, 11:40 PM',
    deleted: true,
    content: 'Old intro paragraph — rewrite completely.',
  },
  {
    id: 'trash-math',
    name: 'scratch_calc.txt',
    type: 'text',
    parentId: 'recycle',
    size: '1 KB',
    modified: 'Dec 10, 07:15 PM',
    deleted: true,
    content: '34.5 + 18.2 - 12 = 40.7',
  },
];

export const INITIAL_PHOTOS: PhotoItem[] = [
  {
    id: 'photo-1',
    title: 'Desk Setup',
    filename: 'IMG_4091_desk.png',
    dateTaken: 'Dec 14, 06:15 PM',
    location: 'Home',
    device: 'Phone Camera',
    resolution: '1920 × 1080',
    imageUrl: './photos/desk.jpg',
    sceneLabel: 'Study Desk / Notebook',
    accentColor: '#38bdf8',
  },
  {
    id: 'photo-2',
    title: 'IMG_4092',
    filename: 'IMG_4092_receipt.png',
    dateTaken: 'Dec 14, 11:08 PM',
    location: 'North Harbor',
    device: 'Phone Camera',
    resolution: '800 × 450',
    imageUrl: './clues/secret_clue.png',
    sceneLabel: 'Overexposed Photo',
    accentColor: '#f43f5e',
  },
  {
    id: 'photo-3',
    title: 'Walk Home',
    filename: 'IMG_4093_street.png',
    dateTaken: 'Dec 14, 08:25 PM',
    location: 'Oak Street',
    device: 'Phone Camera',
    resolution: '1920 × 1080',
    imageUrl: './photos/street.jpg',
    sceneLabel: 'Evening Streetlight',
    accentColor: '#a855f7',
  },
  {
    id: 'photo-4',
    title: 'Art Club Poster',
    filename: 'Art_Club_Poster.png',
    dateTaken: 'Dec 12, 05:30 PM',
    location: 'Oakridge Art Room',
    device: 'Digital Sketch',
    resolution: '1920 × 1080',
    imageUrl: './photos/art.jpg',
    sceneLabel: 'Winter Showcase Canvas',
    accentColor: '#ec4899',
  },
  {
    id: 'photo-5',
    title: 'Coffee w/ Chloe',
    filename: 'Coffee_With_Chloe.png',
    dateTaken: 'Dec 11, 04:12 PM',
    location: 'Bean & Leaf Coffee',
    device: 'Phone Camera',
    resolution: '1920 × 1080',
    imageUrl: './photos/matcha.jpg',
    sceneLabel: 'Two Iced Matchas on Table',
    accentColor: '#10b981',
  },
];

export const INITIAL_CHATS: ChatThread[] = [
  {
    id: 'chat-self',
    contactName: 'Maya Lin (You)',
    avatarColor: '#0078d4',
    status: 'Message yourself',
    unread: 0,
    lastActive: '10:35 PM',
    messages: [
      {
        id: 'self-1',
        sender: 'owner',
        text: 'Bio lab report due Friday — cite chapter 7 diagrams',
        time: '11:20 AM',
        dateLabel: '4 days ago',
      },
      {
        id: 'self-2',
        sender: 'owner',
        text: 'Songs to add to playlist: Midnight Rain, Paper Planes, Neon Lights',
        time: '8:10 PM',
      },
      {
        id: 'self-3',
        sender: 'owner',
        text: 'Buy: black gel pens, oat milk, AA batteries, sketchbook',
        time: '3:45 PM',
        dateLabel: '2 days ago',
      },
      {
        id: 'self-4',
        sender: 'owner',
        text: 'harborherald.com — check street closure article later',
        time: '6:12 PM',
      },
      {
        id: 'self-5',
        sender: 'owner',
        text: '🐍 → 🍎 🍒 🍊 🍌 🍇 🍎',
        time: '9:04 PM',
        dateLabel: 'Yesterday',
      },
      {
        id: 'self-6',
        sender: 'owner',
        text: 'History essay intro idea: focus on 1920s transit expansion',
        time: '9:40 PM',
      },
      {
        id: 'self-7',
        sender: 'owner',
        text: 'Return library books before 4 PM tomorrow or there is a $2 late fee',
        time: '1:15 PM',
        dateLabel: 'Today',
      },
      {
        id: 'self-8',
        sender: 'owner',
        text: 'Note to self: stop leaving drafts unsent in school webmail',
        time: '10:15 PM',
      },
      {
        id: 'self-9',
        sender: 'owner',
        text: 'Pack umbrella + extra charger for tomorrow',
        time: '10:35 PM',
      },
    ],
  },
  {
    id: 'chat-chloe',
    contactName: 'Chloe',
    avatarColor: '#ec4899',
    status: 'Online',
    unread: 1,
    lastActive: '10:42 PM',
    messages: [
      {
        id: 'c1',
        sender: 'them',
        text: 'hey did u finish the bio homework??',
        time: '4:15 PM',
        dateLabel: '3 days ago',
      },
      {
        id: 'c2',
        sender: 'owner',
        text: 'barely lol, just finishing the last page now',
        time: '4:19 PM',
      },
      {
        id: 'c3',
        sender: 'owner',
        text: 'also weird question… did u notice that grey car parked outside school again today?',
        time: '4:21 PM',
      },
      {
        id: 'c4',
        sender: 'them',
        text: 'wait fr?? the same guy from Monday?',
        time: '4:23 PM',
      },
      {
        id: 'c5',
        sender: 'them',
        text: 'maya is he still following u?? u said u saw him near the bus stop yesterday too',
        time: '6:50 PM',
        dateLabel: 'Yesterday',
      },
      {
        id: 'c6',
        sender: 'owner',
        text: 'yeah I think so… I walked past the corner store and he turned down the same street',
        time: '6:54 PM',
      },
      {
        id: 'c7',
        sender: 'them',
        text: 'omg pls tell someone. what have u decided to do?',
        time: '6:56 PM',
      },
      {
        id: 'c8',
        sender: 'owner',
        text: 'I started writing an email to the local police just in case',
        time: '7:02 PM',
      },
      {
        id: 'c9',
        sender: 'them',
        text: 'hey have you done the math worksheet for tomorrow?',
        time: '10:36 PM',
        dateLabel: 'Today',
      },
      {
        id: 'c10',
        sender: 'owner',
        text: 'yeah mostly done, see you at school tomorrow',
        time: '10:38 PM',
      },
      {
        id: 'c11',
        sender: 'them',
        text: 'btw did you send that email yet??',
        time: '10:40 PM',
      },
      {
        id: 'c12',
        sender: 'owner',
        text: 'no not yet… I’m honestly not sure if he’s actually following and stalking me or if I’m just overthinking it',
        time: '10:41 PM',
      },
      {
        id: 'c13',
        sender: 'them',
        text: 'please don’t wait until something happens. just send it tonight ok?',
        time: '10:42 PM',
      },
    ],
  },
  {
    id: 'chat-mom',
    contactName: 'Mom',
    avatarColor: '#0ea5e9',
    status: 'Last seen 8:15 PM',
    unread: 0,
    lastActive: '8:15 PM',
    messages: [
      { id: 'm1', sender: 'them', text: 'Did you remember your umbrella this morning?', time: '8:10 AM', dateLabel: 'Yesterday' },
      { id: 'm2', sender: 'owner', text: 'Yeah I put it in my backpack!', time: '8:22 AM' },
      { id: 'm3', sender: 'them', text: 'Good. Also dentist appointment is moved to next Thursday at 4 PM.', time: '2:15 PM' },
      { id: 'm4', sender: 'owner', text: 'Got it, I will put it on my calendar.', time: '2:30 PM' },
      { id: 'm5', sender: 'them', text: 'Do we need more milk or cereal? Heading to the store.', time: '5:40 PM', dateLabel: 'Today' },
      { id: 'm6', sender: 'owner', text: 'Oat milk please! And maybe strawberries if they look good.', time: '5:44 PM' },
      { id: 'm7', sender: 'them', text: 'Dinner is in the fridge if you get home late.', time: '7:40 PM' },
      { id: 'm8', sender: 'owner', text: 'Thanks mom, heading back soon!', time: '8:15 PM' },
    ],
  },
  {
    id: 'chat-study',
    contactName: 'Bio Study Group',
    avatarColor: '#10b981',
    status: '4 members',
    unread: 0,
    lastActive: '9:05 PM',
    messages: [
      { id: 's1', sender: 'them', text: 'Anyone have notes from slide 14?', time: '5:05 PM', dateLabel: 'Yesterday' },
      { id: 's2', sender: 'owner', text: 'Uploaded them to my Documents folder, I’ll bring a copy tomorrow.', time: '5:10 PM' },
      { id: 's3', sender: 'them', text: 'Wait is the quiz covering Krebs cycle or just glycolysis?', time: '7:12 PM' },
      { id: 's4', sender: 'them', text: 'Mr. Davis said all of chapter 7 unfortunately 😭', time: '7:15 PM' },
      { id: 's5', sender: 'owner', text: 'Rip. Let’s meet 20 mins early in the library tomorrow.', time: '7:20 PM' },
      { id: 's6', sender: 'them', text: 'Bet, I’ll bring iced coffee for everyone if I wake up on time', time: '9:05 PM', dateLabel: 'Today' },
    ],
  },
  {
    id: 'chat-dad',
    contactName: 'Dad',
    avatarColor: '#6366f1',
    status: 'Offline',
    unread: 0,
    lastActive: '6:30 PM',
    messages: [
      { id: 'd1', sender: 'them', text: 'Hey kiddo, did your laptop charger stop acting up?', time: '1:05 PM', dateLabel: 'Yesterday' },
      { id: 'd2', sender: 'owner', text: 'Yeah it works fine if I don’t bend the cable too much', time: '1:40 PM' },
      { id: 'd3', sender: 'them', text: 'Let me know if you need a new one before finals.', time: '6:30 PM', dateLabel: 'Today' },
    ],
  },
  {
    id: 'chat-liam',
    contactName: 'Liam',
    avatarColor: '#f59e0b',
    status: 'Online',
    unread: 0,
    lastActive: '4:50 PM',
    messages: [
      { id: 'l1', sender: 'them', text: 'Did you beat my high score in Snake yet lol', time: '4:12 PM', dateLabel: 'Today' },
      { id: 'l2', sender: 'owner', text: 'Not yet, been busy with history essay 😩', time: '4:35 PM' },
      { id: 'l3', sender: 'them', text: 'Excuses. Let me know when you get past 30.', time: '4:50 PM' },
    ],
  },
  {
    id: 'chat-art',
    contactName: 'Art Club',
    avatarColor: '#a855f7',
    status: '6 members',
    unread: 2,
    lastActive: '7:55 PM',
    messages: [
      { id: 'a1', sender: 'them', text: 'Reminder: winter showcase posters are due Friday!', time: '3:00 PM', dateLabel: 'Yesterday' },
      { id: 'a2', sender: 'owner', text: 'Still sketching mine, will finish tonight', time: '3:20 PM' },
      { id: 'a3', sender: 'them', text: 'Anyone bringing acrylics tomorrow?', time: '7:50 PM', dateLabel: 'Today' },
      { id: 'a4', sender: 'them', text: 'I got extra white & cobalt blue in my locker!', time: '7:55 PM' },
    ],
  },
  {
    id: 'chat-sophia',
    contactName: 'Sophia',
    avatarColor: '#14b8a6',
    status: 'Last seen 3:10 PM',
    unread: 0,
    lastActive: '3:10 PM',
    messages: [
      { id: 'sp1', sender: 'them', text: 'Are you coming to grandma’s this Sunday?', time: '2:45 PM', dateLabel: 'Today' },
      { id: 'sp2', sender: 'owner', text: 'Yeah! Should be there around 1 PM.', time: '3:10 PM' },
    ],
  },
  {
    id: 'chat-alerts',
    contactName: 'Campus Alerts',
    avatarColor: '#64748b',
    status: 'Automated',
    unread: 0,
    lastActive: '9:00 AM',
    messages: [
      { id: 'ca1', sender: 'them', text: 'Oakridge High: Library extended hours 7:30 AM – 9:00 PM all week.', time: '9:00 AM', dateLabel: 'Today' },
    ],
  },
];

export const INITIAL_NOTES: NoteItem[] = [
  {
    id: 'note-1',
    title: 'To-do',
    updatedAt: 'Dec 14, 08:20 PM',
    color: 'amber',
    content: '- Bio chapter 7\n- Print history outline\n- Charge laptop',
  },
];

export const INITIAL_TRACKS: MusicTrack[] = [
  {
    id: 'trk-1',
    title: 'Midnight Rain',
    artist: 'Nocturne',
    album: 'Late Study',
    durationSec: 184,
    coverGradient: 'from-indigo-600 via-purple-700 to-slate-900',
    bpm: 84,
    baseFreq: 220,
    lyrics: '[Instrumental]',
  },
];

export const INITIAL_BROWSER_PAGES: BrowserPage[] = [
  {
    url: 'https://harborherald.com',
    title: 'Harbor Herald — Local News',
    kind: 'news',
  },
  {
    url: 'https://webmail.oakridge.edu',
    title: 'Oakridge WebMail',
    kind: 'mail',
  },
  {
    url: 'https://pulsefeed.co',
    title: 'PulseFeed',
    kind: 'social',
  },
  {
    url: 'https://quickqr.net',
    title: 'QuickQR — Online QR Scanner',
    kind: 'qr',
  },
];

export const INITIAL_SOCIAL_POSTS: SocialPost[] = [
  {
    id: 'sp-1',
    author: 'Maya Lin',
    handle: '@mayalin',
    avatarColor: '#0078d4',
    time: 'Dec 12',
    text: 'Finally finished my canvas for the Oakridge Art Club winter showcase!! Took forever to get the wave texture right 🎨🌊',
    imageUrl: './photos/art.jpg',
    likes: 42,
    bookmarked: true,
    comments: [
      {
        id: 'spc-1',
        author: 'Chloe Park',
        handle: '@chloep',
        text: 'omg this turned out so good!! saving a spot right at the front for it',
        time: 'Dec 12',
      },
      {
        id: 'spc-2',
        author: 'Liam Brooks',
        handle: '@liamb',
        text: 'actually insane talent ngl',
        time: 'Dec 12',
      },
    ],
  },
  {
    id: 'sp-2',
    author: 'Dev Patel',
    handle: '@devbuilds',
    avatarColor: '#10b981',
    time: 'Dec 12',
    text: 'Hey check this out, just created this website where you can scan your QR code easily from any image or screenshot — no phone camera needed 👉 quickqr.net',
    likes: 89,
    bookmarked: true,
    comments: [
      {
        id: 'spc-3',
        author: 'Maya Lin',
        handle: '@mayalin',
        text: 'wait this is actually super useful, bookmarking!!',
        time: 'Dec 12',
      },
      {
        id: 'spc-4',
        author: 'Kira M.',
        handle: '@kiram',
        text: 'worked on a blurry receipt screenshot too, clean ui',
        time: 'Dec 13',
      },
    ],
  },
  {
    id: 'sp-3',
    author: 'Chloe Park',
    handle: '@chloep',
    avatarColor: '#ec4899',
    time: 'Dec 11',
    text: 'pretending we are studying for AP Bio while drinking iced matcha at Bean & Leaf 🍵',
    imageUrl: './photos/matcha.jpg',
    likes: 34,
    comments: [
      {
        id: 'spc-5',
        author: 'Maya Lin',
        handle: '@mayalin',
        text: 'we read like two pages max lol',
        time: 'Dec 11',
      },
    ],
  },
  {
    id: 'sp-4',
    author: 'Liam Brooks',
    handle: '@liamb',
    avatarColor: '#f59e0b',
    time: 'Dec 10',
    text: 'if anyone beats 30 in Snake this week I’m buying them coffee',
    likes: 19,
    comments: [
      {
        id: 'spc-6',
        author: 'Maya Lin',
        handle: '@mayalin',
        text: 'got 28 yesterday don’t test me',
        time: 'Dec 10',
      },
    ],
  },
  {
    id: 'sp-5',
    author: 'Oakridge Library',
    handle: '@oakridgelib',
    avatarColor: '#6366f1',
    time: 'Dec 09',
    text: 'Finals week reminder: Quiet study rooms on the 2nd floor are open until 9:00 PM Monday–Friday. Free hot tea at the front desk!',
    likes: 57,
    bookmarked: true,
    comments: [],
  },
  {
    id: 'sp-6',
    author: 'Maya Lin',
    handle: '@mayalin',
    avatarColor: '#0078d4',
    time: 'Dec 07',
    text: 'cleaned my entire desk just to feel like I have my life together before finals week',
    imageUrl: './photos/desk.jpg',
    likes: 28,
    comments: [],
  },
];

export const INITIAL_EMAILS: EmailMessage[] = [
  {
    id: 'em-draft-1',
    folder: 'drafts',
    from: 'maya.lin@schoolmail.edu',
    to: 'tips@harborpd.gov',
    subject: 'Concern about someone following me',
    date: 'Dec 14, 7:05 PM (Draft)',
    body: `Hello,

I'm writing because I think this guy has been following me for the past week. I keep seeing him near my school and on my walk home, and I feel uncomfortable and need help.

I am not 100% sure, but I believe this is the address of the guy:
418 North Harbor Rd, Apt 3B

Please let me know what I should do.

- Maya Lin`,
  },
  {
    id: 'em-inbox-1',
    folder: 'inbox',
    from: 'announcements@oakridgehigh.edu',
    to: 'maya.lin@schoolmail.edu',
    subject: 'Winter Break Schedule & Exam Reminders',
    date: 'Dec 13, 9:00 AM',
    body: `Dear Students,

Please remember to submit all AP Biology and History assignments before Friday at 3:00 PM.

Have a safe week,
Oakridge High Administration`,
  },
  {
    id: 'em-sent-1',
    folder: 'sent',
    from: 'maya.lin@schoolmail.edu',
    to: 'chloe.park@schoolmail.edu',
    subject: 'Bio slides',
    date: 'Dec 12, 4:30 PM',
    body: `Hey Chloe, attached the slides from Tuesday's class. See you tomorrow!`,
  },
];
