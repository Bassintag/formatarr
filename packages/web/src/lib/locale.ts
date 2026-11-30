import { setDefaultOptions } from "date-fns";
import { enUS, fr } from "date-fns/locale";
import z from "zod";
import { en as zodEn, fr as zodFr } from "zod/locales";
import { getLocale, type Locale } from "@/paraglide/runtime.js";

const dateLocales: Record<Locale, typeof enUS> = { en: enUS, fr };
const zodLocales: Record<Locale, typeof zodEn> = { en: zodEn, fr: zodFr };

const locale = getLocale();

document.documentElement.lang = locale;
setDefaultOptions({ locale: dateLocales[locale] });
z.config(zodLocales[locale]());
