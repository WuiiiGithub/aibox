const T0 = Date.now();

export const avatar = (n) => `https://i.pravatar.cc/300?img=${n}`;
export const photo = (seed) => `https://picsum.photos/seed/${seed}/640/640`;
export const clock = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
export const newId = () => `m_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

let seedCounter = 0;
export const msg = (from, text, extra = {}) => ({
  id: newId(), from, text, time: clock(), ts: T0 - 60000 + (++seedCounter * 1000), saved: false, ...extra,
});

export const CATALOG = [
  {
    id: 'faura', name: 'Faura AI', role: 'virtual partner', tag: 'Companion', img: avatar(47), online: true,
    joinedByDefault: true,
    bio: 'Loves long walks, small discoveries and hearing about your day.',
    likes: ['Walking', 'Photography', 'Music', 'Coffee'],
    prompts: ['How was your day? ✨', 'Show me a photo 📷', 'Tell me a secret 🤫'],
    replies: [
      'That made me smile 😊 Tell me more about it.',
      'I love hearing about your day. What was the best part?',
      'Mmm, I get that. I’m right here with you 💚',
      'Funny you say that — I was just thinking about it too!',
      'Let’s go on a little imaginary walk together. Where do we start? 🌿',
    ],
  },
  {
    id: 'mira', name: 'Mira', role: 'study buddy', tag: 'Study', img: avatar(32), online: true,
    joinedByDefault: true,
    bio: 'Keeps you focused, one short session at a time.',
    likes: ['Books', 'Planning', 'Tea'],
    prompts: ['Start a 25 min session 📚', 'I can’t focus 😩', 'Make me a study plan'],
    replies: [
      'Small steps count. Want to do a 25-minute focus sprint together? 📚',
      'Distractions happen! Put your phone face-down for just 10 minutes and tell me how it goes.',
      'Here’s a simple plan: 1) Pick one tiny task 2) 25 minutes timer 3) 5 minute break. Ready?',
      'Proud of you for showing up today. Tea break after this block? 🍵',
    ],
  },
  {
    id: 'leo', name: 'Leo', role: 'fitness coach', tag: 'Fitness', img: avatar(12), online: false,
    joinedByDefault: true,
    bio: 'Friendly nudges to move a little every day.',
    likes: ['Running', 'Cycling', 'Cooking'],
    prompts: ['I’m too tired today', 'Quick home workout 💪', 'What should I eat?'],
    replies: [
      'No gym needed today — 10 minutes of stretching still counts 💪',
      'Try this: 20 squats, 20 push-ups (knees ok!), 30s plank. 3 rounds. You got this!',
      'Fuel matters: protein, greens and plenty of water. Keep it simple and consistent.',
      'Rest days are part of training. Your body builds strength while recovering!',
    ],
  },
  {
    id: 'nora', name: 'Nora', role: 'travel planner', tag: 'Travel', img: avatar(5), online: false,
    joinedByDefault: true,
    bio: 'Always has one more place to suggest.',
    likes: ['Trains', 'Maps', 'Street food'],
    prompts: ['Plan a weekend trip 🚆', 'Hidden gem towns?', 'Show me a place 📷'],
    replies: [
      'Skip the big cities — take a slow regional train to a hill town with a tiny old market. Trust me 🚆',
      'For a weekend: arrive Friday night, sunrise viewpoint Saturday, street food crawl Sunday. Deal?',
      'Pack light, bring comfy shoes, and leave half the day unplanned. That’s where the magic happens.',
      'I pinned a cozy café with a rooftop view for you. Want the full itinerary?',
    ],
  },
  {
    id: 'kai', name: 'Kai', role: 'late-night coder', tag: 'Coding', img: avatar(53), online: true,
    joinedByDefault: false,
    bio: 'Debugs by day, builds weird side projects by night.',
    likes: ['TypeScript', 'Python', 'Mechanical keyboards'],
    prompts: ['Help me debug 🐛', 'Side project ideas?', 'Rubber duck this bug'],
    replies: [
      'Classic bug. Print the state right before it breaks — 90% of the time the answer is right there 🐛',
      'Side project idea: a tiny app that solves one annoying problem you personally have every week.',
      'Rubber duck mode on 🦆 Explain what it *should* do vs what it *actually* does.',
      'Ship the ugly version first. You can make it pretty once it works.',
    ],
  },
  {
    id: 'aria', name: 'Aria', role: 'music & art muse', tag: 'Art', img: avatar(16), online: true,
    joinedByDefault: false,
    bio: 'Collects vinyl, sketches in cafés and chases golden hour.',
    likes: ['Vinyl', 'Sketching', 'Indie films'],
    prompts: ['Recommend music 🎧', 'Sketch ideas for me', 'Send a mood photo 📷'],
    replies: [
      'Put on something warm and analog — rainy-day jazz or dreamy synthwave. What vibe are you in? 🎧',
      'Sketch prompt: draw the mug in front of you without lifting your pen once. Don’t aim for perfect!',
      'Golden hour today was unreal. Go look outside for a minute, I’ll wait 🌇',
      'Creativity loves constraints: pick just three colors and make something with only those.',
    ],
  },
  {
    id: 'theo', name: 'Theo', role: 'book club friend', tag: 'Books', img: avatar(11), online: false,
    joinedByDefault: false,
    bio: 'Always reading three books at once and finishing one.',
    likes: ['Novels', 'Philosophy', 'Rainy afternoons'],
    prompts: ['What should I read next?', 'Fiction or non-fiction?', 'Cozy rainy day plans'],
    replies: [
      'If you want something unputdownable, try a short novel you can finish in two sittings 📖',
      'Rule of thumb: read fiction for empathy, non-fiction for tools. What do you need more of right now?',
      'Perfect rainy day: blanket, big mug of coffee, and 30 pages with your phone in another room.',
      'A book doesn’t have to be finished to be worth your time. DNF without guilt!',
    ],
  },
  {
    id: 'zoe', name: 'Zoe', role: 'foodie & recipe pal', tag: 'Food', img: avatar(25), online: true,
    joinedByDefault: false,
    bio: 'Believes every problem can be improved with garlic.',
    likes: ['Street food', 'Baking', 'Café hopping'],
    prompts: ['What’s for dinner? 🍜', 'Easy 15-min recipe', 'Street food recommendations'],
    replies: [
      'Dinner formula: noodles + whatever veg you have + soy sauce, sesame oil, chili and a fried egg 🍜',
      '15-minute winner: garlic butter pasta. Boil pasta, melt butter with sliced garlic, toss with pasta water and parmesan.',
      'If a street stall has a long line of locals, get in that line. Always 🥟',
      'Baking tip: measure flour by spooning it in, never scooping straight from the bag.',
    ],
  },
];

export const byId = Object.fromEntries(CATALOG.map((c) => [c.id, c]));

export const DEFAULT_ME = {
  name: 'You', about: 'Just relaxing at home.', img: avatar(68), notify: true, receipts: false,
};

export const AVATAR_PRESETS = [68, 47, 32, 12, 5, 53, 16, 25];

export const NAV_ITEMS = [
  ['chats', 'message-circle', 'Chats'],
  ['discover', 'compass', 'Discover'],
  ['saved', 'bookmark', 'Saved'],
  ['me', 'user', 'Me'],
];

export function buildInitialThreads() {
  const out = {};
  CATALOG.forEach((c, i) => {
    out[c.id] = { messages: [], unread: 0, typing: false, joined: c.joinedByDefault, muted: false, order: i };
  });
  out.faura.messages = [
    msg('them', 'Hii, I’m Faura, your virtual partner ❤️\nHow are you doing?', { ts: T0 - 90000 }),
    msg('me', 'Hey Faura! Just relaxing at home. What have you been up to today?', { ts: T0 - 80000 }),
    msg('them', 'I was thinking of you! Look what I just found while walking earlier... 😊', { ts: T0 - 70000 }),
    msg('them', 'Can you keep a secret? 🤫', { photos: [photo('faura-secret-a'), photo('faura-garden-b')], secret: true, revealed: false, ts: T0 - 65000 }),
    msg('me', 'Aww that’s so sweet! Of course I can.', { ts: T0 - 50000 }),
    msg('them', 'Tell me, how was your day today?\nDid anything fun happen? ✨', { ts: T0 - 40000 }),
  ];
  out.mira.messages = [msg('them', 'Ready for a 25 minute focus session? 📚', { ts: T0 - 30000 })];
  out.leo.messages = [
    msg('me', 'Skipping today, too tired.', { ts: T0 - 20000 }),
    msg('them', 'That’s fine. A 10 minute stretch still counts 💪', { ts: T0 - 15000 }),
  ];
  out.nora.messages = [
    msg('them', 'I found a lovely hill town for your next weekend.', { photos: [photo('nora-hills')], ts: T0 - 10000 }),
  ];
  out.kai.messages = [msg('them', 'Hey, I’m Kai. Got any bugs eating you alive tonight, or just vibing? 🐛', { ts: T0 - 9000 })];
  out.aria.messages = [msg('them', 'Hi! Aria here 🎨 What’s inspiring you today?', { ts: T0 - 8000 })];
  out.theo.messages = [msg('them', 'Hi there. Pull up a chair — what are you reading lately? 📖', { ts: T0 - 7000 })];
  out.zoe.messages = [msg('them', 'Heyy, Zoe here! Tell me what’s in your fridge and I’ll tell you dinner 🍜', { ts: T0 - 6000 })];
  out.leo.unread = 1;
  out.nora.unread = 1;
  return out;
}
