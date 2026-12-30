/* =====================================================================
   EDIT EVERYTHING HERE.
   Photos & audio: put the files in the photos/ and audio/ folders and
   write their paths, e.g. src: "photos/first-date.jpg".
   Leave src as "" to show a placeholder photo.
   Photos are optional everywhere: delete any you don't have. A chapter can
   have 0, 1 or 2 photos and the page fills up with mementos instead.
   An empty filmRoll [] or booth [] hides that part completely.
   stamp = the orange film date stamp, written DD MM 'YY (e.g. "07 10 '26"). Any text works, "" hides it.
   mementos = little extras on each scrapbook page. Types:
     { type: "ticket",  title: "...", date: "...", red: true }
     { type: "receipt", title: "...", date: "...", lines: [["item","price"]], total: "..." }
     { type: "note",    text: "..." }
     { type: "sticker", text: "...", heart: true }
     { type: "tag",     label: "...", text: "..." }
     { type: "chat",    with: "...", date: "...", messages: [["them","..."],["me","..."]] }
     { type: "screenshot", src: "photos/chat.jpg", caption: "..." }   (a real screenshot, framed like a phone)
     { type: "leaf" }
   A photo can also have  arrow: "this one ♡"  for a little hand-drawn
   pointer next to it (best on a page with just one photo).

   WHERE EACH PHOTO GOES (top of the site to the bottom):
     booth          3 black & white strip photos, top of the first screen   any shape, shown cropped & B&W
     cover          the big polaroid on the first screen, ALSO on the       portrait (4:5)
                    front of the book she opens
     chapters       the photos on each scrapbook page                       shape set by ar: "4/5" portrait,
                                                                            "1/1" square, "3/2" landscape
     filmRoll       the sideways film strip on the cork board               landscape (3:2)
     somedayPhoto   the polaroid paper-clipped to the "someday" notebook    square (1:1)
     finalLetter    photo: the polaroid beside the last letter              portrait (4:5)
                    scan:  a photo of your handwritten letter               any
   Tip: every empty photo on the site says "config.js → ..." to show which line it is.
   ===================================================================== */
