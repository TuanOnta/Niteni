import { useState } from "react";

import { messageOf } from "../../api/client";
import { Button } from "../../ui/button";
import { Field, TextInput } from "../../ui/field";
import { Problem } from "../../ui/notice";
import { useSaveWork } from "./queries";

/** One line about what you just did. Everything else logs itself. */
export function QuickEntry() {
  const [text, setText] = useState("");
  const add = useSaveWork(null);
  return (
    <form
      className="grid gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (text.trim()) {
          add.mutate({ text, at: new Date().toISOString() }, { onSuccess: () => setText("") });
        }
      }}
    >
      <Field label="What did you just do?">
        {(props) => (
          <TextInput
            {...props}
            placeholder="Met the platform team"
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
        )}
      </Field>
      {add.isError && <Problem>{messageOf(add.error)}</Problem>}
      <Button type="submit" busy={add.isPending} className="justify-self-start">
        Add
      </Button>
    </form>
  );
}
