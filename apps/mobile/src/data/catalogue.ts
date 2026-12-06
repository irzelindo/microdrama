import type { Episode, Scene, Series } from '../types/content';

const seriesId = 'tomorrow-has-my-voice';
function scene(id: string, title: string, setting: string, text: string, durationSeconds: number): Scene {
  return { id, title, setting, text, durationSeconds };
}
function preview(number: number, title: string, description: string, scenes: Scene[]): Episode {
  return {
    id: `tomorrow-${number}`, seriesId, number, title, description,
    access: 'free', status: 'ready', scenes,
    durationSeconds: scenes.reduce((total, item) => total + item.durationSeconds, 0),
  };
}

const opening: Episode[] = [
  preview(1, 'Do Not Open', 'A message in Mara’s own voice predicts a knock at the door.', [
    scene('warning', 'The warning', 'A voicemail. Dated tomorrow.', '“If you’re hearing this, you still have time. At six forty-two, someone will knock. He’ll say he found Daniel. Do not open the door.”', 14),
    scene('voice', 'An impossible voice', 'Rain at the window. One warm desk lamp.', 'I edit voices for a living. I know a fake. The breath before the first word. The way a sentence breaks when someone is afraid. This voice had every mistake I make.', 17),
    scene('cup', 'Yesterday’s cup', 'A chipped blue mug beside the recorder.', '“Owen, if this is you, it isn’t funny. Daniel has been missing for a year.” The voice answered: “The blue cup is still on your desk. You keep promising you’ll wash it. You won’t.”', 16),
    scene('clock', 'The clock', '18:41 becomes 18:42.', 'The clock changed. Then came three knocks. Not loud. Almost polite. As if whoever was outside already knew I was home.', 14),
    scene('daniel', 'Daniel', 'A shadow beneath the closed door.', '“Mara? It’s Owen. Please listen. I found Daniel.” I put my hand against the door. “Where?” “Open the door. I’ll explain.”', 12),
    scene('breath', 'The same sound', 'A breath from the phone. Then her own.', 'On the recording, someone breathed in. A second later, I did. The same shaky breath. The same room.', 15),
    scene('question', 'The question', 'Her fingers withdraw from the chain.', '“Tell me something only Daniel would know.” “Mara, there isn’t time.” The voice on the phone whispered: “Ask him why he needed a key if he only came to talk.”', 16),
    scene('handle', 'The handle', 'One quiet click.', 'The handle turned from the other side. I stepped back. Whoever was outside had a key.', 6),
  ]),
  preview(2, 'The Spare Key', 'The chain holds. A photograph reveals the first missing memory.', [
    scene('chain', 'The chain holds', 'A narrow opening. A voice in the corridor.', 'The chain caught the door before it could open. “You gave me the spare last summer,” Owen said. I remembered a spare key. I did not remember giving it to him.', 16),
    scene('photo', 'Under the door', 'A photograph slides across the floor.', '“I’m not asking you to trust me,” he said. “Look at this.” A photograph slid beneath the door. Daniel stood beside a woman in a red coat. They were both laughing.', 16),
    scene('woman', 'The woman in red', 'An ordinary picture that should mean everything.', '“Who is she?” I asked. Owen went quiet. “Mara. That’s your mother.” I knew my mother had a red coat. But the face in the photograph belonged to a stranger.', 16),
    scene('handwriting', 'Her own handwriting', 'Five words on the back of the photograph.', 'I turned the photograph over. There were five words in my handwriting: Don’t play the second recording. I checked my phone. The impossible voicemail was gone.', 15),
    scene('price', 'A price she cannot name', 'The desk recorder lights up.', 'Owen stayed on the other side of the door. “Daniel said there would be gaps.” Before I could ask what he meant, my old desk recorder switched itself on.', 15),
    scene('address', 'Room 6B', 'Another recording. Another version of Mara.', 'My voice filled the room. “If you’ve forgotten why you started, go to room six B. Take the watch. And this time, write everything down.”', 14),
  ]),
  preview(3, 'Room 6B', 'An abandoned workshop remembers Mara even when she does not.', [
    scene('corridor', 'The workshop', 'A corridor lit by a single emergency lamp.', 'Owen walked behind me, keeping his distance. Room six B was at the end of the old workshop corridor. I knew exactly where to turn. I had never been there before.', 16),
    scene('watch', 'The watch', 'A small mark on the door matches her watch.', 'The door was marked with a circle split by a line. The same mark was scratched into the back of my watch. “Daniel fixed that for you,” Owen said.', 15),
    scene('desk', 'Everything in its place', 'An empty chair. A recorder. A familiar cup.', 'Inside, dust covered everything except a chair and a recorder. I reached for the lamp without looking. My hand knew the room better than I did.', 14),
    scene('tape', 'Before the message', 'A recording labelled in Mara’s handwriting.', 'On the recorder was a label: Before you listen again. I pressed play. “Mara, it’s me. Not tomorrow. Not a warning. Just you, trying to leave yourself something true.”', 16),
    scene('choice', 'The choice', 'A voice she trusts, saying something she fears.', '“You volunteered. Daniel tried to get you out. Every complete message takes a memory. We thought we could choose which one. We were wrong.”', 14),
    scene('notes', 'Write it down', 'She opens her notebook.', 'I wrote my mother’s name. Daniel’s birthday. The address of the home we grew up in. The last line stayed blank. I could remember the street. Not the number.', 15),
    scene('next', 'Tomorrow is calling', 'The phone lights up again.', 'A new voicemail arrived. Tomorrow’s date. Owen looked up at the ceiling. Somewhere above us, metal began to give way. My finger hovered over play.', 14),
  ]),
];

const plannedTitles = ['The Price of Listening', 'The Unplayed Minute', 'Behind the Archive Wall', 'What Owen Knew', 'Her Voice, His Words', 'The First Memory', 'The Last Transmission', 'A Name She Cannot Keep', 'A Note for Tomorrow'];
const planned: Episode[] = plannedTitles.map((title, index) => ({
  id: `tomorrow-${index + 4}`, seriesId, number: index + 4, title,
  description: 'A new chapter of Mara’s story. In production.',
  access: 'premium', status: 'planned', durationSeconds: 90, scenes: [],
}));

export const catalogue: Series[] = [
  {
    id: seriesId, title: 'Tomorrow Has My Voice', tagline: 'Every warning costs a memory.',
    synopsis: 'An audio editor receives a voicemail in her own voice, dated tomorrow. Each warning brings her closer to her missing brother — and erases a memory she needs to find him.',
    genre: 'Mystery', artwork: 'tomorrow', status: 'preview', themes: 'Suspense, memory loss and a missing family member.',
    episodes: [...opening, ...planned],
  },
  {
    id: 'letters-never-sent', title: 'Letters Never Sent', tagline: 'Some love stories arrive late.',
    synopsis: 'A woman moving into a new apartment finds a letter addressed to her — written by a stranger who moved out ten years ago. A romance told one letter at a time.',
    genre: 'Romance', artwork: 'letters', status: 'in-development', themes: 'Love, separation and second chances.', episodes: [],
  },
  {
    id: 'the-thirteenth-floor', title: 'The Thirteenth Floor', tagline: 'The lift should not stop here.',
    synopsis: 'A night receptionist finds a floor that does not appear on the building’s plans. Every room holds an unfinished conversation from her past.',
    genre: 'Thriller', artwork: 'floor', status: 'in-development', themes: 'Suspense and unsettling situations.', episodes: [],
  },
];

export const featuredSeries = catalogue[0];
