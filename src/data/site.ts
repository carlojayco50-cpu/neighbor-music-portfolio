// Track titles and release dates listed on the public SoundCloud profile.
export const musicTracks = [
  { title: 'iiaaieaaa', released: '10 Sep 2023', href: 'https://soundcloud.com/neighbor03/iiaaieaaa' },
  { title: 'Hurt', released: '28 Oct 2022', href: 'https://soundcloud.com/neighbor03/hurt-nebor' },
  { title: 'Kasi (re-record)', released: '24 Oct 2022', href: 'https://soundcloud.com/neighbor03/kasi-nebor-re-record1' },
  { title: 'Yellow Shell', released: '27 Aug 2022', href: 'https://soundcloud.com/neighbor03/yellow-shell-neighbor' },
  { title: 'Forever', released: '31 Mar 2022', href: 'https://soundcloud.com/neighbor03/forever' },
  { title: 'Stuck', released: '26 Jan 2022', href: 'https://soundcloud.com/neighbor03/stuck-neighbor' },
  { title: 'Colors', released: '22 Oct 2021', href: 'https://soundcloud.com/neighbor03/colors-neighbor' },
  { title: 'Dream Of Mine', released: '22 Oct 2021', href: 'https://soundcloud.com/neighbor03/dream-of-mine-neighbor' },
  { title: 'Impossible', released: '22 Oct 2021', href: 'https://soundcloud.com/neighbor03/impossible-neighbor' },
  { title: 'This Time', released: '22 Oct 2021', href: 'https://soundcloud.com/neighbor03/this-time-neighbor' },
]

const songStories: Record<string, string[]> = {
  iiaaieaaa: [
    'This song came from a place of pure exhaustion, the kind you feel when you keep giving everything to people who never give it back. It is about overthinking every step, swallowing your pride just to keep the peace, and carrying pain that was constantly brushed aside until you started questioning your own worth.',
    'After spending so long stuck in mind games and wondering if you would ever be enough for someone to fight for, the song shifts to the quiet relief of finally meeting the right person. With them, all the past hurt and confusion just fade away, replaced by a love you no longer have to second-guess.',
  ],
  hurt: [
    'This song is about the quiet desperation of trying to hold on to someone who has already walked away. It tells the story of someone willing to sing every song, crack every joke, and swallow every lie just to earn one more smile or make them stay a little longer.',
    'Behind the lyrics is the painful realization of hurting yourself just to keep a memory alive, even when your friends are telling you it is time to let go. In the end, it captures that heavy, bittersweet moment of accepting the truth, watching them laugh with someone else while finally trying to move on.',
  ],
  kasi: [
    'This song is about loving someone quietly from afar, even when you know the feelings are not returned. It captures the ache of missing them in every quiet moment, getting lost in their laugh, and wishing they could somehow feel the love you have been keeping to yourself.',
    'At its heart, it is a promise to stay steady without asking for anything back. Even if being together only happens in your dreams, you choose to remain right where you are, holding on to a love that refuses to fade simply because they are the only one you pray for.',
  ],
  'yellow shell': [
    'This song captures the calm, overwhelming feeling of falling deeply for someone from the very first smile. It compares loving them to the quiet peace of ocean waves settling at nightfall, the kind of warmth that makes time slow down and makes you willing to risk everything all over again.',
    'Behind the lyrics is the bittersweet tension of keeping that devotion tucked safely inside, wanting to hold them close while aching over how far away they still feel. Even with the fear of loving too much or hiding your heart, it is a promise to stay and give them all your trust.',
  ],
  forever: [
    'This song is about the kind of love that makes you want to hold on to every single second with someone, so much that you do not even want to fall asleep and miss their smile. It captures the quiet ache of waiting through long days when they are away and feeling like time stands still without them.',
    'At its core, the lyrics are a sincere promise to love them through every season of life, long after your hair turns grey and even when the stars fade away. Even without knowing what the future holds, it is about choosing to start forever right now and giving them everything you have.',
  ],
  stuck: [
    'This song is about loving someone from a distance while watching them share the exact moments you wish were yours. It captures the quiet ache of seeing someone else hold their hand, give them flowers, and dance with them while you stand on the sidelines, wishing they could see how much you care.',
    'Even when the feelings are one-sided and painful to carry, there is no regret in falling for them. At its core, the song is a sincere confession that you would rather keep falling over and over without being loved back than ever let go of the hope of being stuck with them forever.',
  ],
  colors: [
    'This song is about questioning your own worth and feeling like a faded version of yourself until the right person walks into your life and brings all the brightness back. It captures the gratitude of having someone who lifts you up when you feel blue and paints over your old scars with vivid, unforgettable moments.',
    'Even if loving them endlessly sometimes feels like living in a dream, being around them makes you feel whole again. At its core, the song is a heartfelt plea for them to stay, knowing that every shade of happiness you feel is because they became your rainbow.',
  ],
  'dream of mine': [
    'This song captures the sweet, vivid daydreams of building a whole life with someone who does not even know you exist. From waking up with their smile on your mind to imagining simple, quiet moments like doing the dishes after supper and holding them close at night, it paints a picture of a future you wish was real.',
    'Behind the warmth of those imagined memories is the quiet heartbreak of waking up to the truth that they have never felt the same way. Even when it hurts to realize it is only in your head, you still find yourself closing your eyes and dreaming again just to see their smile one more time.',
  ],
  impossible: [
    'This song is about the shock and heartbreak of watching someone walk away after promising they loved you. It starts with the spark of wanting to stay by their side and fix whatever was keeping you apart, only to be met with the painful truth that their feelings have changed and they no longer want to fight for the relationship.',
    'At its core, the lyrics capture the stubborn ache of still wanting a real future together instead of living in a fantasy or watching them move on with someone new. Even when all you want is the two of you, the hardest part is accepting that being together now feels completely out of reach.',
  ],
  'this time': [
    'This song is about the bittersweet moment of saying goodbye to the people who shaped your life as everyone begins walking down different paths. Even if old jokes fade and shared memories grow distant with time, it holds on to the truth that the bond you built will always leave a mark on your heart.',
    'Rather than dwelling on the sadness of parting ways, the lyrics turn that farewell into a promise to grow. It is about making the most of today, never giving up on your dreams, and choosing to become better versions of yourselves, knowing that no matter how far apart you go, that connection stays with you.',
  ],
  'i got me': [
    'I wrote this song during the mornings when waking up felt heavier than going to sleep. It comes from that quiet exhaustion of putting on a bright face just so people won\'t ask questions, while secretly wishing someone would notice that I wasn\'t okay. There were so many moments I wanted to reach out and ask for a little bit of someone\'s time, only to talk myself out of it because I didn\'t want to feel like a burden.',
    'Looking back at these verses, they hold the weight of hiding everything behind a smile and feeling completely unseen. Writing this was my way of letting out the pain I couldn\'t say out loud, and eventually accepting a hard truth. Even when it feels like nobody is coming to check in or save me, I realized I still have to be there for myself.',
  ],
}

/** Liner notes for a song, matched by title; ignores "(re-record)" and "// Artist" suffixes. */
export function songStory(title: string): string[] | undefined {
  return songStories[title.split('//')[0].replace(/\(.*?\)/g, '').trim().toLowerCase()]
}
