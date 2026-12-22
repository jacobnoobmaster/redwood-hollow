// Central game definitions: regions, paths, items, goals, shop, NPCs, dialogues.

export const WORLD_RADIUS = 195;

export const REGIONS = [
  { id: 'A', name: 'Trailhead Glade', x: 0, z: 0, r: 34, spawn: [0, 10] },
  { id: 'B', name: "Outlaw's Hollow", x: -70, z: -50, r: 31, spawn: [-66, -42] },
  { id: 'C', name: 'Whispering Trail', x: 64, z: -68, r: 28, spawn: [42, -36] },
  { id: 'D', name: 'Lantern Hollow', x: 45, z: -150, r: 30, spawn: [45, -135] },
  { id: 'E', name: 'Moonlit Cave', x: 45, z: -195, r: 28, spawn: [45, -182] },
  { id: 'F', name: 'Fairy Ring Clearing', x: -120, z: -140, r: 34, spawn: [-110, -130] },
  { id: 'G', name: 'Ancient Grove', x: -40, z: -250, r: 38, spawn: [-52, -236] },
];

// Winding woodland rivers (carved into terrain + animated flowing water + water footsteps)
export const RIVERS = [
  {
    id: 'ravine',
    name: 'Ravine River',
    halfWidth: 5.8,
    depth: 3.4,
    points: [
      [-175, -62], [-135, -76], [-94, -94], [-54, -116],
      [-20, -144], [-4, -178], [-10, -214], [18, -264],
    ],
  },
  {
    id: 'brook',
    name: 'Trailhead Brook',
    halfWidth: 3.8,
    depth: 1.5,
    points: [
      [-38, 42], [4, 34], [36, 18], [64, -4],
      [102, -38], [126, -86], [138, -142],
    ],
  },
];

// Walk-through fallen redwood hollow logs framing each region entrance
export const HOLLOW_LOG_ENTRANCES = [
  { name: 'Camp Log',    x: -36,  z: -27,  tx: -54,  tz: -40,  length: 11.0, radius: 3.7 },
  { name: 'Trail Log',   x: 40,   z: -33,  tx: 56,   tz: -54,  length: 10.5, radius: 3.6 },
  { name: 'Lantern Log', x: 61,   z: -137, tx: 45,   tz: -142, length: 10.5, radius: 3.6 },
  { name: 'Fairy Log',   x: -109, z: -120, tx: -120, tz: -140, length: 10.5, radius: 3.7 },
  { name: 'Grove Log',   x: -69,  z: -219, tx: -48,  tz: -242, length: 12.0, radius: 4.0 },
];

// Paths are polylines [x, z] connecting clearings (flattened + dirt/stone tiles)
export const PATHS = [
  // A -> B (Outlaw's Hollow)
  [[0, 14], [0, 0], [-14, -12], [-34, -26], [-54, -40], [-70, -50]],
  // A -> C (through G1 briar gate at 30, -20)
  [[0, 0], [16, -10], [30, -20], [42, -36], [56, -54], [68, -74], [84, -96], [90, -110]],
  // C -> D (through G2 stone door around (68, -130))
  [[90, -110], [76, -126], [62, -136], [45, -142], [45, -162], [45, -172]],
  // D -> E (cave archway at (45, -172))
  [[45, -172], [45, -184], [45, -198]],
  // B -> F (across ravine bridge G4 at (-94, -94))
  [[-70, -50], [-82, -72], [-94, -94], [-108, -118], [-120, -140]],
  // F -> G (through fairy gate G5 at (-88, -192))
  [[-120, -140], [-108, -166], [-92, -188], [-70, -218], [-48, -242], [-40, -250]],
];