window.CONFIG = {
    password: "0710",                    // set to "" to remove the lock
    passwordHint: "💞 (day · month)",   // a 4-number password shows as a little combination lock
    wrongAnswers: ["nope ♡ try again", "think harder, i’ll wait", "hmm, do you not remember?? 😤"],   // shown one by one on wrong tries
    lastHint: "it’s the night you said yes (12:55 am) ♡",   // shown after all the wrong answers above
    postmarkCity: "KATHMANDU",           // the postmark on the envelope
    postmarkDate: "12.11.2026",                    // the date on the postmark, e.g. "14.11.2026" ("" = the day she opens it). Never use your 'since' date: it's the password!
    title: "you & me",                   // the cut-out letters in the hero
    to: "My Love",                         // their name
    from: "Rii",
    since: "07.10.2026",                 // the day you became official (dd.mm.yyyy)
    sinceTime: "00:55",                       // optional exact time it happened, e.g. "18:10" (blank = midnight)
    timeZone: "Asia/Kathmandu",          // the counter, anniversaries and dates follow Kathmandu time wherever it's opened ("" = the phone's own time)
    counter: true,                       // the live "together for" counter in the hero (false to hide)
    // your own special days for the counter to look forward to (every year). "dd.mm" + what to call it.
    // On the day, the counter glows and hearts pop out. Remove the // in front to turn one on.
    specialDays: [
        {date: "08.08", label: "your birthday"},
        // { date: "21.09", label: "our first hangout" },
    ],
    // BIG days: extra petals, and a note under the counter that is only there on that day (from your 'sinceTime').
    // "on" = "50 days", "100 days", "3 months", "half a year", "1 year", "2 years"…   Test it: index.html?days=100   or   ?almost=100
    bigDays: [
        {
            on: "100 days",
            label: "a note, only for today ♡",
            note: "100 days.\n\ni knew you for more than a year before this, so i thought i already knew u. i didn't, not really. i knew the version of you that everyone gets.\n\nnow i know how quiet you get when you're tired. i know you will say that everything's fine with you even when it's not, just so you don't put a burden on me, but i hope you know that i will always know what's wrong even if you say it's nothing. i know u can tell something's wrong with me before i've said a word.\n\ni'm very thankful for the days when you showed patience with me, the days when you did not give up on me. i'm also very thankful that you can be so vulnerable with me, like how you trust me so much with everything.\n\ni hope being with me feels like our place does. somewhere you don't have to be okay, or funny, or strong. u can just sit there and be tired, and nobody's going anywhere. we're not going to give up on each other.\n\non the days u don't like urself very much, borrow how i see you. i've had 100 days of looking closely and i haven't changed my mind once.\n\nhappy 100 days."
        }
    ],
    friendsSince: "2025",                // when you became friends (shown on the ticket)
    sky: true,                           // "that night": the real star chart of the sky over Kathmandu at 00:55 on 07.10.2026 (false to hide)
    // the handwritten notes taped beside the star chart (the moon note is added on its own). Delete one to remove it.
    skyNotes: [
        "Saturn was there, three nights after its brightest night of the whole year. even the planets showed up for us",
        "two meteor showers were going on that night. the sky was literally throwing confetti",
    ],
    travelled: true,                     // under the star chart: a live counter of how far the Earth has carried you two around the sun since 'since' (false to hide)
    // "the night the world got you": the real sky the night she was born, with HER star circled
    // (a star whose light left it the year she was born, so it's been travelling her whole life to reach her). null = off.
    birthSky: {
        born: "08.08.2006",              // her birthday dd.mm.yyyy
        time: "12:45",                   // the time she was born, e.g. "14:20" ("" = 9pm that night)
        place: "Kathmandu",              // where she was born, and its position (look it up on Google Maps: right-click → the two numbers)
        lat: 27.72, lon: 85.32,
        timeZone: "Asia/Kathmandu",      // the time zone of that place
        notes: []                        // optional extra handwritten notes beside the chart, e.g. ["you were born on a rainy night"]
    },
    // "the day the world got me": the same thing for YOU, right after hers (same settings as birthSky). null = off.
    mySky: {
        born: "22.07.2007",              // your birthday dd.mm.yyyy
        time: "14:35",                   // the time you were born
        place: "Kathmandu",              // where you were born, and its position
        lat: 27.72, lon: 85.32,
        timeZone: "Asia/Kathmandu",
        notes: []                        // optional extra notes beside your chart
    },
    showLetters: true,                  // the "open when…" letters section (false = temporarily hide it; its hidden heart is dropped too)
    garden: true,                       // "our little garden": a new tulip every month, each one blooms on your monthly anniversary; 7 to a pot, then a new pot (false to hide)
    // what she sees when each tulip opens (at your 'sinceTime', e.g. 00:55 on the 7th). First line = tulip no. 1, second = no. 2, …
    // A missing line just says "three months of us ♡". Write your own ♡
    // To watch it yourself before she does: open the site with ?bloomin=20 at the end of the address (it opens in 20 seconds).
    bloomNotes: [
        "one month of us ♡",
        "two months ago, at 12:55 am, u said yes. i've loved u a little more every minute since ♡",
        "three tulips now. one for every month i got to call u mine. i can't wait to run out of pots ♡"
    ],
    // the garden window shows the real Kathmandu season and the weather outside right now (rain on the glass, fog, the Himalaya on clear autumn
    // and winter days, spring blossom, a Dashain kite in October). Live from open-meteo.com, no key needed. false = always a plain sunny window.
    gardenWeather: {place: "Kathmandu", lat: 27.72, lon: 85.32},
    developPhotos: true,                 // photos develop like real instant photos when she scrolls to them (tap one to shake it along). false = off
    developSeconds: 7,                   // how long one takes to develop
    doodles: true,                       // little hand-drawn doodles in the margins of every section, drawn in as she scrolls (false to hide)
    filmGrain: true,                     // a soft film grain over the whole book (false to hide)
    // HIDDEN HEARTS: 7 little hearts hidden around the book. When she's found them all, this secret letter unlocks.
    // Write it in your own words (a blank line = a new paragraph). on: false = no hidden hearts.
    hiddenHearts: {
        on: true,
        title: "you found them all",
        letter: `i hid seven little hearts in here, in corners i wasn't sure anyone would ever look.

        and you looked. you found every single one. that's the thing about you, you notice the small stuff, the stuff most people scroll right past.

        so here's the secret you earned: you make the ordinary days feel like something worth keeping. i didn't know being close to someone could feel this easy. you make me want to be gentler, braver, better, and i don't think you even know you do it. this whole little book is just me trying to hold on to every piece of us.

        thank you for being my favourite person to hide things for.`
    },
    nightMode: true,                     // after 8pm (Kathmandu time) the site dims, stars come out and a goodnight note pops up once a night (false = off)
    nightNote: "it’s late. go to sleep, i’ll still be here tomorrow ♡",
    nightWindow: true,                   // the goodnight note comes as a little window: Kathmandu at night, the real moon right now, your note on the sill (false = just the plain note)
    nightCat: true,                      // some nights a little cat sits on the window sill or walks along a rooftop (false = no cat)
    fireflies: true,                     // fireflies over the garden at night (false to hide)
    moonCursor: true,                    // at night a little moon follows her cursor, or pops up where she taps (false to hide)
    greeting: true,                      // a little handwritten hello at the top that changes with the time of day (false to hide)
    greetings: {                         // what it says (Kathmandu time). Change any of them:
        late: "why are you awake… go sleep ♡",     // 00:00 – 04:59
        morning: "good morning, sleepyhead ☀",         // 05:00 – 11:59
        afternoon: "hi you. did you eat yet? ♡",         // 12:00 – 16:59
        evening: "hi pretty, how was your day? ♡",     // 17:00 – 19:59
        night: "hello, night owl ☾",                 // 20:00 – 23:59
    },
    welcomeBack: true,                   // when she comes back, the hello says "welcome back, it's been 3 days ♡" first (false = off)
    welcomeFor: 8,                       // seconds it shows before turning into the normal hello
    welcomeLines: {                      // {n} = number of days
        sameDay: "back already? :)",
        yesterday: "welcome back, missed you since yesterday ♡",
        days: "welcome back, it's been {n} days ♡",
        long: "finally!! it's been {n} days, i was waiting ♡",   // 7 days or more
    },
    tabHeart: true,                      // while she's on another tab, the tab icon turns into a beating heart (false = off)
    doubleTapLove: true,                 // double-tap any photo to "like" it: a big heart pops and a little one stays in the corner (false = off)
    heartTrail: true,                    // in the daytime, little hearts trail behind her mouse on a computer (false = off)
    shyPhotos: true,                     // rest the mouse on a photo for a few seconds and it turns away, blushing (false = off)
    shyAfter: 2.5,                       // how many seconds of looking before it gets shy
    shyLines: ["stop staring ♡", "hehe", "you're making me blush", "ok that's enough looking", ">///<"],   // what it says, one after another
    shakeHearts: true,                   // shake her phone and hearts rain down the screen (false = off). iPhones ask her to allow motion once
    pet: {                               // the little cat in the bottom-left corner (pet: false = no cat)
        name: "mochi",                   // on its name tag
        sound: true,                     // a real (soft) purr when she pets it (false = silent, it still buzzes her phone)
        volume: 1,                       // purr volume, 0 to 1
        dozeAfter: 40,                   // it dozes off when she's been quiet this many seconds, and wakes up when she moves
        // lines: { wake: [...], boop: [...], pet: [...], more: [...], love: [...], night: [...], back: [...] }   ← change what it says
    },
    naps: true,                          // leave the page alone for a while and the book falls asleep (false = off)
    napAfter: 60,                        // seconds before it dozes off
    napLines: ["oh! you're back ♡", "i dozed off waiting for you ♡", "*yawn* hi again", "you're back!! ♡"],
    // her favourite songs, played like a mixtape. Put the files in the audio/ folder.
    // Add as many as you like; they play in order and loop. artist can be left "".
    // lyricsId + lyricsOffset: which lyrics version fits YOUR download, and how many seconds to shift it (+ = later). Already matched to your files.
    playlist: [
        {src: "audio/Love-Story.mp3", title: "Love Story", artist: "Taylor Swift"},
        {
            src: "audio/Blank-Space.mp3",
            title: "Blank Space",
            artist: "Taylor Swift",
            lyricsId: 8202968,
            lyricsOffset: 0.2
        },
        {src: "audio/Putali.mp3", title: "Putali", artist: "The Elements"},
        {src: "audio/Mockingbird.mp3", title: "Mockingbird", artist: "Eminem", lyricsId: 27779, lyricsOffset: 7.0},
        {src: "audio/Risk.mp3", title: "Risk", artist: "Gracie Abrams", lyricsId: 23058160, lyricsOffset: 7.9},
        {src: "audio/You Belong With Me.mp3", title: "You Belong With Me", artist: "Taylor Swift"},
        {src: "audio/Wildest Dreams.mp3", title: "Wildest Dreams", artist: "Taylor Swift"},
        {src: "audio/Enchanted.mp3", title: "Enchanted", artist: "Taylor Swift"},
        {src: "audio/Stan.mp3", title: "Stan", artist: "Eminem ft. Dido"},
        {src: "audio/Young And Beautiful.mp3", title: "Young and Beautiful", artist: "Lana Del Rey"},
        {src: "audio/BIRDS OF A FEATHER.mp3", title: "BIRDS OF A FEATHER", artist: "Billie Eilish"},
        {src: "audio/WILDFLOWER.mp3", title: "WILDFLOWER", artist: "Billie Eilish"}
    ],
    // OUR JUKEBOX: a little TV that plays any song right on the site, and an envelope she uses to ask you for songs. null = off.
    jukebox: {
        youtubeKey: "AIzaSyCc2HQfdVRaCq2GAu30iUPDyBitAYvLz1g",                  // lets her TYPE song names on the TV (free, from Google). "" = she can still paste YouTube links
        requestKey: "158d509a-7063-44bd-b81e-07679f413469",                  // a Web3Forms access key: her song requests get emailed to you (free, from web3forms.com)
    },
    mixtapeTitle: "songs for you",        // handwritten on the big cassette
    autoplayMusic: true,                  // start the mixtape softly when she opens the book
    musicVolume: 0.8,                     // 0 to 1
    shuffleMusic: true,                  // true = Love Story first, then the rest shuffled

    bgMusic: true,                       // soft generated music, used only if the playlist above is empty (false = off)
    bgVolume: 0.5,                       // background music volume, 0 to 1

    // PHOTO BOOTH STRIP: the 3 black & white photos at the top left of the first screen (they show in black & white)
    booth: ["photos/2.jpg", "photos/3.jpg", "photos/4.jpg"],                 // top, middle, bottom. Use [] to hide the strip
    // COVER: the big tilted polaroid on the first screen. The same photo is also on the front of the book cover.
    // Best: a portrait photo of her (or of you two). caption = handwriting under it, stamp = orange date in the corner
    cover: {src: "photos/1.jpg", caption: "my favourite person (and me)", stamp: "01 11 '26"},

    // SCRAPBOOK: each chapter is one page. Its photos are taped polaroids on that page.
    // ar = photo shape: "4/5" portrait, "1/1" square, "3/2" landscape (pick the one closest to your photo)
    chapters: [
        {
            title: "how it happened", when: "just friends → us", scrawl: "we had no idea.",
            photos: [   // page 1, left: the mirror selfie from your first hangout, as friends
                {src: "photos/5.jpg", caption: "our first hangout", stamp: "21 09 '26", ar: "3/4"}
            ],
            mementos: [
                // page 1, right: your real screenshot of the texts
                {type: "screenshot", src: "photos/6.jpg", caption: ""},
                {type: "ticket", title: "first hangout · strictly friends", date: "21.09.2026"},
                {type: "note", text: "\"just friends\" (sure.)"},
                {type: "ticket", title: "the text that changed everything", date: "07.10.26 · 00:55", red: true},
                {type: "sticker", text: "07.10<br>00:55"},
                {type: "note", text: "best multiple-choice question I ever asked"}
            ]
        },
        {
            title: "us, now", when: "one month in", scrawl: "only the beginning",
            photos: [   // page 2: first photo on the right, second on the left
                {src: "photos/7.jpg", caption: "the day you got your first flowers", stamp: "01 11 '26", ar: "1/1"},   // shows on the right: a photo from the day you gave her her first flowers
                {src: "photos/8.jpg", caption: "our comfort place, again", stamp: "12 10 '26", ar: "4/5"}    // shows on the left: the comforting place, your 2nd time there
            ],
            mementos: [
                {type: "ticket", title: "first flowers · from me", date: "01.11.2026", red: true},
                {type: "note", text: "our place, visit no. 2. still feels like home"},
                {type: "sticker", text: "month<br>one!"}
            ]
        },
        {
            title: "things I know about you", when: "a small field guide", scrawl: "I pay attention ♡",
            photos: [],   // page 3: no photos, just the kraft tags (you can add photos here too)
            mementos: [
                {type: "tag", label: "my favourite moment with you", text: "the first time you said i love you"},
                {type: "tag", label: "your comfort song", text: "Love Story (it’s track one for a reason)"},
                {type: "tag", label: "when you’re tired", text: "you go quiet and lean on me"},
                {type: "tag", label: "your favourite flower", text: "tulip (one day)"},
                {type: "tag", label: "the face you make", text: "when we don’t have anything to talk about"},
                {type: "sticker", text: "100%<br>you", heart: true}
            ]
        }
    ],

    // FILM ROLL: the strip of film frames on the cork board, left to right. Landscape photos fit best.
    // Each frame is a path, or { src: "...", caption: "..." } to add a caption. Add as many frames as you like.
    filmRoll: ["photos/9.jpg", "photos/10.jpg", "photos/11.jpg", "photos/12.jpg", "photos/14.jpg", "photos/15.jpg", "photos/16.jpg", "photos/17.jpg"],          // use [] to hide the film strip

    reasons: [
        "you were my best friend before anything else",
        "you said yes to a multiple choice question",
        "with you, I never have to pretend",
        "you notice every time I feel off, and you always know how to fix it",
        "you’re the first person I want to tell everything to",
        "you make ordinary days feel like something I’ll remember",
        "you know the worst version of me and still picked me",
        "you make me want to be better without ever asking me to",
        "I don’t just love you. I like who I am when I’m with you",
        "you’re the most lovable person I know, and you make me feel loved in return",
        "you’re strong in ways you don’t give yourself credit for",
        "I’d pick you on every version of every day"
    ],

    letters: [
        {
            when: "you miss me",
            body: "Hi, it’s me.\nIf you’re reading this, you miss me. I miss you too, probably more than I say.\nWhen we were just friends, I didn’t notice how much I looked forward to you. Now I notice it every day. You’re the first person I want to talk to when something happens, good or bad.\nSo text me. Even if it’s just a 'hi'. It means more than you think."
        },
        {
            when: "you’ve had a long day",
            body: "Whatever happened today, you did enough.\nAnd when you’re ready, tell me about it. I don’t need you to be okay all the time. I just want to be the person you come to when you’re not."
        },
        {
            when: "you can’t sleep",
            body: "You’re overthinking again, aren’t you.\nI know how your mind gets at night. It takes one small thing and turns it into everything.\nSo let me take one thing off the list: you don’t have to wonder about us. Whatever else feels uncertain right now, I’m not one of those things.\nYou don’t have to carry whatever it is alone, either. Call or text me, even if you don’t want to talk about it. I’ll pick up."
        },
        {
            when: "you’re bored",
            body: "Okay, a question for you to think about:\nIf we could go anywhere for one day, just us, where would you pick?\nAnd don’t just tell me the place. Tell me why. What would we do there, and what would you want to remember about it afterwards?\nText me your answer.\nI already know mine, and the reason behind it. I want to see if we pick the same place, and if we pick it for the same reasons."
        },
        {
            when: "you doubt yourself",
            body: "I’ve known you long enough to be sure about this.\nYou always think you can’t, and then you do.\nI believe in you, even on the days you don’t."
        },
        {
            when: "you need to smile",
            body: "If you need a reason to smile today, here’s one:\nYou make me really, really happy just by being in my life.\nI don’t think you realise how much of my day is better because of you. Sometimes I’ll be in the middle of something completely normal and I’ll think of you, and I just start smiling like an idiot.\nSo if today’s been hard, remember that somewhere out there, you’re the best part of someone’s day. You’re the best part of mine."
        },
    ],

    // A JAR OF US: a jar of folded paper stars after the letters. She taps it and one unfolds. null = off.
    // A plain line is a note. { text: "...", kind: "joke" } gets an "inside joke" stamp, { text: "...", kind: "coupon" } becomes a coupon she can cash in.
    // ↓ swap these for your real ones: the inside jokes only work if they're yours
    jar: {
        label: "take one ♡",             // on the jar's label
        notes: [
            "if u ever feel like too much, u're not. u're the exact right amount for me ♡",
            "risking our friendship was the scariest thing i've ever done. it was also the best.",
            "on ur worst day i'd still pick u. especially on ur worst day.",
            "i'm proud of u. not for anything in particular. just for being u, every single day.",
            "when u go quiet and lean on me, that's my favourite kind of conversation.",
            "if this jar ever runs empty, tell me. i'll fill it again. and again.",
            "half my texts to u have no point. i just wanted to hear from u.",
            {text: "the multiple-choice question. best exam i ever set. 100% pass rate ♡", kind: "joke"},
            {text: "the first time u said i love u. i acted calm. i was not calm.", kind: "joke"},
            {text: "\"WHT I DONT DISPISE U\" — still the best not-quite-yes i've ever gotten", kind: "joke"},
            {text: "love story is track one for a reason. no, i'm not telling u the reason.", kind: "joke"},
            {text: "one hug, any time, no questions asked", kind: "coupon"},
            {text: "one \"i'm sorry\" from me, even if i'm sure i'm right", kind: "coupon"},
            {text: "winning the next argument automatically. use it wisely", kind: "coupon"}
        ]
    },

    someday: [
        "a long ride together, just the two of us",
        "our first anniversary, 07.10.2027",
        "a lego date",
        "write each other letters and swap them",
        "a photo booth, for this exact strip",
        "make volume two of this book"
    ],

    // SOMEDAY PHOTO: the small square polaroid paper-clipped to the "someday, together" notebook (null to hide)
    somedayPhoto: null,

    finalLetter: {
        showScan: true,  // true = a scanned handwritten note, false = the lined letter paper
        scan: "",        // a photo of your real handwritten letter, e.g. "photos/letter.jpg"
                         // (with showScan on and no photo here, your letter below is written out in ink)
        voice: "",  // you reading it, e.g. "audio/voice.m4a"
        photo: {src: "photos/13.jpg", caption: "us ♡", stamp: ""},   // FINAL PHOTO: the polaroid next to the last letter, with the pressed tulip (null to hide)
        body: "a year ago u were my friend and i had no idea any of this would happen. during that year i never thought i would get so close with you, and then 07.10 happened.\n\nthis past month has honestly been one of the happiest ones for me. i made this little book bcz i wanted u to have something to come back to whenever u miss us.\n\nure my girlfriend, my best friend, the person i wanna share these things with. i love you for you.\n\ni hope one day u see urself the way i see u. not just as someone who is loved, but as someone who deserves every bit of it. u dont have to earn it, u dont have to prove anything. u are worth loving simply bcz u are u.\n\ni think the scariest part of liking u when we both had no idea was the thought of losing someone who was so close to me if i said something. and now i get to have both. u didnt just say yes to me, u trusted me with ur heart and with our friendship at the same time. i will never take that for granted.\n\nthis is only volume one. i cant wait to fill the next pages with u.\n\nand at last i love you so soo much i hope you know that."
    },

    // BOUQUET: a little button at the very end. Tapping it wraps, shakes, unwraps and pops out a bouquet of roses, lilies and tulips. null = off.
    bouquet: {
        button: "one more thing…",               // handwritten on the button
        title: "for you ♡",                      // shown when it pops
        note: "you got your first flowers on 01.11. these ones never wilt ♡"   // on the kraft tag that swings in
    },

    // a sealed envelope at the very end that only opens on a date. null = off.
    // To turn it on: sealedLetter: { opensOn: "07.10.2027", title: "our first year", body: "..." }
    sealedLetter: null,

    // SELF-DESTRUCT: a countdown in the corner; when it hits zero the whole site wipes to a blank page and stays gone.
    // on: true = armed, false = off (no countdown, site stays).  at = the deadline, e.g. "2027-12-13T20:45:00+05:45" (+05:45 = Nepal time).
    // CAREFUL: if the deadline is already in the past, turning it on blanks the site straight away and erases her saved progress.
    // So set a new, future date first. With no date ("") nothing happens, even when it's on.
    selfDestruct: {
        on: false,
        at: ""
    }
};