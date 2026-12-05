// Words, names and looks. Change these freely; no game rules live here.

export const GROUP = 'david hasslehof';   // the WhatsApp group's own spelling, used on the title screen
export const SIGN = `Made for the ${GROUP} WhatsApp group, Christmas 2026`;

// Cameo looks are guesses: only names were given (5 Dec 2026).
export const CAMEOS = {
  chris: { name: 'Chris', skin: '#f2c29b', hair: '#6b4a2b', style: 'short', shirt: '#ffffff', extra: 'flag' },
  tim:   { name: 'Tim',   skin: '#f5cfae', hair: '#c9a15a', style: 'messy', shirt: '#3a8fd6' },
  nick:  { name: 'Nick',  skin: '#e8b48f', hair: '#2b2b2b', style: 'bald',  shirt: '#e8e8e8', extra: 'cap' },
  andy:  { name: 'Andy',  skin: '#f0c4a0', hair: '#8a5a32', style: 'beard', shirt: '#2e7d4f' },
  jen:   { name: 'Jen',   skin: '#f6d2b5', hair: '#b8562b', style: 'long',  shirt: '#d63a8a' },
  beef:  { name: 'Beef',  skin: '#efc19c', hair: '#4a3324', style: 'short', shirt: '#222222', extra: 'glasses' },
};

// Shown on the secret screen after gold in all five. A placeholder: rewrite it for the group.
export const AWARD = {
  title: 'Lifetime Achievement Award',
  text: 'For services to slow-motion running, drunk eating and being huge in Germany. You did not hassle the Hoff. Merry Christmas, you absolute legends.',
  from: 'Love, Beef',
};

const pick = (list, r = Math.random) => list[Math.floor(r() * list.length)];
export { pick };

// Said by the Hoff on any game's fail screen when the game has nothing better.
export const HOFF_FAIL = [
  "I'm not angry. I'm just disappointed. And slightly drunk.",
  "Germany would have clapped.",
  "That was so bad they'll make it a Christmas special.",
  "I've had better performances from my stunt double. He's dead.",
  "Don't hassle me. Hassle yourself. In the mirror. Loser.",
];