export const ITEM_DEFS = [
  {
    id: 'acorn',
    name: 'Dewdrop Acorn',
    value: 10,
    total: 40,
    color: '#c9893d',
    rarity: 'Common',
    location: 'Clearings & stone paths across the woods',
    alwaysVisible: true,
    learnedFrom: 'Moss-Cloak Ranger',
    desc: 'Warm oak keepsakes glistening with morning dew. Spend them at Barnaby’s stall or on forest restorations.',
  },
  {
    id: 'feather',
    name: "Outlaw's Feather",
    value: 15,
    total: 12,
    color: '#c44b3b',
    rarity: 'Uncommon',
    location: 'Outlaw’s Hollow, Trailhead & woodland paths',
    alwaysVisible: true,
    learnedFrom: 'Moss-Cloak Ranger',
    desc: 'Crimson felt plumes dropped by the merry folk of Outlaw’s Hollow when they leap between branches.',
  },
  {
    id: 'pinecone',
    name: 'Echoing Pine-Cone',
    value: 20,
    total: 10,
    color: '#8f6038',
    rarity: 'Uncommon',
    location: 'Beside ancient trunks (chime when near)',
    alwaysVisible: false,
    learnedFrom: 'Dew-Song Bard',
    desc: 'Paper-scaled cones that hum softly whenever an explorer steps near. Listen for their chime!',
  },
  {
    id: 'thimble',
    name: 'Pixie Thimble',
    value: 25,
    total: 6,
    color: '#cbd3dc',
    rarity: 'Rare',
    location: 'Fairy Ring Clearing, Camp & Lantern Hollow',
    alwaysVisible: false,
    learnedFrom: 'Star-Dust Dryad',
    desc: 'Tiny silver keepsakes sewn from bottle foil and fairy patience. Needed to awaken the Fairy Ring.',
  },
  {
    id: 'moss',
    name: 'Moonlit Moss-Clump',
    value: 30,
    total: 8,
    color: '#6ce2c5',
    rarity: 'Rare',
    location: '5 in Moonlit Cave, 3 beneath forest boughs',
    alwaysVisible: false,
    learnedFrom: 'Reed-Pipe Watcher',
    desc: 'Soft tufts of glowing teal felt that only bloom under cave stone and deep twilight boughs.',
  },
  {
    id: 'compass',
    name: 'Lost Compass Charm',
    value: 50,
    total: 1,
    color: '#e6b23c',
    rarity: 'Legendary',
    location: 'Inside a hollow log on the Whispering Trail',
    alwaysVisible: false,
    learnedFrom: 'Hollow-Log Tinker',
    desc: 'A tiny brass button compass tucked inside a hollow log along the Whispering Trail. Reveals learned items on the map.',
  },
];

export const GOAL_DEFS = [
  {
    id: 'whispering_chain',
    name: 'Whispering Trail Chains',
    value: 40,
    kind: 'award',
    location: 'Whispering Trail',
    rewardText: 'Awards +40 Acorns & opens the stone door to Lantern Hollow (G2).',
    desc: 'Touch the five rune stones on the Whispering Trail in order (1 to 5) to open the path to Lantern Hollow.',
  },
  {
    id: 'lantern_lightup',
    name: 'Lantern-to-Lantern Light-Up',
    value: 60,
    kind: 'award',
    location: 'Lantern Hollow',
    reqKey: 'ink',
    reqKeyName: 'Lantern Ink',
    rewardText: 'Awards +60 Acorns & clears the archway mist into Moonlit Cave (G3).',
    desc: 'Use Lantern Ink to kindle all six hanging lanterns leading up to the mossy cave archway.',
  },
  {
    id: 'camp_upgrade',
    name: "Outlaw's Hollow Camp Upgrades",
    value: 100,
    kind: 'cost',
    location: "Outlaw's Hollow",
    rewardText: 'Spruces up the camp & rebuilds the ravine rope bridge to Fairy Ring (G4).',
    desc: 'Spend 100 Acorn Points at Outlaw’s Hollow to deck out the camp and let the Tinker rebuild the ravine bridge.',
  },
  {
    id: 'fairy_ring',
    name: 'Fairy Ring Awakening',
    value: 120,
    kind: 'cost',
    location: 'Fairy Ring Clearing',
    reqMoss: 3,
    reqThimble: 3,
    rewardText: 'Unlocks the woven root gate leading north to the Ancient Grove (G5).',
    desc: 'Spend 120 Acorn Points with 3 Moonlit Moss-Clumps and 3 Pixie Thimbles collected to open the Ancient Grove.',
  },
  {
    id: 'grove_restoration',
    name: 'Grove Restoration',
    value: 250,
    kind: 'cost',
    location: 'Ancient Grove',
    rewardText: 'Awakens the Heart Redwood, blooms the entire forest & gathers every friend.',
    desc: 'Spend 250 Acorn Points at the Heart Redwood to awaken the entire woodland diorama.',
  },
];

