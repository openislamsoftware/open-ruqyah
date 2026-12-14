# Store files

Everything the Google Play and App Store listings need, kept with the app so it changes with it.

| File | What |
|---|---|
| `listing.md` | Names, subtitle, short and full description, keywords, review notes |
| `forms.md` | Content rating, target audience, Data safety, App Privacy, age rating, categories |
| `privacy.md`, `support.md`, `delete-account.md` | Text for the public privacy, support and account deletion pages |
| `feature-graphic.png`, `play-icon-512.png` | Play graphics |
| `screenshots/android/`, `screenshots/ios/` | Store screenshots (Android phone 1080x1920, iPhone 6.9-inch 1320x2868) |
| `screenshots/raw/` | The untouched captures; `make-graphics.py` makes the rest from them |

`python3 store/make-graphics.py` remakes the graphics and screenshots.

Religious text in the listings and screenshots comes from the app as it is; change it in `content/`, not here.
