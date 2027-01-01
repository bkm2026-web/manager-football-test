# Global language foundation

`js/mf-i18n.js` owns the RO/EN display dictionary. `MFI18n.translate(text, locale)` returns a localized string or the original Romanian text. `MFI18n.setLanguage` stores only `mf.global.language.v1`; the browser selector applies it immediately. New visitors default to Romanian for Romanian browser locales, English otherwise. Country option values and saved club names remain untouched.

Current coverage: onboarding, country labels, main navigation, selected report labels. Match commentary, in-career panels, generated messages, help, World Studio, store and full report text are not yet fully translated. Prefer explicit translation keys at render time for future panels; avoid translating user data or using translated values as identifiers. The current scoped DOM adapter is transitional.

Run `node --test tests/global-i18n.test.mjs tests/global-onboarding.test.mjs` and `npm run check:static`. Browser acceptance still required.
