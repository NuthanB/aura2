# TODO

## Security (backend: Aura/AuraBirthing)
- [ ] Lock down `GET /api/callback-requests`: it's public, so anyone can download every lead's name and phone number. Require admin auth.
- [ ] Move the Gmail app password out of `app/api/contact/route.js` and `app/api/send-email/route.js` into environment variables, then rotate the password.

## Forms
- [ ] Add a free-text `message` field to the CallbackRequest API. `reason` only accepts `speak-to-team` / `no-questionnaire-yet`, so the website currently puts the form name in `journeyId` and the details in `programId`. Show both in the admin page; right now it only shows `journeyId`.
- [ ] After deploying, submit one real test form and check it shows up in the admin "Callback requests" list and the info@ inbox.

## Payments & shop
- [ ] Connect a real payment gateway. Register, book-consultation and checkout currently skip payment ("we'll call you and share a payment link").
- [ ] Replace the sample product prices and the sample blog article text with real content.

## Performance
- [ ] Compress the videos in `assets/media/` (154 MB total, largest 15 MB), e.g. `ffmpeg -crf 28`, then update the files with the same names.

## Maintenance
- [ ] After editing page titles/text in `assets/app.js` or the shell in `index.html`, run `node scripts/build-pages.mjs` to regenerate the page files and `sitemap.xml`.
