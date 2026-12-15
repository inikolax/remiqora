// How to write the style and the words, engine by engine (components/shared/help/PromptHelp.vue). What the engines'
// authors say or show in their examples is stated as such; what nobody has confirmed is called a try or our own check.
export default {
  yue2: {
    style: {
      title: 'YuE2: how to write the style',
      lead: 'A YuE2 style is one comma-separated line of words and short phrases in English. Its authors suggest naming the language of the song, the genre, the voice, the instruments and the tempo. The line reaches the model exactly as you wrote it.',
      sections: [
        {
          id: 'order', title: 'What the line is made of', head: ['What', 'How the YuE2 authors write it'], code: 'second',
          rows: [
            ['Song language', 'English, Mandarin'],
            ['Genre', 'warm piano pop, contemporary pop, jazz-funk, City Pop'],
            ['Voice', 'expressive female voice, warm female vocal, warm lead vocal, intimate female jazz vocal'],
            ['Way of singing', 'clear diction, natural English phrasing, unhurried phrasing'],
            ['Instruments', 'acoustic piano, Rhodes piano, electric guitar, synth, upright bass, tenor saxophone'],
            ['Bass and drums', 'rounded bass, groovy bass, light drums, tight drums, brushed drums, restrained drums'],
            ['Mood', 'upbeat, danceable, energetic, joyful, relaxed, neon city night'],
            ['Melody and harmony', 'lyrical memorable melody, spacious modern harmony'],
            ['Space', 'natural concert hall acoustics'],
            ['Tempo', '88 BPM, relaxed 88 BPM, 96 BPM'],
          ],
        },
        {
          id: 'try', title: 'Words worth a try', intro: 'These are not in the YuE2 authors’ examples, but music models usually understand them. Add one at a time and compare by ear.', head: ['What', 'Words'], code: 'second',
          rows: [
            ['Genre', 'synthwave, lo-fi hip hop, indie rock, power metal, trap, house, drum and bass, bossa nova, folk ballad'],
            ['Mood', 'melancholic, dreamy, nostalgic, dark, triumphant, intimate'],
            ['Voice', 'male baritone, breathy vocal, raspy vocal, powerful vocal, choir'],
            ['Sound', '80s, vintage, polished, raw, warm, spacious reverb'],
          ],
        },
        {
          id: 'rules', title: 'How to write it', tone: 'tips',
          items: [
            'Start with the language of the song, such as English or Spanish. Most of the authors’ examples start that way. They show English and Mandarin only, so check other languages by ear.',
            'The authors’ examples usually hold 5 to 9 phrases. That is not a rule: a longer line is fine.',
            'Be specific: “brushed drums” says more than “drums”, and “warm piano pop” more than “pop”.',
            'You can rule something out with “no”: the authors use “no guitar”. There is no guarantee that the model obeys.',
            'Write the tempo as a number: 88 BPM. To the model it is a wish; notes set the tempo more exactly.',
            'When the song is sung from notes, the melody comes from them, and the style sets the voice and the arrangement.',
          ],
        },
        {
          id: 'limits', title: 'What the style cannot do', tone: 'note',
          items: [
            'The word “instrumental” does not remove the voice. For music without singing, tick “No vocal” above the lyrics.',
            'Verses cannot be given to different singers: the voice is described once for the whole song.',
            'The name of a singer or a band guarantees nothing. Describe the voice itself.',
            'The authors sometimes write a key (G major), but nobody has confirmed that it works. Notes set the key.',
          ],
        },
        {
          id: 'examples', title: 'Examples',
          examples: [
            { label: 'authors', text: 'English, warm piano pop, expressive female voice, acoustic piano, rounded bass and light drums, lyrical memorable melody, unhurried phrasing, 88 BPM' },
            { label: 'authors', text: 'English, intimate female jazz vocal, relaxed 88 BPM, piano, tenor saxophone, upright bass, brushed drums, no guitar, spacious modern harmony, natural English phrasing' },
            { label: 'authors', text: 'City Pop, upbeat, danceable, groovy bass, electric guitar, synth, energetic, joyful, neon city night' },
            { label: 'a try', text: 'English, melancholic synth-pop, warm female vocal, analog synths, electric bass, tight drums, clear diction, 104 BPM' },
            { label: 'a try', text: 'English, acoustic folk ballad, warm male vocal, acoustic guitar, upright bass, brushed drums, unhurried phrasing, 76 BPM' },
          ],
        },
      ],
    },
    lyrics: {
      title: 'YuE2: how to write the lyrics',
      lead: 'Write only the words that should be heard. YuE2 gets the text whole and unedited, so it may sing any remark you leave in it. Everything about the sound and the way of singing belongs in “Style”.',
      sections: [
        {
          id: 'tags', title: 'Section tags', intro: 'In the “Blocks” view the form writes the tags. In the “Text” view a tag stands in square brackets on a line of its own. These are the tags in the authors’ examples: in English, capitalised, without numbers.', head: ['Tag', 'What it is'], code: 'first',
          rows: [
            ['[Intro]', 'The opening. The authors leave this tag without words: words under it will most likely be sung.'],
            ['[Verse]', 'A verse: the story, with new words each time.'],
            ['[Pre-Chorus]', 'The step up to the chorus.'],
            ['[Chorus]', 'The chorus: the main idea, repeated word for word.'],
            ['[Interlude]', 'An instrumental passage, also without words.'],
            ['[Bridge]', 'The bridge: a new turn near the end.'],
            ['[Outro]', 'The ending: a few short lines.'],
          ],
        },
        {
          id: 'layout', title: 'How to lay out the text',
          items: [
            'The tag on its own line, the words under it, an empty line between sections.',
            'The authors use 4 lines in a verse, a pre-chorus and a bridge. A chorus can be double: the same 4 lines again after an empty line.',
            'One phrase per line. Keep the lines of a section about the same length: in one of the authors’ examples every line has 7 syllables.',
            'Write the chorus out in full every time.',
            'More lines make a longer song. The estimated length is shown above the lyrics.',
          ],
        },
        {
          id: 'rules', title: 'Good to know', tone: 'tips',
          items: [
            'Round brackets are plain text to the model. Use them for a backing line: (yes, I can). It may sing a direction such as (whisper).',
            'Numbers and abbreviations are safer written as words, the way they sound: “twenty-five”, not “25”.',
            'Write each language in its own script.',
            'When the song is sung from your notes, keep about as many syllables as there are notes. Otherwise the words get stretched or squeezed.',
            'Avoid words in angle brackets, such as <music>: the model’s service marks look like that.',
          ],
        },
        {
          id: 'fix', title: 'If it came out wrong', head: ['What is wrong', 'What to try'],
          rows: [
            ['The song is too short', 'Add lines or set the length at the bottom of the form.'],
            ['The song breaks off', 'Raise the length or shorten the text: the style, lyrics, notes and music share one budget.'],
            ['The words are crammed', 'Split long lines in two and even out their length.'],
            ['The model sang a remark', 'Take it out of the lyrics and say the same in “Style”.'],
            ['It sings in the wrong language', 'Put the language first in “Style” and make another take.'],
          ],
        },
        {
          id: 'example', title: 'Example',
          examples: [{ text: '[Intro]\n\n[Verse]\nRain is falling on the town\nStreet lights count the empty floors\nWe are slowly walking down\nPast the shuttered corner stores\n\n[Chorus]\nStay with me, the night is young\nStay until the morning light\nEvery song we left unsung\nFloats above the street tonight\n\n[Interlude]\n\n[Verse]\nOn the bridge your tram is gone\nStations shimmer in the rain\nLet the quiet carry on\nNothing needs to be explained\n\n[Chorus]\nStay with me, the night is young\nStay until the morning light\nEvery song we left unsung\nFloats above the street tonight\n\n[Outro]\nStay with me' }],
        },
      ],
    },
  },
  aceStep: {
    style: {
      title: 'ACE-Step: how to write the style',
      lead: 'ACE-Step understands both comma-separated tags and ordinary sentences: its authors trained it on different formats. What matters more is to name what can be heard and not to contradict yourself. The more detail, the more control; the less, the more the model invents.',
      sections: [
        {
          id: 'dims', title: 'What you can describe', intro: 'The groups and words of the authors’ guide. You do not need all of them: pick what matters to you.', head: ['What', 'Words'], code: 'second',
          rows: [
            ['Genre', 'pop, rock, jazz, electronic, hip-hop, R&B, folk, classical, lo-fi, synthwave'],
            ['Mood', 'melancholic, uplifting, energetic, dreamy, dark, nostalgic, euphoric, intimate'],
            ['Instruments', 'acoustic guitar, piano, synth pads, 808 drums, strings, brass, electric bass'],
            ['Texture', 'warm, bright, crisp, muddy, airy, punchy, lush, raw, polished'],
            ['Era', '80s synth-pop, 90s grunge, 2010s EDM, vintage soul, modern trap'],
            ['Recording and mix', 'lo-fi, high-fidelity, live recording, studio-polished, bedroom pop'],
            ['Voice', 'female vocal, male vocal, breathy, powerful, falsetto, raspy, choir'],
            ['Motion', 'slow tempo, mid-tempo, fast-paced, groovy, driving, laid-back'],
            ['Shape of the song', 'building intro, catchy chorus, dramatic bridge, fade-out ending'],
          ],
        },
        {
          id: 'rules', title: 'How to write it', tone: 'tips',
          items: [
            'Specific beats general: “sad piano ballad with female breathy vocal” instead of “a sad song”.',
            'Leave the BPM number, the key and the metre out of the style: they have their own fields in “Settings”. Words such as “slow tempo” or “driving” are fine as long as they agree with the tempo field.',
            'Do not make opposites clash. If you want both strings and metal, say how one turns into the other: “starts with soft strings, then heavy metal guitars, ends with strings alone”.',
            'To make something stronger, repeat it in other words.',
            'Write in English, even when the song is in another language: all of the authors’ examples are in English.',
            'The authors’ guide figure is up to 512 characters. The model does not read the end of a style that is too long.',
          ],
        },
        {
          id: 'match', title: 'The style and the lyrics must agree', tone: 'note', intro: 'The style describes the whole song, the tags in the lyrics describe its parts. The model is bad at settling contradictions between them.',
          items: [
            'A violin in the style and [Guitar Solo] in the lyrics: use [Violin Solo].',
            'A calm ballad in the style and [explosive] in the lyrics: keep one of them.',
            'A female voice in the style and [Verse - Male] in the lyrics: choose one voice, or name both in the style.',
          ],
        },
        {
          id: 'fix', title: 'If it came out wrong', head: ['What is wrong', 'What to try'],
          rows: [
            ['It sounds too ordinary', 'Add a texture and an era: warm, raw, 70s live recording.'],
            ['An instrument is missing', 'Describe it in more detail and repeat it in a section tag: [Intro - piano].'],
            ['The tempo is wrong', 'Set it in the “Tempo” field and remove words in the style that disagree with it.'],
            ['It is almost right', 'Keep the style as it is: make several takes and pick the best.'],
          ],
        },
        {
          id: 'examples', title: 'Examples',
          examples: [
            { label: 'authors', text: 'female vocal, piano ballad, emotional, intimate atmosphere, strings, building to powerful chorus' },
            { label: 'authors', text: 'melancholic indie folk with acoustic guitar and soft vocals' },
            { label: 'authors', text: 'A hard-hitting metal anthem with crushing distorted guitars, double bass drumming, and aggressive male vocals alternating between screams and melodic singing. Features technical guitar riffs, breakdown sections, and an epic orchestral bridge.' },
            { label: 'tags', text: '80s synthwave, nostalgic, female vocal, breathy, analog synths, punchy drums, polished, driving' },
            { label: 'tags', text: 'lo-fi hip hop, laid-back, warm, jazzy piano chords, dusty drums, soft male vocal, bedroom pop' },
            { label: 'a sentence', text: 'Dark modern trap with deep 808 bass and crisp hi-hats, raspy male rap vocal, sparse verses and a catchy melodic chorus, studio-polished.' },
          ],
        },
      ],
    },
    lyrics: {
      title: 'ACE-Step: how to write the lyrics',
      lead: 'Lyrics for ACE-Step are like a script: the words, and tags in square brackets that say what happens in each part. In the “Blocks” view the form writes the main tags; in the “Text” view you can write any.',
      sections: [
        {
          id: 'tags', title: 'Section tags', intro: 'A tag stands on a line of its own, with an empty line between sections. A tag without words leaves room for music.', head: ['Tag', 'What it is'], code: 'first',
          rows: [
            ['[Intro]', 'The opening.'],
            ['[Verse], [Verse 1]', 'A verse. The number is optional.'],
            ['[Pre-Chorus]', 'The step up to the chorus, tension grows.'],
            ['[Chorus], [Final Chorus]', 'The chorus, and the last and strongest one.'],
            ['[Bridge]', 'The bridge: a turn before the end.'],
            ['[Build]', 'Energy rises.'],
            ['[Drop]', 'The drop: the release in electronic music.'],
            ['[Breakdown]', 'Fewer instruments, more air.'],
            ['[Instrumental]', 'A part without singing.'],
            ['[Guitar Solo], [Piano Interlude]', 'A solo or an interlude of the named instrument.'],
            ['[Outro], [Fade Out]', 'The ending and the fade.'],
            ['[Silence]', 'Silence.'],
          ],
        },
        {
          id: 'voice', title: 'Way of singing and energy', intro: 'These directions also go in square brackets: on a line of their own, or after a dash in a section tag, such as [Bridge - whispered].', head: ['Mark', 'What it means'], code: 'first',
          rows: [
            ['[whispered]', 'in a whisper'],
            ['[raspy vocal]', 'with a rasp'],
            ['[falsetto]', 'in falsetto'],
            ['[powerful belting]', 'at full voice'],
            ['[spoken word]', 'spoken or recited'],
            ['[harmonies]', 'several voices in harmony'],
            ['[call and response]', 'voices answering each other'],
            ['[ad-lib]', 'vocal improvisation'],
            ['[low energy], [high energy]', 'calm, energetic'],
            ['[building energy], [explosive]', 'growing, bursting'],
          ],
        },
        {
          id: 'signs', title: 'Brackets and letters', head: ['You write', 'What it does'], code: 'first',
          rows: [
            ['[Chorus - anthemic]', 'One detail after the dash. With several in a row the model gets confused or sings the tag.'],
            ['We rise again (again)', 'Round brackets give a backing voice or an echo. The words in them are sung, so directions such as (whisper) do not belong there.'],
            ['WE RISE AGAIN!', 'Capitals make it stronger, close to a shout.'],
            ['Aliiive', 'A stretched vowel. It is unreliable: the model may skip it or mispronounce it.'],
          ],
        },
        {
          id: 'rules', title: 'How to write the lines', tone: 'tips',
          items: [
            '6 to 10 syllables per line work best. Keep lines in the same place of each verse equal in length, within a syllable or two.',
            'A line should fit in one breath. Split a long one in two.',
            'Take one main image for the song and look at it from several sides. A pile of pretty words (“neon skies, electric hearts”) sounds empty.',
            'Write the chorus out every time it is sung.',
            'For music without singing, tick “No vocal” above the lyrics.',
            'Write the words in the language of the song and the tags in English.',
          ],
        },
        {
          id: 'length', title: 'How much text you need', intro: 'The authors’ estimates. In a slow song the same words take longer. When in doubt, choose a longer length: otherwise the song feels rushed.', head: ['What the song has', 'Length'],
          rows: [
            ['2 verses and 2 choruses', 'from 2:00–2:30'],
            ['The same and a bridge', '3:00–4:00'],
            ['The same with an intro and an outro', '3:30–4:30'],
            ['An intro or an outro', '5–10 s'],
            ['A solo or an interlude', '5–15 s'],
          ],
        },
        {
          id: 'example', title: 'Example',
          examples: [{ text: '[Intro - piano]\n\n[Verse 1]\nSnow is settling on the line\nTrains are fading out of view\nStill I hold this hand of mine\nOpen for a word from you\n\n[Pre-Chorus]\nWhile the signal lights still glow\nI walk on through falling snow\n\n[Chorus - powerful]\nCome back home, I am awake\nThere is light behind the door (light behind the door)\nEvery road you ever take\nLeads you to this room once more\n\n[Guitar Solo]\n\n[Bridge - whispered]\nHush now, listen to the snow\nCounting down the days to spring\n\n[Final Chorus]\nCome back home, I am awake\nThere is light behind the door (light behind the door)\nEvery road you ever take\nLeads you to this room once more\n\n[Outro - fade out]' }],
        },
      ],
    },
  },
  aceMusic: {
    style: {
      title: 'ACE Music: how to write the style',
      lead: 'ACE Music takes a description in sentences and comma-separated tags equally well. First the model writes a plan: the tempo, key, metre, length, language and its own, more detailed version of your style. The music is then made from the plan.',
      sections: [
        {
          id: 'dims', title: 'What to describe', intro: 'The words come from the authors’ two hundred examples, and the order of the rows follows their advice.', head: ['What', 'Words'], code: 'second',
          rows: [
            ['Genre', 'honky tonk, retrowave, synthwave, bossa nova, symphonic metal, nu-disco, rocksteady, chamber pop, afro-fusion, lo-fi hip hop'],
            ['Voice', 'warm male vocals, expressive female vocal, raspy, breathy, falsetto, belting, duet, choir, gang vocals, stacked harmonies, rap flow'],
            ['Instruments', 'fingerpicked acoustic guitar, upright bass, brushed drums, Rhodes, pedal steel, 808s, synth pads, brass stabs, saxophone solo, accordion'],
            ['Mood', 'melancholic, bittersweet, anthemic, intimate, uplifting, nostalgic, dramatic, tender, hopeful'],
            ['Mix', 'clean modern mix, wide spacious mix, crisp, polished, lo-fi, vinyl crackle, gated reverb, close-mic dry production'],
            ['Rhythm', 'four-on-the-floor, syncopated, half-time, shuffle, walking bass, offbeat chops, double-kick'],
            ['Shape of the song', 'intimate verses, chorus widens, half-time bridge, builds to a powerful final chorus'],
          ],
        },
        {
          id: 'rules', title: 'How to write it', tone: 'tips',
          items: [
            'An exact subgenre beats a general word: “honky tonk” instead of “country”, “metalcore” instead of “rock”.',
            'Describe the sound, not an artist. Just name a rare instrument: oud, guzheng, pan flute.',
            'Half of the authors’ examples are longer than 350 characters, but some are as short as 30.',
            'Set the tempo, key and metre in their fields in “Settings”. In the style they are only a hint: in our checks the plan kept the written tempo in about a third of the songs.',
            'Do not contradict yourself. The plan settles “a slow, high-energy dance track” one way, and not always yours.',
            'Write the style in English and the lyrics in the language of the song. The authors call this the safest combination. Another language in the style is allowed too.',
            'If you almost like it, try another seed first and change the words after that.',
          ],
        },
        {
          id: 'lock', title: '“Keep my style as written”', tone: 'note',
          items: [
            'Without the tick, the plan expands your style and may add instruments and voices you did not ask for.',
            'With it, your words go on unchanged. This helps when every one of them matters or when you want a sparse line-up.',
            'It does not guarantee a single solo instrument: the model may still add others.',
            'It does not fix the tempo or the key; those have their own fields.',
          ],
        },
        {
          id: 'instrumental', title: 'Music without singing',
          items: [
            'Write “instrumental” in the style and describe how the music develops: what comes in first, where it gets quiet, where the climax is.',
            'Leave only section tags in the lyrics, or nothing. Even one line of words turns the track into a song.',
          ],
        },
        {
          id: 'examples', title: 'Examples',
          examples: [
            { label: 'authors', text: 'Retrowave, punch drums, crunch guitars, female expressive vocal, background voices, brass orchestra, saxophone solo, electric guitar solo, staccato strings' },
            { label: 'authors', text: 'Modern Musical Theatre, elements of pop, female vocals' },
            { label: 'authors', text: 'country, Dusty modern country with twangy Telecasters, steady train-beat drums, warm male vocals; verses stay storytelling and intimate, chorus widens with stacked harmonies and ringing slide guitar, a brief half-time lift on the last hook for an anthemic singalong finish' },
            { label: 'song', text: 'Melancholic indie pop with a warm, close female vocal. Fingerpicked acoustic guitar and soft synth pads carry intimate verses, then live drums and stacked harmonies open up a wide, bittersweet chorus. Clean modern mix.' },
            { label: 'no singing', text: 'Cinematic instrumental. A lone felt piano opens quietly, warm strings join in the middle, then full orchestra and deep drums build to a hopeful climax before the piano returns alone. Wide, spacious mix.' },
          ],
        },
      ],
    },
    lyrics: {
      title: 'ACE Music: how to write the lyrics',
      lead: 'The lyrics steer the song as much as the style does: after a section tag you can say who sings and what plays. Almost all of the authors’ examples are written this way.',
      sections: [
        {
          id: 'tags', title: 'Section tags', intro: 'A tag stands on a line of its own, with an empty line between sections. Tags are written in English, whatever the language of the song.', head: ['Tag', 'What it is'], code: 'first',
          rows: [
            ['[Intro]', 'The opening, usually without words.'],
            ['[Verse 1], [Verse 2]', 'Verses. They are numbered.'],
            ['[Pre-Chorus]', 'The step up to the chorus.'],
            ['[Chorus]', 'The chorus. It is not numbered.'],
            ['[Post-Chorus]', 'A short part right after the chorus.'],
            ['[Bridge]', 'The bridge: a new turn near the end.'],
            ['[Final Chorus]', 'The last and biggest chorus.'],
            ['[Guitar Solo], [Instrumental Break]', 'A solo and a break, without words.'],
            ['[Breakdown], [Build]', 'A drop in energy and a rise.'],
            ['[Outro]', 'The ending.'],
          ],
        },
        {
          id: 'notes', title: 'A note after the dash', intro: 'The strongest way to steer a section: [Chorus - Full Band, Stacked Harmonies]. Usually one to three short phrases in English, separated by commas.', head: ['About', 'What the authors write'], code: 'second',
          rows: [
            ['Who sings', 'Male Lead, Female Vocal, Male & Female Duet, Gang Vocals, Stacked Harmonies, Choir'],
            ['Way of singing', 'Whispered, Spoken Word, Falsetto, Rap, Ad-libs'],
            ['What plays', 'Acoustic Guitar, Synth Arpeggio, Strings, Brass Stabs, Walking Bass, Handclaps'],
            ['Energy', 'Stripped Back, Build, Half-Time, Full Band, Biggest Chorus, Fade'],
          ],
        },
        {
          id: 'signs', title: 'What else you can write', head: ['You write', 'What it does'], code: 'first',
          rows: [
            ['(Ooh-ooh)', 'Backing vocals and ad-libs: on a line of their own or at the end of a line. Everything in round brackets is sung, so directions do not belong there.'],
            ['Na na na, hey!', 'Vocalises are written the way they sound.'],
            ['[Guitar Solo - Twangy Telecaster Lick]', 'A tag without lines under it gives music without singing.'],
            ['[Verse 1 - Male Lead], [Verse 2 - Female Lead]', 'A duet by sections. Mention it in the style too. This is a request, not a setting: the model may not follow it.'],
          ],
        },
        {
          id: 'rules', title: 'How to write the lines', tone: 'tips',
          items: [
            'One phrase per line. A usual line in the authors’ English songs is about 35 characters. The model rushes through a line that is too long.',
            'Keep the lines of a section similar in length. The authors usually have about 5 lines in a verse, 6 in a chorus, and 4 in a pre-chorus or a bridge.',
            'Write the chorus out every time: written once, it is sung once. You can change the note at each repeat to make the song grow.',
            'The authors rarely end lines with full stops or commas, but they keep “?” and “!”. They do not write whole lines in capitals.',
            'Leave out emoji, line numbers and remarks.',
            'The style and the lyrics together must fit in 4096 characters.',
          ],
        },
        {
          id: 'length', title: 'How much text you need', intro: 'With the length on “auto” the model chooses it. This is what came out in our checks, and it varies a lot. When you set the length yourself, too few words leave long instrumental passages, and extra words may not fit.', head: ['Sung lines', 'Song length'],
          rows: [
            ['4', '30–40 s'],
            ['8', '55–75 s'],
          ],
          items: ['For a 3-minute song the authors suggest two verses, a pre-chorus, two or three choruses and a bridge.'],
        },
        {
          id: 'lang', title: 'Songs in other languages',
          items: [
            'Write the words in the language’s own script, not in Latin letters: the model tells the language from the text. Keep the style and the tags in English.',
            'Samples in 30 languages are in “ACE Music examples”.',
            'Does the voice sound metallic? Open the “?” beside “Performance settings”: it has a set of values worth a try.',
          ],
        },
        {
          id: 'example', title: 'Example',
          examples: [{ text: '[Intro - Clean Guitar, Soft Pads]\n\n[Verse 1 - Stripped Back, Female Lead]\nCoffee and the sound of rain\nOpen notebook on the floor\nYou and I are here again\nLearning what we came here for\n\n[Pre-Chorus - Build, Snare Roll]\nAnd it all comes into view\nMorning light is breaking through\n\n[Chorus - Full Band, Stacked Harmonies]\nLift me up above the clouds\nWhere the wind still knows our names\nFar away from all the crowds\nNothing has to stay the same\n(Ooh-ooh)\n\n[Guitar Solo - Melodic, Warm Overdrive]\n\n[Bridge - Half-Time, Whispered]\nOnly listen, only stay\nWe have found another way\n\n[Final Chorus - Biggest Chorus, Stacked Harmonies]\nLift me up above the clouds\nWhere the wind still knows our names\nFar away from all the crowds\nNothing has to stay the same\n(Ooh-ooh)\n\n[Outro - Guitar Alone, Fade]' }],
        },
      ],
    },
  },
  stableAudio: {
    style: {
      title: 'Stable Audio: how to write the style',
      lead: 'Stable Audio learned from libraries of samples and music, so it understands descriptions in their manner best: one or more sentences in English about what is heard and how it was recorded. It cannot sing intelligibly, so there is no field for lyrics here.',
      sections: [
        {
          id: 'music', title: 'Music', intro: 'Go from the main thing to the details: the genre, the instruments and rhythm, the mood, then the development and the sound.', head: ['What', 'How to say it'], code: 'second',
          rows: [
            ['Genre and era', 'UK bass-flavoured tech-house, 90s garage rock, dream-like synthpop, jazz ballad'],
            ['Instruments and their sound', 'close-mic\'d electric piano, tape-driven rattly drum kit, syncopated 808 bass, gliding synth leads'],
            ['Rhythm', 'pumping four-to-the-floor kick, brushed drums, laid-back swing'],
            ['Mood or scene', 'the last tune of a DJ set, a long car journey with friends, a 70s TV show theme'],
            ['Development', 'long filtered build, synth leads that build to a climax, drums drop out'],
            ['Recording', 'cavernous reverb, live studio, tape saturation, vintage'],
            ['Tempo', '124 BPM'],
          ],
        },
        {
          id: 'sfx', title: 'Sounds', intro: 'Answer three questions: what makes the sound, what happens, and how it was recorded.', head: ['What', 'How to say it'], code: 'second',
          rows: [
            ['Source and material', 'wooden desk drawer, 14-inch hi-hats, heavy metal gate, glass bottle'],
            ['Action', 'slamming shut, creaking open slowly, played tightly closed, dropped onto concrete'],
            ['Decay', 'very fast decay, zero ring, long reverb tail'],
            ['Place', 'in a stone hallway, outdoors, in a dead room, underwater'],
            ['Distance and movement', 'close-up, distant, muffled, passing from left to right, approaching then fading away'],
            ['Order of events', 'metal hit, then glass break, then wood crack'],
            ['Recording and processing', 'vintage ribbon mic, natural recording, a touch of analog distortion'],
          ],
        },
        {
          id: 'tags', title: 'Service tags', intro: 'They are optional, but the authors recommend them: the result is more coherent. The form adds a TrackType tag itself if you have not written one (the setting “Add service tags”).', head: ['Tag', 'What for'], code: 'first',
          rows: [
            ['TrackType: Music, VocalType: Instrumental', 'A whole track without a voice.'],
            ['TrackType: Instrument', 'A single instrument or part. Put it first.'],
            ['TrackType: SFX', 'A sound or a sample.'],
            ['Genre: Funk, Genre: Jazz', 'The genre. Several are fine, even unrelated ones.'],
            ['Instruments: Guitar, Bass, Piano', 'The line-up.'],
            ['Format: Duo', 'Several instruments together, such as a duo.'],
          ],
        },
        {
          id: 'length', title: 'Which length to choose', intro: 'Set the length in its field, not in words. Results are better when it suits what you describe: a door slam does not need a minute. The Medium model goes up to 6:20, the small ones up to 2:00.', head: ['What you make', 'Length'],
          rows: [
            ['A hit, a click', '1–3 s'],
            ['An action: steps, a door', '3–6 s'],
            ['A background: rain, a street', '6–15 s and more'],
            ['A loop', '6–20 s'],
            ['One instrument’s part', '20–180 s'],
          ],
        },
        {
          id: 'rules', title: 'How to write it', tone: 'tips',
          items: [
            'English only: the model understands other languages worse. You can describe the idea in your own language in the “Write with the assistant” window, and it writes the English description.',
            'Put the main thing first. The model reads 256 tokens, about 150 words, and silently drops the rest.',
            'Say how an instrument sounds and how it was recorded: “delicate finger picking, cavernous reverb” rather than just “guitar”.',
            'Describe what you want to hear. The “What to avoid” field works only when “Closeness to the description” is not 1.',
            'Write the tempo as a number, but check it by ear: the authors promise no precision. They say nothing about the key.',
            'Words such as “singer” or “vocals” and lines of lyrics do not help: at best you get an unintelligible likeness of a voice.',
            'The model does not guarantee a seamless loop: you may have to trim the join.',
          ],
        },
        {
          id: 'examples', title: 'Examples',
          examples: [
            { label: 'music', text: 'House music that encapsulates the feeling of being at a festival in the sunny weather with all your friends 124 BPM' },
            { label: 'music', text: 'A dream-like Synthpop instrumental that would accompany a dream-sequence in a surrealist movie 120 BPM' },
            { label: 'part', text: 'TrackType: Instrument, a sombre solo acoustic guitar track with cavernous reverb and delicate finger picking.' },
            { label: 'part', text: 'TrackType: Instrument, Format: Duo, a dynamic Latin drums and percussion track.' },
            { label: 'sound', text: 'A classic, natural recording of 14-inch hi-hats played tightly closed. Zero ring and a very fast decay.' },
            { label: 'sound', text: 'Wooden door creaking open slowly in an old house, echoing interior, eerie tone.' },
            { label: 'background', text: 'Heavy rain hitting a metal roof during a thunderstorm, distant thunder rumbles, stereo, realistic ambience.' },
          ],
        },
      ],
    },
  },
}
