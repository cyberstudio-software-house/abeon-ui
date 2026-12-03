import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { PublishStatus, LocaleStatus } from "../../src/components/publish-status";
import { LocaleSwitch } from "../../src/components/locale-switch";
import { FilterBar } from "../../src/components/filter-bar";
import { SaveBar, SavedIndicator } from "../../src/components/save-bar";
import { SplitButton } from "../../src/components/split-button";
import { RowActions } from "../../src/components/row-actions";
import { Card, CardContent, CardHeader, CardTitle } from "../../src/components/card";
import { Input } from "../../src/components/input";

const meta: Meta = { title: "Composite/Lists and saving" };
export default meta;
type Story = StoryObj;

export const Statuses: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <div className="flex gap-4">
        <PublishStatus status="published" />
        <PublishStatus status="changed" />
        <PublishStatus status="draft" />
        <PublishStatus status="scheduled" />
      </div>
      <div className="flex gap-1">
        <LocaleStatus locale="pl" state="published" />
        <LocaleStatus locale="en" state="draft" />
        <LocaleStatus locale="de" state="missing" />
      </div>
    </div>
  ),
};

export const ListToolbar: Story = {
  render: () => {
    const [query, setQuery] = React.useState("");
    const [locale, setLocale] = React.useState("pl");
    const rows = ["O Veno-Med", "Centrum Szkoleniowe", "Kontakt"].filter((title) => title.toLowerCase().includes(query.toLowerCase()));
    return (
      <div className="max-w-3xl">
        <FilterBar search={{ value: query, onChange: setQuery, placeholder: "Szukaj stron" }} count={rows.length} end={<LocaleSwitch locales={["pl", "en"]} value={locale} onValueChange={setLocale} />} />
        <table className="w-full text-body">
          <tbody>
            {rows.map((title) => (
              <tr key={title} className="border-b">
                <td className="px-3 py-2.5">{title}</td>
                <td className="px-3 py-2.5"><PublishStatus status="published" /></td>
                <td className="px-3 py-2.5 text-right"><RowActions edit={{ label: "Edytuj", onClick: () => undefined }} actions={[{ label: "Usuń", variant: "danger", onClick: () => undefined }]} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  },
};

export const SaveFlow: Story = {
  render: () => {
    const [value, setValue] = React.useState("Veno-Med");
    const [saved, setSaved] = React.useState("Veno-Med");
    const [savedAt, setSavedAt] = React.useState<number | null>(null);
    return (
      <div className="max-w-xl">
        <Card>
          <CardHeader><CardTitle>Nazwa serwisu</CardTitle></CardHeader>
          <CardContent className="flex items-center gap-3">
            <Input value={value} onChange={(event) => setValue(event.target.value)} aria-label="Nazwa serwisu" />
            <SavedIndicator savedAt={savedAt} />
          </CardContent>
        </Card>
        <SaveBar dirty={value !== saved} onSave={() => { setSaved(value); setSavedAt(Date.now()); }} onDiscard={() => setValue(saved)} />
      </div>
    );
  },
};

export const Publish: Story = {
  render: () => (
    <SplitButton onClick={() => undefined} menuLabel="Więcej opcji publikacji" actions={[{ label: "Wycofaj z publikacji", variant: "danger", onSelect: () => undefined }]}>
      Opublikuj PL
    </SplitButton>
  ),
};

export const InteractiveCard: Story = {
  render: () => (
    <a href="#" className="block w-64 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <Card interactive>
        <CardHeader><CardTitle>Nowa strona</CardTitle></CardHeader>
      </Card>
    </a>
  ),
};
