import { upperFirst } from "es-toolkit";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/Card";
import { Field, FieldDescription } from "@/components/Field";
import {
  Select,
  SelectItem,
  SelectLabel,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/Select";
import { m } from "@/paraglide/messages.js";
import { getLocale, locales, setLocale } from "@/paraglide/runtime.js";

const localeItems = locales.map((value) => {
  const names = new Intl.DisplayNames(value, { type: "language" });
  return { value, label: upperFirst(names.of(value) ?? value) };
});

export function LanguageSettings() {
  return (
    <Card>
      <CardHeader variant="toolbar">
        <CardTitle>{m.languageTitle()}</CardTitle>
      </CardHeader>
      <CardBody className="grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] items-start gap-4">
        <Field>
          <Select
            items={localeItems}
            value={getLocale()}
            onValueChange={(locale) => {
              if (locale) setLocale(locale);
            }}
          >
            <SelectLabel>{m.languageLabel()}</SelectLabel>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectPopup>
              {localeItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectPopup>
          </Select>
          <FieldDescription>{m.languageHint()}</FieldDescription>
        </Field>
      </CardBody>
    </Card>
  );
}
