/** What a couple can choose for their invitation besides the design. */

export const invitationLanguages = ['id', 'en'] as const;
export type InvitationLanguage = (typeof invitationLanguages)[number];

/** `own`: the fonts the design was drawn with. The others replace them in any design. */
export const fontSetIds = ['own', 'klasik', 'romantis', 'anggun', 'lembut'] as const;
export type FontSetId = (typeof fontSetIds)[number];

export type FontSet = {
  name: string;
  /** As Google Fonts asks for them */
  google: string;
  /** Large names and titles, running text, small capitals */
  head: string;
  body: string;
  caps: string;
  /** Letters of a script font are smaller than others at the same size: 1 is as large as the design asks for */
  scale: number;
  headStyle?: 'italic';
};

export const fontSets: Record<Exclude<FontSetId, 'own'>, FontSet> = {
  klasik: {
    name: 'Klasik', google: 'Pinyon+Script&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Jost:wght@300;400;500',
    head: '"Pinyon Script","Snell Roundhand",cursive', body: '"Cormorant Garamond",Garamond,serif', caps: 'Jost,"Century Gothic",sans-serif', scale: 1.1
  },
  romantis: {
    name: 'Romantis', google: 'Great+Vibes&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Montserrat:wght@400;500;600',
    head: '"Great Vibes","Snell Roundhand",cursive', body: '"Cormorant Garamond",Garamond,serif', caps: 'Montserrat,system-ui,sans-serif', scale: 1.05
  },
  anggun: {
    name: 'Anggun', google: 'Cinzel:wght@400;500&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Jost:wght@300;400;500',
    head: 'Cinzel,"Trajan Pro",serif', body: '"Cormorant Garamond",Garamond,serif', caps: 'Jost,"Century Gothic",sans-serif', scale: 0.74
  },
  lembut: {
    name: 'Lembut', google: 'Cormorant+Garamond:ital,wght@0,400;0,500;1,400;1,500&family=Jost:wght@300;400;500',
    head: '"Cormorant Garamond",Garamond,serif', body: 'Jost,"Century Gothic",sans-serif', caps: 'Jost,"Century Gothic",sans-serif', scale: 0.95, headStyle: 'italic'
  }
};

/** Melodies played by the page itself (public/invitations/music.js): old ones without copyright, and our own. */
export const tuneIds = ['canon', 'ode', 'greensleeves', 'brahms', 'senja', 'embun'] as const;
export type TuneId = (typeof tuneIds)[number];
export const tunes: Record<TuneId, string> = {
  canon: 'Canon in D (Pachelbel)', ode: 'Ode to Joy (Beethoven)', greensleeves: 'Greensleeves', brahms: 'Wiegenlied (Brahms)', senja: 'Senja (Vanaila)', embun: 'Embun (Vanaila)'
};

/** A couple's own song: one MP3. A larger file, or another kind such as M4A, is made into one on their device. */
export const songMb = 6;
export const songSourceMb = 60;

/** Photos a guest sends to the album. The number for the whole album is `album` in invitation-plans.ts. */
export const albumPhotosPerGuest = 5;
export const albumPhotoMb = 1;

/** strip: three photos below each other; polaroid: one photo in the frame of the design; own: a picture made earlier and sent later */
export const albumKinds = ['strip', 'polaroid', 'own'] as const;
export type AlbumKind = (typeof albumKinds)[number];
