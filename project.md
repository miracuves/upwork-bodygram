Build a mobile-friendly web app that:

lets users enter a single-use access code

runs a branded scan flow using Bodygram (camera capture + instructions)

sends results to my staff email (I will manually format/email customers)

Must-have flow

Access Code Screen

Input: access code

Validate on backend (codes table)

If valid → start scan

Mark code used after successful completion (single-use)

Branded Scan Experience

The user should only see my branding around the experience

Use Bodygram’s web scanning integration/SDK for:

camera capture

on-screen guidance / pose instructions (as supported by Bodygram)

Backend Processing

IMPORTANT: Do not expose Bodygram API keys in frontend

Use backend proxy to create/handle scan sessions and retrieve results

Typical pattern: create session / token → complete scan → retrieve measurement output

Staff Notification

Email staff with:

customer name + email + timestamp + code used

scan/session ID

measurement results (raw JSON OK) OR link to stored results

Confirmation Screen

“Scan complete. Results will be emailed within X hours.”

Data capture (minimum)

Name

Email

Height (required if Bodygram requires it)

Consent checkbox

Deliverables

Deployed demo link

Source code

Setup guide:

where to add/edit access codes

where to set Bodygram credentials (env vars)

where to set staff email

Tested on:

iPhone Safari

Android Chrome