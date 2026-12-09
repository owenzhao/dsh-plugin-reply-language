/**
 * Reply language follows the interface language.
 *
 * DSH stores the choice from Settings → 语言 in the `locale` settings namespace
 * (`preference`) and only the client reads it: interface strings, Intl
 * formatting, and the translate tool's target. The assembled system prompt
 * carries no language instruction at all, so the model decides per message:
 * the question anchors the final answer, while the prose it writes between
 * tool calls has no anchor and follows the surrounding English — the prompt
 * itself, the tool results, and the code it is reading.
 *
 * This row registers one prompt section whose text is a provider, evaluated at
 * every assembly, so a change in Settings applies to the next request without a
 * restart and without a per-project AGENTS.md line.
 */

/** Cordis plugin name. */
export const name = 'reply-language'

/** The prompt registry and the settings forms it reads the preference from. */
export const inject = ['systemPrompt', 'settings']

/**
 * Section order: after the persona prefix (0), before plan policy (500), so the
 * language rule reads as part of the agent's identity rather than as a tool note.
 */
const ORDER = 100

/** Prompt section name; unique across the registry. */
const SECTION = 'reply-language'

/** Interface languages DSH ships a dictionary for, named as a prompt can use them. */
const LANGUAGES = {
  zh: 'Simplified Chinese (简体中文)',
  en: 'English',
  ja: 'Japanese (日本語)',
  ru: 'Russian (Русский)',
  de: 'German (Deutsch)',
  fr: 'French (Français)',
  es: 'Spanish (Español)',
  pt: 'Portuguese (Português)',
}

/**
 * Read the explicit interface language from the profile's settings.
 *
 * An absent value means "follow the browser", which the Host does not observe,
 * so it contributes no section: the model keeps deciding for itself.
 * @param ctx - plugin context carrying the settings forms.
 * @returns a locale id such as `zh` or `zh-Hans`, or undefined.
 */
function interfaceLanguage(ctx) {
  let forms
  try {
    forms = ctx.settings.describe()
  } catch {
    // Settings unavailable (still booting, or a profile without the editor):
    // contribute nothing rather than fail the request.
    return undefined
  }
  const entry = forms.find((form) => form.ns === 'locale')
  const value = entry?.value
  if (value === null || typeof value !== 'object') return undefined
  const preference = value.preference
  return typeof preference === 'string' && preference !== '' ? preference : undefined
}

/**
 * The section text for one assembly.
 * @param ctx - plugin context carrying the settings forms.
 * @returns the instruction, or empty text when no language was chosen.
 */
function render(ctx) {
  const preference = interfaceLanguage(ctx)
  if (preference === undefined) return ''
  const language = LANGUAGES[preference.split('-')[0]] ?? preference
  return `Reply in ${language}. The user's interface language is ${language}, so every message you write to the user uses it, including short progress notes between tool calls. Code, identifiers, file paths, shell commands, logs, and commit messages stay in English.`
}

/**
 * Register the section for the lifetime of `ctx`.
 * @param ctx - profile context; the section is disposed with it.
 */
export function apply(ctx) {
  ctx.effect(
    () => ctx.systemPrompt.section({ name: SECTION, order: ORDER, text: () => render(ctx) }),
    'reply-language.section()',
  )
}
