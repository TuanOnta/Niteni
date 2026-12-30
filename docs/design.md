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

## Movement

Movement answers something you did: a petal is dyed as you type, the flower turns like
a dial, and the cloth is drawn aside when it opens. Nothing moves by itself, and people
who asked their computer for less motion see none of it.

## Words

- Say what happened and what to do next. Never blame.
- A button says what it does, and keeps that name: "Log test", not "Submit".
- Explain a technical word the first time, or use a plain one.
