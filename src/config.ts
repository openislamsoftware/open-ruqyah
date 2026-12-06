// Project-wide settings that forks may want to change.

export const APP_NAME = 'Open Ruqyah'
export const REPO_URL = 'https://github.com/openislamsoftware/open-ruqyah'
export const APP_VERSION = __APP_VERSION__

/**
 * Public contact address. Shown on the Ask and About pages so people can write
 * in and get replies by email, and used for content suggestions from people
 * without a GitHub account. Leave empty to hide the email options.
 */
export const CONTACT_EMAIL = 'openruqyahadmin@gmail.com'

/**
 * The PocketBase server behind "Ask a question" (see server/README.md). Leave
 * empty to hide the Ask tab, for example in a fork without a server.
 */
export const API_URL: string = import.meta.env.VITE_API_URL ?? 'https://ruqyah-api.npznyx.easypanel.host'

/** Shown before someone asks, so they know when to expect a reply. */
export const REPLY_TIME = 'usually within a few days'

/** Set to true once the server can send email (password resets, reply notices). */
export const EMAIL_ENABLED = false
