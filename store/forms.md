# Open Ruqyah: store forms

Answers for the Google Play Console and App Store Connect questionnaires, checked against the code on 2026-12-14
(branch `store-apps`, from main 6a6fc1c). Listing text is in `listing.md`, the privacy policy in `privacy.md`.

Facts behind every answer:

- No ads, no analytics, no crash reporting, no purchases. Settings, progress and saved audio stay on the phone
  (localStorage and Cache Storage in the app's WebView).
- Network traffic, all over HTTPS and all started by the person:
  - Recitation audio from everyayah.com, only when the person taps Save or Play (`src/lib/audio.ts`). The request
    carries no account or ID, only what any web request carries (IP address, user agent).
  - The Ask tab, which talks to the project's PocketBase server (`API_URL` in `src/config.ts`). Reading the public
    Common questions list needs no account. Asking needs an account: name (shown to responders), email, password.
    Questions and replies are stored on that server. Responders cannot see the email address. An admin may publish a
    question and answer in the public list with names and personal details removed.
  - Links the person opens: GitHub (source, issue forms for suggestions), mailto links, tanzil.net, QuranEnc,
    Shamela pages. They open outside the app.
- Account deletion: in the app (Ask tab, signed in, Account > Delete account). The server deletes the account,
  and its questions and their replies with it (`cascadeDelete` on `threads.owner` and `messages.thread`).
- Android permissions: INTERNET only. No camera, microphone, location, contacts, storage or notifications.
- iOS: no permission prompts and no usage descriptions. `ITSAppUsesNonExemptEncryption` NO: the app has no
  encryption of its own, only HTTPS through the system.

## Google Play

**App access:** All functionality is available without special access. The Ask tab offers an optional account
anyone can create in the app; reviewers do not need one.

**Ads:** No, the app contains no ads.

**Content rating (IARC questionnaire):**
- Category: "Reference, News, or Educational".
- Violence, fear, sexuality, language, controlled substances, crude humour: No to every question. (The app mentions
  jinn, sihr and the evil eye as religious topics, in plain educational text with no imagery.)
- Gambling: No.
- Users can interact or exchange content: Yes. The Ask tab lets a person send private questions to the project's
  volunteer responders and read their replies. No public posting, profiles or user-to-user chat.
- Shares the user's current location: No.
- Allows purchase of digital goods: No.
- Unrestricted internet access: No.
- Expected rating: Everyone / PEGI 3 / IARC 3+, with the "Users Interact" notice.

**Target audience and content:**
- Age groups: 16-17 and 18 and over (owner to confirm). Not aimed at children; the Ask tab is private messaging
  with adult volunteers, so younger groups would bring Families policy duties.
- Could the store listing unintentionally appeal to children: No.
- Not in the Families programme.

**Data safety:**
- Does the app collect or share any of the required user data types: Yes (only through the optional Ask account).
- Is all user data encrypted in transit: Yes (HTTPS).
- Account creation: optional, "Username and password" (email and password). Every other feature works without it.
- Delete account URL: https://appempire.site/openruqyah/delete-account/ (text in `delete-account.md`: the in-app
  steps, and deletion by email for someone without the app). In the app: Ask tab > Account > Delete account.
- Can users request data deletion without deleting their account: Yes (delete any single question in the app).

| Data type | Collected | Shared | Ephemeral | Required or optional | Purposes |
|---|---|---|---|---|---|
| Personal info > Name | Yes | No | No | Optional | App functionality, Account management |
| Personal info > Email address | Yes | No | No | Optional | App functionality, Account management |
| Personal info > User IDs | Yes | No | No | Optional | App functionality, Account management |
| Messages > Other in-app messages | Yes | No | No | Optional | App functionality |

Not collected: location, financial info, health info, photos, files, contacts, app activity, web browsing, device IDs,
diagnostics. The audio request to everyayah.com carries no personal data beyond a normal web request, so it is not a
collected data type. Not used for analytics or ads, and never sold.

**Government app:** No. **Financial features:** None. **Health app:** No (religious recitation; the app tells people
to keep their medical care). **News app:** No.

**Permission declarations:** none needed (INTERNET only).

**Store settings:**
- App or game: App. Category: Books & Reference. Tags: Religion, Islam, Reference (whichever Play offers).
- Contact email: see "Support contact" below.
- Website: https://appempire.site/openruqyah/ (or the GitHub page, see the privacy URL plan).
- Privacy policy: https://appempire.site/openruqyah/privacy/
- Phone: leave empty.
- Price: Free. Countries: all.

## Apple App Store

**App Privacy:**
- Data collection: Yes.

| Data type | Use | Linked to the user | Tracking |
|---|---|---|---|
| Contact Info > Name | App Functionality | Yes | No |
| Contact Info > Email Address | App Functionality | Yes | No |
| User Content > Other User Content (questions and replies in Ask) | App Functionality | Yes | No |
| Identifiers > User ID (the Ask account ID) | App Functionality | Yes | No |

No other data types. No tracking. Privacy policy URL: https://appempire.site/openruqyah/privacy/

**Age rating questionnaire:**
- Violence (cartoon, realistic, prolonged), sexual content, nudity, profanity, alcohol, tobacco and drugs, simulated
  gambling, mature or suggestive themes, horror or fear themes, medical or treatment information: None.
  (Ruqyah is recitation and supplication; the app gives no medical advice beyond "keep seeing your doctor".)
- Health or wellness topics: No.
- Messaging and chat: Yes (private questions to the project's responders in the Ask tab).
- User-generated content: No public content. The only shared items are question-and-answer pairs an admin
  publishes with personal details removed.
- Unrestricted web access: No. Advertising: No. Parental controls: No. Age assurance: No. Contests: No. Gambling: No.
  Loot boxes: No.
- Expected rating: whatever App Store Connect computes with Messaging and chat on (the listing script records it).

**Categories:** primary Reference, secondary Lifestyle. Reason: the core of the app is a sourced reference of verses
and supplications with gradings, which is what Reference is for; Lifestyle is where most people browse for
Islamic and devotional apps on the App Store, so the secondary category puts it in front of them. On Play there is
one category: Books & Reference (Education fits the lessons, but the bulk of the app is the reference collection).

**Content rights:** The app contains third-party content it has the right to use: Qur'an text from the Tanzil
Project (verbatim, licence notice in About), the QuranEnc English (republished under its terms), hadith Arabic from
printed collections. Answer "Yes, it contains third-party content, and I have the necessary rights" (owner to confirm).

**Export compliance:** `ITSAppUsesNonExemptEncryption` NO in Info.plist, so no question per build.

**Price and availability:** Free, all territories except China mainland (it needs a licence for apps with
user-to-user or similar content, and the App Empire default leaves it out).

## Support contact

- In the app: openruqyahadmin@gmail.com (`CONTACT_EMAIL` in `src/config.ts`).
- Suggested for both stores' support email: openruqyahadmin@gmail.com, so store questions reach the same people
  who answer in the app. Owner to confirm; support@appempire.site works too.
- App Review contact: support@appempire.site (App Empire default).
