# How Niteni looks

Niteni looks like *batik sogan* with *prada*: brown cloth with gold leaf. The app has a
**Style guide** page, linked at the bottom of every page, that shows everything
below.

## The idea

Batik is made in steps. First the outline is drawn with wax, then the cloth is filled
and dyed, layer by layer. An assessment is made the same way, so the motifs carry
meaning:

- **The flower** has eight petals, one for each stage. A petal is only outlined until
  its stage is finished.
- **The two grounds** of batik, dark and light, are the two sides. What red did is on
  dark cloth, what blue saw is on light cloth.
- **The eyes** along the edge of the side panel look at the page, because *niteni* means
  to observe. The gold one looks at the page you are on.
- **The mark** is an N, cut out by two tumpal. One comes from below and one from above.

Lines waver a little on purpose, like wax from a *canting*, the pen batik is drawn with.

## Colours

They are in [`styles.css`](../web/src/styles.css). Each has one meaning:

| Colour | Means |
| --- | --- |
| Gold | Look here: act, missed, running now, no owner |
| Soga (brown) | Done, prevented, detected |
| Cloth (dark) | The side panel, table heads, and what red did |
| Page (light) | The page, and what blue saw |

- **There is no red and no blue**, although the app is about red and blue teams. Words
  and grounds tell the sides apart.
- Colour is never the only difference. Results have a sign and a word, severities have
  a number of dots.
- Text has a contrast of at least 4.5 to 1, and a test checks it in both themes.

## Motifs

| Motif | Where |
| --- | --- |
| Flower, whole | The side panel, and the screens before you are in |
| Flower, heart | Progress of an assessment, empty screens |
| Tumpal with eyes | The edge of the side panel, dialogs and test cards |
| Tumpal with bamboo shoots | The door |
| Isen, the fine filling | Around the whole flower |

- **Never behind text or data.** Motifs live in areas of their own, or at an edge.
- **Boldness has its place.** The cloth is loud so that the page beside it can be calm.
- **All motifs were drawn for Niteni.** Don't copy an existing cloth.
- **Leave out the *larangan* motifs**, which are kept for the Javanese courts: parang,
  kawung, semen, udan liris, cemukiran and their kin.
- Call it *batik-inspired*. Names of protected kinds, such as Batik Nitik Yogyakarta,
  belong to the people who make them.

## Type

[Plus Jakarta Sans](https://github.com/tokotype/PlusJakartaSans), drawn in Indonesia by
Tokotype. Titles use its *Lingkar* letters, which have cut corners. The font file is
part of the program, because nothing is loaded from other servers.

## Shape

Cloth has no rounded corners, so nothing here does either. Lines are two pixels, and
areas are divided by lines and space instead of boxes in boxes.

## The films

Every lesson is explained by a film: a puppet play on batik cloth, with a narrator.

- **Everyone is carved and painted**, in a few flat shades. The lamp hangs above them on the
  left. People have faces, hands and a skirt with a pattern, and they hop, because carved
  people can't walk.
- **The ground says who acts.** It is night when the attacker acts, brown on an ordinary day,
  and light when the defender does. The new dye runs over the cloth from the one who begins.
  A sign with words says the same.
- **Things happen on real screens.** A mail is typed, a number changes, a rule is ticked. The
  screens stand up and fold down again, like the pages of a pop-up book.
- **Gold is what to look at:** what flies from one to the other, what is marked, what someone
  holds.
- **The eye opens** at the end of a scene, and says what can be seen of it. The last card shows
  all of it once more, with one sentence to keep.
- **Films have colours of their own**, in
  [`colours.ts`](../web/src/features/learn/film/colours.ts) and
  [`ground.tsx`](../web/src/features/learn/film/ground.tsx). They are the same in both themes,
  like a picture in a book.
- **Nothing is only heard, and nothing is only seen.** What is spoken stands below the picture,
  and the whole text below the film. In a small window, the words move out of the picture.

## Movement

Movement answers something you did: a petal is dyed as you type, the flower turns like
a dial, and the cloth is drawn aside when it opens. Nothing moves by itself, and a film waits
until somebody starts it. People who asked their computer for less motion see none of it. For
them, a film is a row of still pictures, one for each sentence.

## Words

- Say what happened and what to do next. Never blame.
- A button says what it does, and keeps that name: "Log test", not "Submit".
- Explain a technical word the first time, or use a plain one.
