import {
  AudioCodecSchema,
  ContainerSchema,
  type RuleType,
  VideoCodecSchema,
} from "@formatarr/contract";
import {
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/Select";
import { withForm } from "@/lib/form";
import { formatChannels, formatCodec, ruleNames } from "@/lib/rule";
import { m } from "@/paraglide/messages.js";
import { libraryFormOptions } from "../-lib/libraryForm";

const BITS_PER_MEGABIT = 1_000_000;

function toItems(values: string[]) {
  return values.map((value) => ({ value, label: formatCodec(value) }));
}

const rules: Record<
  RuleType,
  {
    hint: string;
    items?: { value: string | number; label: string }[];
  }
> = {
  container: {
    hint: m.ruleContainerHint(),
    items: toItems(ContainerSchema.options),
  },
  videoCodec: {
    hint: m.ruleVideoCodecHint(),
    items: toItems(VideoCodecSchema.options),
  },
  maxResolution: {
    hint: m.ruleMaxResolutionHint(),
    items: [2160, 1080, 720].map((value) => ({ value, label: `${value}p` })),
  },
  maxBitrate: {
    hint: m.ruleMaxBitrateHint(),
  },
  audioCodec: {
    hint: m.ruleAudioCodecHint(),
    items: toItems(AudioCodecSchema.options),
  },
  audioChannels: {
    hint: m.ruleAudioChannelsHint(),
    items: [1, 2, 6, 8].map((value) => ({
      value,
      label: formatChannels(value),
    })),
  },
  subtitleLanguages: {
    hint: m.ruleSubtitleLanguagesHint(),
  },
};

export const LibraryRulesField = withForm({
  ...libraryFormOptions,
  render: function Render({ form }) {
    return (
      <section className="flex flex-col gap-4 desktop:gap-2">
        <h3 className="font-display text-heading">{m.rulesTitle()}</h3>
        {form.state.values.rules.map(({ type }, index) => {
          const { hint, items } = rules[type];
          const name = ruleNames[type];

          return (
            <div
              key={type}
              className="grid grid-cols-[40px_minmax(0,1fr)] items-center gap-x-4 gap-y-2 desktop:grid-cols-[40px_minmax(0,1fr)_160px]"
            >
              <form.AppField name={`rules[${index}].enabled`}>
                {(field) => (
                  <field.Switch aria-label={m.ruleToggle({ name })} />
                )}
              </form.AppField>
              <div>
                <div className="font-semibold">{name}</div>
                <div className="text-muted">{hint}</div>
              </div>
              <form.Subscribe
                selector={(state) => state.values.rules[index]?.enabled}
              >
                {(enabled) => (
                  <form.AppField name={`rules[${index}].value`}>
                    {(field) => (
                      <field.Root
                        className="col-start-2 desktop:col-start-auto"
                        disabled={!enabled}
                      >
                        {items ? (
                          <field.Select items={items}>
                            <SelectTrigger aria-label={name}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectPopup>
                              {items.map((item) => (
                                <SelectItem key={item.value} value={item.value}>
                                  {item.label}
                                </SelectItem>
                              ))}
                            </SelectPopup>
                          </field.Select>
                        ) : type === "maxBitrate" ? (
                          <field.Input
                            aria-label={m.ruleMaxBitrateInput()}
                            type="number"
                            step="any"
                            value={
                              Number.isNaN(field.state.value)
                                ? ""
                                : Number(field.state.value) / BITS_PER_MEGABIT
                            }
                            onChange={(e) =>
                              field.handleChange(
                                Math.round(
                                  e.target.valueAsNumber * BITS_PER_MEGABIT,
                                ),
                              )
                            }
                          />
                        ) : (
                          <field.Input
                            aria-label={name}
                            placeholder="eng, fre"
                            value={(field.state.value as string[]).join(",")}
                            onChange={(e) => {
                              const { value } = e.target;
                              field.handleChange(value ? value.split(",") : []);
                            }}
                          />
                        )}
                      </field.Root>
                    )}
                  </form.AppField>
                )}
              </form.Subscribe>
            </div>
          );
        })}
      </section>
    );
  },
});