export const SHOP_ITEMS = [
  {
    id: 'shears',
    name: 'Bramble Shears',
    cost: 40,
    desc: 'Snips right through the knotted paper briar thicket blocking the Whispering Trail.',
  },
  {
    id: 'ink',
    name: 'Lantern Ink',
    cost: 40,
    desc: 'Amber firefly ink for relighting the six hanging lanterns in Lantern Hollow.',
  },
  {
    id: 'map',
    name: 'Trail Map',
    cost: 20,
    desc: 'A hand-inked map on grocery-bag paper that clears the mist from your minimap.',
  },
];

export const NPC_DEFS = [
  {
    id: 'moss-cloak-ranger',
    name: 'Moss-Cloak Ranger',
    role: 'Trailhead Warden',
    homeRegion: 'Trailhead Glade',
    teaches: "Dewdrop Acorn & Outlaw's Feather",
    x: -7,
    z: 2,
    pitch: 240,
    color: '#4e7743',
    accent: '#c9893d',
    blurb: 'Watches the trailhead glade in a shaggy cloak of glued-on moss.',
    dialogue(s) {
      if (s.flags.groveRestored) {
        return {
          start: {
            text: "Look at the glade now—every paper fern glowing like midsummer. You kept the promise of this little wood.",
            choices: [{ label: 'Thank you, Ranger.', next: null }],
          },
        };
      }
      if (!s.learned.acorn) {
        return {
          start: {
            text: "Easy boots, traveler! Those golden baubles by the stones are Dewdrop Acorns—and those crimson plumes are Outlaw's Feathers.",
            next: 'two',
          },
          two: {
            text: "I've penciled both into your field book. Gather plenty, visit Barnaby west in Outlaw's Hollow, and mind the briars east.",
            action: { type: 'learnMany', items: ['acorn', 'feather'] },
            choices: [{ label: 'I will keep my eyes open!', next: null }],
          },
        };
      }
      return {
        start: {
          text: "West leads to Outlaw's Hollow where Barnaby keeps his cardboard stall. Once you buy Bramble Shears, head east to snip the briars.",
          choices: [{ label: 'Got it!', next: null }],
        },
      };
    },
  },
  {
    id: 'hollow-log-tinker',
    name: 'Hollow-Log Tinker',
    role: 'Camp Builder',
    homeRegion: "Outlaw's Hollow",
    teaches: 'Lost Compass Charm & Bridge Repair',
    x: -64,
    z: -48,
    pitch: 300,
    color: '#9e6b3f',
    accent: '#68a2b3',
    blurb: 'Carries a hollow-log backpack stuffed with brass brads, twine, and tiny gears.',
    dialogue(s) {
      if (!s.learned.compass) {
        return {
          start: {
            text: "Ha! A fresh stitch-coat! Say, I dropped my Lost Compass Charm inside a hollow log along the Whispering Trail east of the glade.",
            next: 'two',
          },
          two: {
            text: "Keep it if you find it—it'll mark learned treasures right on your map. Oh, and save 100 Acorns for the camp signpost if you want the ravine bridge mended!",
            action: { type: 'learn', item: 'compass' },
            choices: [{ label: "I'll check that hollow log.", next: null }],
          },
        };
      }
      if (!s.goals.camp_upgrade) {
        return {
          start: {
            text: "That broken rope bridge north of camp needs fresh twine and cardboard planks. Touch the Camp Signpost by the fire when you've saved 100 Acorns.",
            choices: [{ label: 'Will do!', next: null }],
          },
        };
      }
      return {
        start: {
          text: "Fine bridge, eh? Not a single loose staple! Head northwest across the ravine to find the Fairy Ring.",
          choices: [{ label: 'Nice work, Tinker.', next: null }],
        },
      };
    },
  },
  {
    id: 'dew-song-bard',
    name: 'Dew-Song Bard',
    role: 'Camp Musician',
    homeRegion: "Outlaw's Hollow",
    teaches: 'Echoing Pine-Cone',
    x: -76,
    z: -46,
    pitch: 420,
    color: '#8f4f3c',
    accent: '#e8bd4c',
    blurb: 'Strums a walnut-shell lute and listens for echoing pine-cones.',
    dialogue(s) {
      if (!s.learned.pinecone) {
        return {
          start: {
            text: "Shh—hear that tinny hum on the breeze? Echoing Pine-Cones hide near the old trunks, shy as mice until someone knows their song.",
            next: 'two',
          },
          two: {
            text: "Let me hum the chord into your book. Now they'll peek out and chime softly whenever you wander within a few paces!",
            action: { type: 'learn', item: 'pinecone' },
            choices: [{ label: 'What a lovely tune.', next: null }],
          },
        };
      }
      return {
        start: {
          text: "Every pine-cone sings a little warmer when you collect it. Together they sound like a whole music box!",
          choices: [{ label: 'Keep playing!', next: null }],
        },
      };
    },
  },
  {
    id: 'briar-path-scout',
    name: 'Briar-Path Scout',
    role: 'Trail Guide',
    homeRegion: 'Whispering Trail',
    teaches: 'Whispering Trail Rune Puzzle',
    x: 46,
    z: -38,
    pitch: 360,
    color: '#5f7b44',
    accent: '#b84a39',
    blurb: 'Maps shortcuts through the Whispering Trail with a rolled paper chart.',
    dialogue(s) {
      if (!s.goals.whispering_chain) {
        return {
          start: {
            text: "Well snipped! You made it past the briars. See those five standing stones winding uphill to the north?",
            next: 'two',
          },
          two: {
            text: "Each stone glows with one to five carved dots. Touch them in ascending order—1, 2, 3, 4, 5—and the stone door to Lantern Hollow will rumble open.",
            choices: [{ label: 'Count the dots in order!', next: null }],
          },
        };
      }
      return {
        start: {
          text: "You woke the trail's whisper! Lantern Hollow waits just past the stone door north of here. Look for a fallen hollow log nearby too.",
          choices: [{ label: 'Thanks, Scout!', next: null }],
        },
      };
    },
  },
  {
    id: 'lantern-keeper-elder',
    name: 'Lantern-Keeper Elder',
    role: 'Archway Keeper',
    homeRegion: 'Lantern Hollow',
    teaches: 'Lantern-to-Lantern Light-Up',
    x: 37,
    z: -146,
    pitch: 185,
    color: '#735840',
    accent: '#f0a63a',
    blurb: 'Tends the paper lanterns swaying above the mossy cave archway.',
    dialogue(s) {
      if (!s.goals.lantern_lightup) {
        const hasInk = s.keys.ink;
        return {
          start: {
            text: hasInk
              ? "Ah, I smell amber Lantern Ink on your satchel! Six hanging lanterns line this stone walk up to the mossy archway."
              : "The mist inside the cave archway won't budge in the dark. You'll need Lantern Ink from Barnaby's stall in Outlaw's Hollow first.",
            next: hasInk ? 'two' : null,
          },
          two: {
            text: "Step beneath each unlit lantern and press E to kindle its flame. Light all six, and the archway mist will part like stage curtains!",
            choices: [{ label: "I'll light the way.", next: null }],
          },
        };
      }
      return {
        start: {
          text: "Warm as a hearth now, isn't it? Step under the archway into the Moonlit Cave—mind the quiet Watcher by the pool.",
          choices: [{ label: 'Thank you, Elder.', next: null }],
        },
      };
    },
  },
  {
    id: 'reed-pipe-watcher',
    name: 'Reed-Pipe Watcher',
    role: 'Cave Musician',
    homeRegion: 'Moonlit Cave',
    teaches: 'Moonlit Moss-Clump',
    x: 37,
    z: -195,
    pitch: 280,
    color: '#3f6d73',
    accent: '#82e6cc',
    blurb: 'Guards the blue cave pool and knows where the glowing moss hides.',
    dialogue(s) {
      if (!s.learned.moss) {
        return {
          start: {
            text: "Soft steps near the water... the glowing tufts along these walls are Moonlit Moss-Clumps. Only those who listen can gather them.",
            next: 'two',
          },
          two: {
            text: "I've tucked a sketch into your book. Five clumps grow in this cave, and three more out beneath the forest boughs. They help wake the Fairy Ring.",
            action: { type: 'learn', item: 'moss' },
            choices: [{ label: 'They glow so gently.', next: null }],
          },
        };
      }
      return {
        start: {
          text: "If you catch sight of Briar-Mask across the pool, mind your manners. It speaks in knots, yet sometimes unties a secret.",
          choices: [{ label: 'I will listen closely.', next: null }],
        },
      };
    },
  },
  {
    id: 'star-dust-dryad',
    name: 'Star-Dust Dryad',
    role: 'Ring Keeper',
    homeRegion: 'Fairy Ring Clearing',
    teaches: 'Pixie Thimble & Fairy Ring',
    x: -127,
    z: -138,
    pitch: 460,
    color: '#3b7c74',
    accent: '#f2cf5b',
    blurb: 'Dusted in gold foil stars; tends the mushroom ring in the deep west.',
    dialogue(s) {
      if (!s.learned.thimble) {
        return {
          start: {
            text: "Welcome across the ravine, stitched one. Six tiny Pixie Thimbles fell from a fairy's sewing basket across the woods.",
            next: 'two',
          },
          two: {
            text: "Now your eyes are dusted with starlight—you'll see them glint! Bring 3 Thimbles, 3 Moonlit Moss-Clumps, and 120 Acorns to the Ring Signpost.",
            action: { type: 'learn', item: 'thimble' },
            choices: [{ label: 'I will gather them.', next: null }],
          },
        };
      }
      if (!s.goals.fairy_ring) {
        return {
          start: {
            text: `The Ring awaits: ${s.collected.moss}/3 Moss-Clumps, ${s.collected.thimble}/3 Pixie Thimbles, and ${s.wallet}/120 Acorns.`,
            choices: [{ label: 'Almost there!', next: null }],
          },
        };
      }
      return {
        start: {
          text: "The root gate stands open! Follow the path northeast into the Ancient Grove where the Heart Redwood dreams.",
          choices: [{ label: 'Thank you, Dryad.', next: null }],
        },
      };
    },
  },
  {
    id: 'whisper-tree-hermit',
    name: 'Whisper-Tree Hermit',
    role: 'Grove Elder',
    homeRegion: 'Ancient Grove',
    teaches: 'Grove Restoration',
    x: -31,
    z: -246,
    pitch: 170,
    color: '#6b664f',
    accent: '#9bd175',
    blurb: 'Sits with paper sparrows perched on bark-wrapped shoulders.',
    dialogue(s) {
      if (!s.goals.grove_restoration) {
        return {
          start: {
            text: "At last, small footsteps reach the Heart Redwood. Its paper roots have been waiting for someone gentle to remember its warmth.",
            next: 'two',
          },
          two: {
            text: "When you have saved 250 Acorn Points, offer them at the Redwood Signpost. Every corner of this forest will bloom at once.",
            choices: [{ label: 'I am ready.', next: null }],
          },
        };
      }
      return {
        start: {
          text: "Listen closely—the cardboard canopy remembers every stitch made in love. Thank you for coming home to Redwood Hollow.",
          choices: [{ label: 'It feels wonderful here.', next: null }],
        },
      };
    },
  },
];

