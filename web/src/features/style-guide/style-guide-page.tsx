import { type ReactNode, useState } from "react";

import { Flower } from "../../batik/flower";
import { Ground } from "../../batik/ground";
import { Mark } from "../../batik/mark";
import { Tumpal } from "../../batik/tumpal";
import { Button } from "../../ui/button";
import { Field, PassphraseInput, Select, TextInput } from "../../ui/field";
import { Problem } from "../../ui/notice";
import { OUTCOME_ORDER, OutcomeTag } from "../../ui/outcome-tag";
import { PageHead } from "../../ui/page-head";
import { SEVERITY_ORDER, SeverityTag } from "../../ui/severity-tag";
import { StageStrip } from "../../ui/stage-strip";
import { TestCard } from "../../ui/test-card";
import { PEOPLE } from "../learn/film/people";
import { Portrait } from "../learn/film/strokes";
import { THINGS } from "../learn/film/things";

/** Every part of the look in one place. The rules behind it are in docs/design.md. */
export function StyleGuidePage() {
  return (
    <div className="grid gap-20">
      <PageHead
        name="Style guide"
        title="Brown cloth, gold leaf"
        lead="How Niteni looks, and why. Every example on this page is invented."
      />

      <Section
        title="The mark"
        text="An N, cut out by two tumpal. One comes from below and one from above, like the two sides of an assessment."
      >
        <div className="flex flex-wrap items-end gap-8">
          <Mark className="size-56" />
          <Mark className="size-24" />
          <Mark className="size-12" />
          <Mark plain className="size-8" />
          <Mark plain className="size-4" />
        </div>
      </Section>

      <Section
        title="The flower"
        text="Eight petals around an eye. A batik maker draws the outline first and dyes it later, so the petals can show how far something is."
      >
        <div className="grid gap-6 md:grid-cols-[2fr_1fr_1fr]">
          <Piece dark>
            <Ground className="absolute inset-0" />
            <Flower className="absolute top-8 left-1/2 w-176 max-w-none -translate-x-1/2" />
          </Piece>
          <Piece>
            <Flower part="heart" filled={0} className="m-auto w-11/12" />
          </Piece>
          <Piece>
            <Flower part="heart" filled={5} className="m-auto w-11/12" />
          </Piece>
        </div>
      </Section>

      <Section
        title="Tumpal"
        text="Teeth at the edge of an area, pointing into the next one. They are the only ornament that may touch the content."
      >
        <div className="grid gap-6 md:grid-cols-2">
          <Piece dark>
            <Tumpal
              from="gold"
              point="down"
              motif="shoot"
              length={150}
              className="absolute top-0"
            />
            <Tumpal
              from="gold"
              point="up"
              motif="plain"
              length={60}
              className="absolute bottom-0"
            />
          </Piece>
          <Piece>
            <Tumpal from="cloth" point="down" motif="eye" length={100} className="absolute top-0" />
            <Tumpal from="cloth" point="up" motif="eye" length={44} className="absolute bottom-0" />
          </Piece>
        </div>
      </Section>

      <Section title="Colours" text="Each colour has one meaning, everywhere in the app.">
        <Colours />
      </Section>

      <Section
        title="Stages"
        text="Full of leaves when done, gold while it runs, only outlined when it is still ahead."
      >
        <Stages />
      </Section>

      <Section
        title="One test, both sides"
        text="What red did is on dark cloth. What blue saw is on light cloth."
      >
        <TestCard
          activity="Read a planted test password in a deployment file."
          details="Unsecured Credentials: Credentials In Files (T1552.001)"
          outcome="missed"
          seen="No alert, and nothing in the logs."
        />
      </Section>

      <Section
        title="Figures"
        text="Everyone and everything that plays in the films of the lessons, carved and painted, with the names that a storyboard uses. What is carried from one to the other is made of gold."
      >
        <Figures />
      </Section>

      <Section
        title="Results and severity"
        text="Every result has its own sign, and every severity its own number of dips, so nobody has to tell colours apart."
      >
        <ul className="flex flex-wrap gap-3">
          {OUTCOME_ORDER.map((outcome) => (
            <li key={outcome}>
              <OutcomeTag outcome={outcome} />
            </li>
          ))}
        </ul>
        <ul className="flex flex-wrap gap-3">
          {SEVERITY_ORDER.map((severity) => (
            <li key={severity}>
              <SeverityTag severity={severity} />
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Controls" text="One gold button for each screen or dialog.">
        <Controls />
      </Section>
    </div>
  );
}

function Section({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <section className="grid gap-7">
      <div className="grid gap-2">
        <h2 className="font-title text-4xl">{title}</h2>
        <p className="max-w-[60ch] text-lg text-ink-soft">{text}</p>
      </div>
      {children}
    </section>
  );
}

/** A piece of cloth to show a motif on. */
function Piece({ dark = false, children }: { dark?: boolean; children: ReactNode }) {
  return (
    <div className={`relative flex h-80 overflow-hidden ${dark ? "cloth" : "bg-pane"}`}>
      {children}
    </div>
  );
}

const STAGES = [
  "Plan",
  "Approve scope",
  "Execute",
  "Detect",
  "Report",
  "Remediate",
  "Retest",
  "Learn",
].map((name) => ({ name }));

function Stages() {
  const [selected, setSelected] = useState(3);
  return <StageStrip stages={STAGES} finished={3} selected={selected} onSelect={setSelected} />;
}

/** Everyone and everything that plays in the films of the lessons. */
function Figures() {
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] gap-x-4 gap-y-6">
      {[...PEOPLE, ...THINGS].map((looks) => (
        <li key={looks} className="grid justify-items-center gap-1.5">
          <Portrait looks={looks} size={112} />
          <span>{looks}</span>
        </li>
      ))}
    </ul>
  );
}

const COLOURS = [
  { name: "Gold", swatch: "bg-gold", meaning: "Look here: act, missed, running now, no owner" },
  { name: "Soga", swatch: "bg-done", meaning: "Done, prevented or detected. Also the focus ring." },
  { name: "Cloth", swatch: "bg-cloth", meaning: "The side panel, table heads, and what red did" },
  { name: "Ink", swatch: "bg-ink", meaning: "Text, signs and strong lines" },
  { name: "Pane", swatch: "bg-pane", meaning: "Quiet areas" },
  { name: "Page", swatch: "bg-page border-2 border-line", meaning: "The page, and what blue saw" },
];

function Colours() {
  return (
    <ul className="grid gap-x-10 border-t-2 border-ink md:grid-cols-2">
      {COLOURS.map(({ name, swatch, meaning }) => (
        <li key={name} className="flex items-center gap-5 border-b border-line py-4">
          <span className={`size-16 shrink-0 ${swatch}`} aria-hidden="true" />
          <div>
            <h3 className="text-xl font-bold">{name}</h3>
            <p className="text-ink-soft">{meaning}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

function Controls() {
  return (
    <div className="grid gap-10 md:grid-cols-2">
      <div className="grid content-start gap-6">
        <div className="flex flex-wrap items-center gap-4">
          <Button look="primary">Primary</Button>
          <Button>Secondary</Button>
          <Button look="quiet">Quiet</Button>
          <Button disabled>Disabled</Button>
        </div>
        <Problem>Something went wrong, and this is how to continue.</Problem>
      </div>
      <div className="grid gap-5">
        <Field label="Text" hint="A hint says what belongs here.">
          {(props) => <TextInput {...props} placeholder="web01.example.test" />}
        </Field>
        <Field label="With a problem" error="Give it a name.">
          {(props) => <TextInput {...props} />}
        </Field>
        <Field label="Choice">
          {(props) => (
            <Select {...props}>
              <option>Host</option>
              <option>Domain</option>
            </Select>
          )}
        </Field>
        <Field label="Passphrase">{(props) => <PassphraseInput {...props} />}</Field>
      </div>
    </div>
  );
}
