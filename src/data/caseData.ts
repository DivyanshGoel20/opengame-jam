import type {
  BrowserPage,
  ChatThread,
  EmailMessage,
  FileNode,
  LaptopConfig,
  MusicTrack,
  NoteItem,
  PhotoItem,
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
  { id: 'documents', name: 'Documents', type: 'folder', parentId: null, modified: 'Dec 14, 10:05 PM' },
  { id: 'downloads', name: 'Downloads', type: 'folder', parentId: null, modified: 'Dec 14, 09:41 PM' },
  { id: 'pictures', name: 'Pictures', type: 'folder', parentId: null, modified: 'Dec 14, 11:10 PM' },
  { id: 'recycle', name: 'Recycle Bin', type: 'folder', parentId: null, modified: 'Dec 14, 11:48 PM' },

  // Documents
  {
    id: 'doc-schedule',
    name: 'december_schedule.txt',
    type: 'text',
    parentId: 'documents',
    size: '4 KB',
    modified: 'Dec 13, 04:12 PM',
    content:
      'DEC SCHEDULE\n- Mon: History essay due\n- Tue: Bio lab w/ Chloe\n- Wed: Library after school\n- Thu: Pick up art supplies',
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
];

export const INITIAL_PHOTOS: PhotoItem[] = [
  {
    id: 'photo-1',
    title: 'Desk Setup',
    filename: 'IMG_4091_desk.png',
    dateTaken: 'Dec 14, 06:15 PM',
    location: 'Home',
    device: 'Phone Camera',
    resolution: '4032 × 3024',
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
    resolution: '4032 × 3024',
    sceneLabel: 'Evening Streetlight',
    accentColor: '#a855f7',
  },
];

export const INITIAL_CHATS: ChatThread[] = [
  {
    id: 'chat-self',
    contactName: 'Maya Lin (You)',
    avatarColor: '#0078d4',
    status: 'Message yourself',
    unread: 0,
    lastActive: '10:15 PM',
    messages: [
      {
        id: 'self-1',
        sender: 'owner',
        text: 'Bio lab report due Friday — cite chapter 7 diagrams',
        time: '11:20 AM',
        dateLabel: '2 days ago',
      },
      {
        id: 'self-2',
        sender: 'owner',
        text: 'Buy: black gel pens, oat milk, AA batteries',
        time: '3:45 PM',
        dateLabel: 'Yesterday',
      },
      {
        id: 'self-3',
        sender: 'owner',
        text: 'harborherald.com — check street closure article later',
        time: '6:12 PM',
      },
      {
        id: 'self-4',
        sender: 'owner',
        text: 'Note to self: stop leaving drafts unsent in school webmail',
        time: '10:15 PM',
        dateLabel: 'Today',
      },
      {
        id: 'self-5',
        sender: 'owner',
        text: '🐍 → 🍎 🍒 🍊 🍌 🍇 🍎',
        time: '10:22 PM',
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
      { id: 'm1', sender: 'them', text: 'Dinner is in the fridge if you get home late.', time: '7:40 PM' },
      { id: 'm2', sender: 'owner', text: 'Thanks mom, heading back soon!', time: '7:45 PM' },
    ],
  },
  {
    id: 'chat-study',
    contactName: 'Bio Study Group',
    avatarColor: '#10b981',
    status: '3 members',
    unread: 0,
    lastActive: '5:10 PM',
    messages: [
      { id: 's1', sender: 'them', text: 'Anyone have notes from slide 14?', time: '5:05 PM' },
      { id: 's2', sender: 'owner', text: 'Uploaded them to my Documents folder, I’ll bring a copy tomorrow.', time: '5:10 PM' },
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