// Major 3D character dialogue
export function barnabyDialogue(s) {
  return {
    start: {
      text: "Well butter my button-vest! Welcome to Barnaby's nook—cut straight from the finest Sunny Oat Crunch box. Fancy a browse of the bottle-cap trays?",
      choices: [
        { label: 'Show me your wares', action: { type: 'openShop' } },
        { label: 'Any trail advice?', next: 'tip' },
        { label: 'Just saying hello', next: null },
      ],
    },
    tip: {
      text: "Buy the Bramble Shears first so you can snip east into the Whispering Trail. Then grab Lantern Ink before you climb up to the mossy archway. Oh, and don't let Alderman Hoot talk your yarn ears off!",
      choices: [{ label: 'Open Shop', action: { type: 'openShop' } }, { label: 'Thanks, Barnaby!', next: null }],
    },
  };
}

export function getHootSpot(s) {
  if (s.flags.groveRestored) return { x: -46, z: -242, stage: 'grove' };
  if (s.goals.camp_upgrade) return { x: -88, z: -82, stage: 'bridge' };
  if (s.goals.whispering_chain) return { x: 52, z: -136, stage: 'lantern' };
  if (s.keys.shears) return { x: 24, z: -16, stage: 'g1' };
  return { x: 6, z: 3, stage: 'intro' };
}

