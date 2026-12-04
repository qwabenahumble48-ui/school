# Pedal Prestige School — Configuration & Deployment Guide

## 1. Updating School Details, Logo & Photographs

All public school information is centralized in `src/config/schoolConfig.ts`:
- **School Logo**: Place your cropped school crest/logo file in `public/images/logo.png` and set `identity.logoUrl: '/images/logo.png'`.
- **Contact Details**: Once verified by school administration, update `contact.phones`, `contact.email`, `contact.facebook`, `contact.location`, and set `contact.isFlyerDetailsVerified: true`.
- **WhatsApp Button**: Add the confirmed international WhatsApp number (digits only, e.g. `233501234567`) to `contact.whatsapp.phoneNumber` and set `contact.whatsapp.isConfigured: true`.
- **Sample Photographs**: Replace the sample images in `hero`, `about`, `programmes`, and `gallery.items` with verified school photographs.

## 2. Backend Contact Form & Email Notification Setup

The contact form (`POST /api/enquiries`) validates inputs, applies anti-spam protection (honeypot field, minimum dwell check, per-IP rate limiting), stores submissions in `data/enquiries.json`, and forwards enquiries to the school's Formspree endpoint (`https://formspree.io/f/xoewanqo`):

1. **Formspree Email Forwarding (Active by Default)**:
   - Override or disable via `FORMSPREE_ENDPOINT` in `.env` (defaults to `https://formspree.io/f/xoewanqo`, with a client-side fallback if server forwarding is blocked).
   - **Important**: On the very first live submission to a new Formspree form, Formspree sends an activation confirmation email to the registered Formspree address. Click the confirmation link in that email once so all subsequent form submissions go straight to your inbox.
2. **Optional Additional Server Email Transports**:
   - `ADMIN_NOTIFICATION_EMAIL=pedalprestige@gmail.com` and `ADMIN_ACCESS_CODE=<strong-passcode>`
   - **Resend API**: Set `RESEND_API_KEY=<your-resend-key>` and optionally `SMTP_FROM="Pedal Prestige School <noreply@yourdomain.com>"`.
   - **SMTP / Gmail App Password**: Set `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`, `SMTP_USER=<your-gmail>`, `SMTP_PASS=<16-char-app-password>`, and `SMTP_FROM`.

## 3. Staff Admin Portal

Click **Staff Admin Portal** in the website footer to sign in, read submitted enquiries, mark enquiries as read/unread, delete entries, and inspect email delivery status.

## 4. Optional Firebase Firestore + Cloud Functions Migration

Firebase setup was skipped during initial workspace provisioning. If you decide to move enquiry storage and email triggers to Firebase later:
1. Provision Firebase Firestore and Authentication in your Firebase Console.
2. Add a Cloud Function `onDocumentCreated("enquiries/{id}")` using `nodemailer` or Resend with Secret Manager credentials to dispatch notification emails.
3. Restrict `firestore.rules` so anonymous visitors can only `create` validated enquiry documents and only verified administrator accounts can `read`, `update`, or `delete` them.

## 5. Build & Production Run

```bash
npm install
npm run build
npm start
```
