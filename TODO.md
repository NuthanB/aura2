# TODO

## Security (backend: Aura/AuraBirthing)
- [ ] Lock down `GET /api/callback-requests`: it's public, so anyone can download every lead's name and phone number. Require admin auth.
- [ ] Move the Gmail app password out of `app/api/contact/route.js` and `app/api/send-email/route.js` into environment variables, then rotate the password.

## Forms
- [ ] Add a free-text `message` field to the CallbackRequest API. `reason` only accepts `speak-to-team` / `no-questionnaire-yet`, so the website currently puts the form name in `journeyId` and the details in `programId`. Show both in the admin page; right now it only shows `journeyId`.
- [ ] After deploying, submit one real test form and check it shows up in the admin "Callback requests" list and the info@ inbox.

## Payments & shop
- [ ] Connect a real payment gateway. Register, book-consultation and checkout currently skip payment ("we'll call you and share a payment link").
- [ ] Replace the sample product prices with real content.

## Performance
- [ ] Compress the videos in `assets/media/` (154 MB total, largest 15 MB), e.g. `ffmpeg -crf 28`, then update the files with the same names.

## Maintenance
- [ ] After editing page titles/text in `assets/app.js` or the shell in `index.html`, run `node scripts/build-pages.mjs` to regenerate the page files and `sitemap.xml`.

## SEO
- [ ] Vercel → Domains: change the aurabirthing.com → www redirect from 307 (temporary) to 308 (permanent).
- [ ] Google Search Console: submit https://www.aurabirthing.com/sitemap.xml and request indexing for `/`, `/prenatal` and `/postnatal`.
- [ ] Have Shree review the health advice in the four blog posts before they go live.
- [ ] Write the real Terms, Privacy and Refund text. Those pages are `noindex` until then: remove them from `NOINDEX` in `scripts/build-pages.mjs` and rebuild.
- [ ] Confirm whether postnatal yoga also runs in-centre. The site says online only, but the register form offers the centre for every program.
- [ ] Confirm the opening hours (site: Mon–Fri 8:00–7:30, Sat 8:00–3:00; Google shows different hours) and match them on the site (`HRS` in `assets/app.js`, `openingHoursSpecification` in `scripts/build-pages.mjs`), Google, Justdial, Facebook and magicpin.
- [ ] Correct the birth statistics: 80–90% vaginal births and 22% C-sections total more than 100%. State the year and number of Moms.
- [ ] Decide whether to bring back the instructor course page and the team page (trainer names, photos, certifications).