export function hootDialogue(s) {
  const { stage } = getHootSpot(s);
  const lines = {
    intro:
      "Hoo-hoo! At long last, a freshly stitched explorer! Redwood Hollow is vast and folded of many layers. First, speak with the Moss-Cloak Ranger to learn of Dewdrop Acorns; then wander west to Outlaw's Hollow, where Barnaby trades tools from a cereal box.",
    g1:
      "Hoo-hoo! I see Bramble Shears tucked neatly at your belt! Snip the briar thicket right here to enter the Whispering Trail. Listen to the Briar-Path Scout, touch the five rune stones in order from one to five, and peer inside any hollow log you spy!",
    lantern:
      "Splendid work opening the stone door! This is Lantern Hollow, where the misty cave archway slumbers. If you carry Barnaby's Lantern Ink, kindle all six hanging lanterns along the stone path so the fog parts and reveals the Moonlit Cave.",
    bridge:
      "Hoo-hoo! The Tinker's mended rope bridge gleams like new twine! Cross northwest into the Fairy Ring Clearing, speak with the Star-Dust Dryad about Pixie Thimbles, and gather glowing moss from the cave before waking the Ancient Grove.",
    grove:
      "Hoo-hoo! Every paper leaf sings in golden light! I have perched upon a hundred mossy stones, yet never seen a diorama mended so tenderly. Thank you, little traveler!",
  };
  return {
    start: {
      text: lines[stage],
      next: 'repeat',
    },
    repeat: {
      text: 'Shall I repeat that?',
      choices: [
        { label: 'Yes, please', next: 'start' },
        { label: 'No, I heard you!', next: null },
      ],
    },
  };
}