export const LINES = {
  burger: {
    play: [
      "This is the best meal I've had since breakfast. Which was vodka.",
      "Somebody get this on camera. No wait. Don't.",
      "The floor is my table now.",
      "I'm not drunk, the room is just doing slow-mo.",
      "Nick, you beautiful burger man.",
      "Ketchup in the hair is a look. In Germany.",
      "Who moved my face?",
    ],
    cameo: [
      ['chris', "In my day celebrities ate on chairs."],
      ['chris', "This is what happens when you let Europeans run things."],
      ['nick', "Another one coming up, Hoff. Extra onions, like your breath."],
      ['nick', "That's your fourth. I'm putting the price up."],
    ],
    fail: [
      "Face down in a cheeseburger. Just like the Emmys.",
      "Nick filmed it. It's already on the group.",
      "Pronounced dead at the scene. Of the burger.",
    ],
  },
  car: {
    play: [
      "B.E.E.F., can you go faster? — I can. I won't.",
      "Nobody does crime like a man in a leather jacket.",
      "Is that a red light? I only see red lights on my car.",
      "Michael Knight? Never heard of him. I'm Michael Night-Out.",
    ],
    cameo: [
      ['beef', "I have a doctorate in quantum navigation and you use me for Greggs runs."],
      ['beef', "Turbo boost is a myth. Like your career."],
      ['beef', "Pedestrian detected. Shall I not brake?"],
      ['beef', "I calculate a 97% chance you've been drinking."],
      ['chris', "Get back to your own lane! This is a BRITISH road!"],
      ['chris', "I didn't vote for roundabouts."],
    ],
    splat: [
      "Fan flattened.", "Autograph declined.", "That's a no-claims gone.", "Organ donor sorted.", "He'll buff out.",
    ],
    fail: [
      "B.E.E.F.: I told you so. I have it recorded.",
      "Insurance says this one's an act of Hoff.",
      "Bits of him were found three counties away.",
    ],
  },
  beach: {
    play: [
      "Slow motion is the only speed I know.",
      "Hold on Tim! Let me finish posing!",
      "My shorts are a size too small. On purpose.",
      "Tim, stop drowning, it's embarrassing.",
      "These pecs don't oil themselves.",
    ],
    cameo: [
      ['tim', "HELP! Not again!"],
      ['tim', "I can swim, I just like the attention."],
      ['chris', "Bloody foreigners. Taking all the sea."],
      ['chris', "Should have gone to Skegness."],
    ],
    fail: [
      "The shark said Tim tasted of lager and regret.",
      "Tim's Speedos washed up in Clacton.",
      "They found most of Tim. Most.",
    ],
  },
  wall: {
    play: [
      "I'm looking for freedom! And a toilet!",
      "Tear down this wall! Actually leave this bit, I'm standing on it.",
      "My jacket uses more power than East Germany.",
      "One more song and then reunification.",
      "Ich bin ein Hasselhoffer!",
    ],
    cameo: [
      ['jen', "HOFF! ICH LIEBE DICH!"],
      ['jen', "Sign my face! Sign it!"],
      ['chris', "Build it back! BUILD IT BACK!"],
      ['chris', "This is why we left the EU."],
    ],
    miss: ["Bratwurst incoming!", "Boo!", "Someone threw a cabbage.", "Get off!"],
    fail: [
      "Booed off the Wall. He fell into 1990.",
      "The border guards shot the jacket. It was asking for it.",
      "Chris built the wall back himself, just to keep you out.",
    ],
  },
  walk: {
    play: [
      "Left leg. Other left leg.",
      "I've walked on the Berlin Wall. This pavement is harder.",
      "Who put the floor so close to my face?",
      "Slow motion. I'm doing it on purpose.",
      "Forty metres. I've swum further for less.",
    ],
    cameo: [
      ['nick', "Come on Hoff, the grill's still hot! Ish."],
      ['nick', "I close in a minute. I will not wait."],
      ['andy', "You've left your dignity on the bar, Hoff!"],
      ['chris', "Mmmf. Bloody... Brussels... zzz."],
    ],
    fail: [
      "Face first on the pavement. Nick filmed it.",
      "He lost three teeth and the pint. The pint hurt more.",
      "So close to the burger. So far from upright.",
    ],
    win: [
      "He made it. Nick handed over the burger. The Hoff cried.",
      "Forty metres, one burger, zero dignity.",
    ],
  },
  cross: {
    play: [
      "Why did the Hoff cross the road? Because the pub was on the other side.",
      "Green Cross Code? Never heard of him.",
      "I've crossed the Berlin Wall. I can cross the A38.",
      "One more. Then home. Then one more.",
      "Is the road moving or is it me?",
      "Somebody hold my hair.",
    ],
    cameo: [
      ['andy', "Last orders, Hoff! Unless you're paying."],
      ['andy', "Same again? You look terrible. Same again."],
      ['chris', "Get off the road, you foreign layabout!"],
      ['chris', "In my day drunks walked on the PAVEMENT."],
      ['nick', "Mind the van! Burgers are hot, so am I!"],
      ['beef', "B.E.E.F. here. I am legally obliged to brake. I am choosing not to."],
      ['tim', "Out of the way! Six miles an hour of pure fury!"],
      ['jen', "HOFF! COME HERE! I JUST WANT A LOCK OF HAIR!"],
    ],
    splat: ["Roadkill.", "Flattened.", "He's now a speed bump.", "Hit and Hoff.", "Spread thinner than Nick's butter."],
    drown: ["Glug.", "He's sleeping with the pedalos.", "Not even Baywatch can save him now.", "Swept away. Like his career."],
    hug: ["Jen got him. He may never escape.", "Smothered with love. Fatally."],
    late: ["Passed out in the road. Classic.", "Fell asleep mid-crossing."],
    fail: [
      "The Hoff never made it home. The pub put up a plaque.",
      "Cause of death: lager and a lack of road sense.",
      "Andy is keeping his tab open, out of respect.",
    ],
  },
};

export const SHARE = (game, score, medal) =>
  `I got ${score} on ${game}${medal ? ` (${medal})` : ''}. Don't hassle me. \u{1F576}️`;

// One per drink, shown when it kicks in. The effect is described in brackets.
export const DRINKS = [
  'Pint 1: left and right have swapped',
  'Pint 2: seeing double (the faint cars are not real)',
  'Pint 3: your legs have a mind of their own',
  'Pint 4: up and down have swapped too',
  'Pint 5: blackouts, and the traffic speeds up',
  'Pint 6: you are a hero. A dying hero',
];
