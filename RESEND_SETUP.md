# Resend Setup for ClassDB

This project already sends authentication emails via SMTP. To move it to Resend:

## 1) Create and verify your sending domain in Resend

- In Resend, add domain: `classdb.org`
- Add the DNS records Resend gives you (DKIM + return-path as requested)
- Wait until Resend marks domain status as verified

## 2) Set backend environment variables

Update your server `.env`:

```env
SMTP_HOST=smtp.resend.com
SMTP_PORT=587
SMTP_USER=resend
SMTP_PASSWORD=re_xxxxxxxxxxxxxxxxx
SMTP_FROM_EMAIL=noreply@classdb.org
SMTP_FROM_NAME=ClassDB
```

Notes:
- `SMTP_PASSWORD` is your Resend API key (starts with `re_...`).
- `SMTP_USER` should be `resend` for SMTP auth.

## 3) Recommended DNS records for deliverability

In your DNS provider, make sure these exist:

- SPF TXT at root (example):
  - `v=spf1 include:spf.resend.com ~all`
- DMARC TXT at `_dmarc.classdb.org` (starter policy):
  - `v=DMARC1; p=none; rua=mailto:dmarc@classdb.org; fo=1`

Use exact values from Resend dashboard if they differ.

## 4) Restart backend

After `.env` changes, restart containers/services so the backend picks up new SMTP settings.

## 5) Verify

- Trigger login at `https://classdb.org`
- Confirm message arrives from `ClassDB <noreply@classdb.org>`
- Confirm "Verify Now" link signs user in successfully