export function getBriarMaskSpot(s) {
  if (s.flags.groveRestored) return { x: -34, z: -258, stage: 'grove' };
  if (s.goals.lantern_lightup) return { x: 52, z: -199, stage: 'cave' };
  return { x: 35, z: -14, stage: 'g1' };
}

export function briarMaskDialogue(s) {
  const { stage } = getBriarMaskSpot(s);
  if (stage === 'grove') {
    return {
      start: {
        text: "Clack-clack go my pipe-cleaner knees... the giant child's hands aren't packing us back in the shoebox tonight. You stitched us a longer dusk.",
        choices: [{ label: 'Stay warm, Briar-Mask.', next: null }],
      },
    };
  }
  if (stage === 'cave') {
    if (s.flags.riddleSolved) {
      return {
        start: {
          text: "A clever button-head keeps its promise. Look near the pool's edge—the extra glow belongs to the moon.",
          choices: [{ label: 'Farewell.', next: null }],
        },
      };
    }
    return {
      start: {
        text: "He-he... cardboard walls forget who cut them, little doll. Answer my riddle, and I'll wake a hidden tuft of moss beneath the water's rim:",
        next: 'q',
      },
      q: {
        text: "I have a spine, yet never ache. I hold whole woods, yet never breathe. You turn my leaves to hear me speak. What am I?",
        choices: [
          { label: 'A storybook', next: 'right' },
          { label: 'A pinecone', next: 'wrong' },
          { label: 'A shadow', next: 'wrong' },
        ],
      },
      right: {
        text: "Click-clack! Clever stitch-work! Yes—a storybook, taped together in a sunlit bedroom. I've coaxed a bonus Moonlit Moss-Clump awake by the pool!",
        action: { type: 'solveRiddle' },
        choices: [{ label: 'Thank you!', next: null }],
      },
      wrong: {
        text: "Close enough to rustle the glue, not close enough to crack it! Come back when the pages whisper again.",
        choices: [{ label: "I'll think on it.", next: null }],
      },
    };
  }
  return {
    start: {
      text: "Peeking past the briars, little button-eyes? Every tree in this wood stands on a folded flap. Walk careful—the seams are listening.",
      choices: [{ label: 'Who are you?', next: 'who' }, { label: 'Leave it be', next: null }],
    },
    who: {
      text: "Just twisted wire and a painted face tied on with twine. Meet me inside the Moonlit Cave once the lanterns remember their fire.",
      choices: [{ label: 'See you there.', next: null }],
    },
  };
}
