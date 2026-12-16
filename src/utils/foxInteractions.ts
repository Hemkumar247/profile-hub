export type FoxAction = 'tickle' | 'poke' | 'pet' | 'treat' | 'pitch' | 'trick';

export type FoxMood =
  | 'curious'
  | 'laughing'
  | 'irritated'
  | 'loved'
  | 'munching'
  | 'proud'
  | 'dizzy';

export interface FoxInteractionState {
  mood: FoxMood;
  message: string;
  pokeStreak: number;
  likes: number;
  pitchIndex: number;
  interactionCount: number;
  lastAction: FoxAction | null;
}

export const RECRUITER_PITCHES: readonly string[] = [
  'Map Note #1: Sumithra built a SHA-256 blockchain agriculture tracker with ML crop yield forecasting!',
  'Map Note #2: She trained a Python + DistilBERT NLP system to analyze social media political sentiment.',
  'Map Note #3: WealthMate is her responsive personal finance tracker with Firebase Auth & Cloud Storage.',
  'Map Note #4: Infosys Springboard Intern (4 mos) specializing in Power BI & executive data visualization.',
  'Map Note #5: B.E. CSE at Rajalakshmi Institute of Technology (2023–2027) — open to SWE & Full-Stack roles!',
];

export const INITIAL_FOX_STATE: FoxInteractionState = {
  mood: 'curious',
  message: 'Stroke my ears, boop my nose, tickle my belly, or swipe me to spin!',
  pokeStreak: 0,
  likes: 12,
  pitchIndex: 0,
  interactionCount: 0,
  lastAction: null,
};

export function reduceFoxInteraction(
  state: FoxInteractionState,
  action: FoxAction,
): FoxInteractionState {
  const nextCount = state.interactionCount + 1;

  switch (action) {
    case 'tickle': {
      const laughLines = [
        'Hehe! That tickles! Almost dropped Sumithra’s portfolio map!',
        'Hahaha stop!! Okay, you have great energy — scroll down to see her projects!',
        'Bahaha! Careful, I might spill the Python & Firebase blueprints!',
      ];
      return {
        ...state,
        mood: 'laughing',
        message: laughLines[nextCount % laughLines.length],
        pokeStreak: 0,
        interactionCount: nextCount,
        lastAction: action,
      };
    }

    case 'poke': {
      const nextStreak = Math.min(3, state.pokeStreak + 1);
      const grumpyLines: Record<number, string> = {
        1: 'Hey! Watch the nose — I am guarding Sumithra’s portfolio!',
        2: 'Again?! One more poke and I am folding up this map!',
        3: 'Hmph!! Alright, interview Sumithra and I will forgive you!',
      };
      return {
        ...state,
        mood: 'irritated',
        message: grumpyLines[nextStreak],
        pokeStreak: nextStreak,
        interactionCount: nextCount,
        lastAction: action,
      };
    }

    case 'pet': {
      const loveLines = [
        'Aww, thank you! You just earned a gold star from Sumithra’s fox.',
        'So cozy! Did you know Sumithra loves turning ideas into real software?',
        'Best head-pats ever! Feel free to grab her resume PDF anytime.',
      ];
      return {
        ...state,
        mood: 'loved',
        message: loveLines[state.likes % loveLines.length],
        pokeStreak: 0,
        likes: state.likes + 1,
        interactionCount: nextCount,
        lastAction: action,
      };
    }

    case 'treat': {
      const treatLines = [
        'Crunch! Golden berry accepted — fueled up for full-stack coding!',
        'Yum! Almost as sweet as clean SQL queries and 60fps UI motion!',
        'Delicious! Thanks — now let me introduce you to Sumithra’s ML work.',
      ];
      return {
        ...state,
        mood: 'munching',
        message: treatLines[nextCount % treatLines.length],
        pokeStreak: 0,
        interactionCount: nextCount,
        lastAction: action,
      };
    }

    case 'pitch': {
      const line = RECRUITER_PITCHES[state.pitchIndex % RECRUITER_PITCHES.length];
      return {
        ...state,
        mood: 'proud',
        message: line,
        pokeStreak: 0,
        pitchIndex: (state.pitchIndex + 1) % RECRUITER_PITCHES.length,
        interactionCount: nextCount,
        lastAction: action,
      };
    }

    case 'trick': {
      return {
        ...state,
        mood: 'dizzy',
        message: 'Ta-da! Smooth 360° CSS physics — zero frame drops!',
        pokeStreak: 0,
        interactionCount: nextCount,
        lastAction: action,
      };
    }
  }
}
