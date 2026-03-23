# Product Requirements Document: ClassDB MVP

## Overview

**Product Name:** ClassDB
**Problem Statement:** University students frequently run out of practice tests and notes to review for midterms and finals because professors do not upload a sufficient amount of materials. Students are forced to rely on asking peers, while existing online platforms are riddled with commercial spam and low-quality content.
**MVP Goal:** Successfully acquire 20 initial classes and scale the platform infrastructure to support them within the first month.
**Target Launch:** 7 days

## Target Users

### Primary User Profile
**Who:** University students (starting with Northwestern University).
**Problem:** They lack sufficient practice tests and lecture notes to properly prepare for exams and achieve better grades.
**Current Solution:** Asking peers for past exams from different quarters or years, or using spam-filled incumbent platforms.
**Why They'll Switch:** ClassDB offers a high-trust, localized environment restricted to verified peers, ensuring spam-free, high-quality, and nonrepeating course materials.

### User Persona: The Ambitious Student
- **Demographics:** 18-22 years old, university undergraduate.
- **Tech Level:** Intermediate (comfortable with web apps and document sharing).
- **Goals:** Find specific, high-quality study materials for their exact course and professor to achieve a better grade.
- **Frustrations:** Hitting paywalls, dealing with "upload-to-unlock" spam loops, and sifting through duplicate or irrelevant files.

## User Journey

### The Story
A student realizes their midterm is approaching and they have exhausted the professor's provided practice materials. They hear about ClassDB and visit the site. To gain access, they enter their `.edu` email and click a secure magic link sent to their inbox, verifying their student status. Once inside, they use the relational search to filter by their specific university, course, and professor. They instantly find a high-quality PDF practice exam, download it, and use it to study. Grateful for the resource, they upload their own set of typed notes for another class, checking a box to attest to academic honesty.

### Key Touchpoints
1. **Discovery:** Word of mouth from peers or study groups.
2. **First Contact:** Landing page emphasizing the "verified students only" and "spam-free" value proposition.
3. **Onboarding:** `.edu` email magic link verification.
4. **Core Loop:** Searching for classes, downloading materials, and uploading their own non-copyrighted notes.
5. **Retention:** Returning to the platform for the next wave of exams (e.g., finals).

## MVP Features

### Core Features (Must Have)

#### 1..edu Magic Link Authentication
- **Description:** Verifies the user controls a valid university email using a generated JWT link sent via SMTP.
- **User Value:** Ensures the platform remains exclusive to verified students, eliminating commercial bots and spam.
- **Success Criteria:**
  - Users can request a magic link.
  - System verifies domain MX records before sending.
  - Data is updated to `is_verified = true` upon clicking the link.
- **Priority:** Critical

#### 2. PDF Upload & Supabase Storage
- **Description:** Allows users to securely upload and download study materials to an S3-compatible cloud storage bucket.
- **User Value:** Provides the core utility of sharing and accessing study resources.
- **Success Criteria:**
  - Users can upload PDF documents up to a set file size.
  - System stores the file securely and links it to the database record.
  - Data is accessible for download by other verified users.
- **Priority:** Critical

#### 3. File Hashing Duplicate Prevention
- **Description:** Calculates a cryptographic hash (e.g., MD5) of uploaded files to instantly reject duplicates.
- **User Value:** Keeps the database clean, saves storage space, and enforces academic integrity by blocking previously removed files.
- **Success Criteria:**
  - Users are blocked from uploading a file that already exists.
  - System instantly checks the hash against the database.
  - Data state remains clean of identical PDFs.
- **Priority:** Critical

#### 4. Relational Search & Filtering
- **Description:** A robust PostgreSQL database structure that lets students filter materials by university, course code, and professor.
- **User Value:** Solves the immediate need to find exact practice exams for their specific class effortlessly.
- **Success Criteria:**
  - Users can use dropdowns/search to narrow down materials.
  - System rapidly queries the normalized database.
  - Data is displayed in a clean, easily readable table.
- **Priority:** Critical

### Future Features (Not in MVP)

| Feature | Why Wait | Planned For |
|---------|----------|-------------|
| Paywalls or "Upload-to-Unlock" | Incentivizes the exact spam this platform aims to eliminate. | Never |
| In-browser PDF Annotation | Massive feature creep that distracts from the core sharing utility. | Version 2 |
| AI Document Summarization | Adds unnecessary API costs and complexity for a 7-day sprint. | Version 2 |

## Success Metrics

### Primary Metrics
1. **Infrastructure Scaling & Class Acquisition:** 20 initial classes acquired by End of Month 1.
   - How to measure: Database queries tracking unique course IDs with uploaded materials.
   - Why it matters: Proves the system works under real-world conditions without stressing over 100% material coverage right away.

2. **User Retention Rate:** Target a stable retention rate by Month 3 (Midterms to Finals).
   - How to measure: Tracking verified users who log in during multiple exam cycles.
   - Why it matters: Proves the platform is providing ongoing value, not just a one-off download.

### Secondary Metrics
- **Zero Server Costs:** Maintain $0/month overhead utilizing free tiers.
- **Zero Duplicate Uploads:** Tracked via the file hashing rejection logs.

## UI/UX Direction

**Design Feel:** Clean, institutional, highly structured, and trustworthy.
**Inspiration:** Clean, modern SaaS dashboards; academic portals but modernized.

### Key Screens
1. **Authentication/Login**
   - Purpose: Secure entry via `.edu` email.
   - Key Elements: Email input field, simple instructions, "Check your inbox" success state.
   - User Actions: Submit email, click magic link.

2. **Main Repository Dashboard**
   - Purpose: Finding and accessing materials.
   - Key Elements: Data table with PDF study guides, columns for Title, Course Code, Professor, Date. Sidebar navigation.
   - User Actions: Filter/search, click to download.

3. **Upload Modal**
   - Purpose: Contributing new materials.
   - Key Elements: File dropzone, metadata tagging (Course, Term, Professor), mandatory academic honesty attestation checkbox.
   - User Actions: Upload PDF, fill metadata, attest to originality, submit.

### Design Principles
- **High-Trust Visuals:** Use institutional colors and clean typography to build immediate credibility.
- **Frictionless Discovery:** The search and filter tools must be front and center; no digging through nested folders.
- **Mobile Responsive (Basic):** Desktop-first for the MVP, but basic mobile responsiveness is included so students can check notes on the go.

## Technical Considerations

**Platform:** Web (Desktop-focused with basic mobile responsiveness).
**Responsive:** Yes (as a nice-to-have).
**Performance Goals:**
- Fast database queries via PostgreSQL indexing.
- Instant duplicate rejection via pre-upload hashing.

**Security/Privacy:** 
- No passwords stored (JWT magic links only).
- Row Level Security (RLS) in Supabase ensures only verified `.edu` users can view/download files.
- Strict DMCA Notice and Takedown procedure capabilities.[1]

**Scalability:** Supabase PostgreSQL and S3-compatible storage will easily handle the 20-class MVP and can scale seamlessly to thousands of users.

**Browser/Device Support:**
- Chrome, Safari, Firefox (latest)
- Basic mobile support for iOS/Android

## Constraints & Requirements

### Budget
- Development tools: $0/month (Antigravity IDE, Google Stitch)
- Hosting/Infrastructure: $0/month (Supabase free tier, Vercel/Netlify for frontend)
- Third-party services: $0/month (GitHub Student Pack credits for backend hosting)
- **Total:** $0/month

### Timeline
- MVP Development: 7 days
- Beta Testing: Parallel with launch
- Launch Target: End of Week 1

### Technical Constraints
- Must use Python/FastAPI for the backend.
- Must use Supabase (PostgreSQL) for the database.
- Agentic workflow using Google Stitch for UI and Antigravity IDE for logic.

## Open Questions & Assumptions
- **Assumption:** The `email-validator` Python library's MX record check will effectively catch the majority of fake/typo emails before sending the magic link.
- **Assumption:** Students will willingly check the academic honesty attestation box and adhere to it.

## Quality Standards

**Code Quality:**
- Use TypeScript when possible for the React frontend to catch errors early.
- Handle errors explicitly (e.g., clear messages when an email lacks an MX record or a duplicate file hash is detected).
- Test the authentication and upload paths thoroughly before launch.

**Design Quality:**
- Use consistent colors and spacing (design tokens from Google Stitch).
- Check accessibility basics (contrast, labels).

**What This Project Will NOT Accept:**
- Placeholder content ("Lorem ipsum") at launch.
- Features that half-work — complete or cut.
- Storing user passwords.

## Risk Mitigation

| Risk | Impact | Mitigation Strategy |
|------|--------|-------------------|
| Spam / Fake Users | High | `.edu` Magic Links + DNS MX record checking. |
| Copyright / DMCA Violations | High | Mandatory user attestation on upload, MD5 hashing to permanently block taken-down files, clear DMCA takedown policy. |
| Free Tier Limits Exceeded | Low | MVP is constrained to 20 classes; can easily upgrade to $25/mo Supabase Pro if volume unexpectedly spikes. |

## MVP Completion Checklist

### Development Complete
- [ ] Magic link auth flow working
- [ ] Supabase storage configured and connected
- [ ] File hashing logic implemented in Python
- [ ] Relational database schema deployed
- [ ] Basic mobile responsiveness verified

### Launch Ready
- [ ] RLS policies active in Supabase
- [ ] Academic integrity attestation added to upload flow
- [ ] Privacy policy & DMCA terms published

### Quality Checks
- [ ] End-to-end user journey tested (login -> upload -> download)
- [ ] Duplicate file upload successfully rejected
- [ ] Invalid email successfully rejected

## Next Steps

1. **Immediate:** Review and approve this PRD
2. **Next:** Create Technical Design Document (Part 3)
3. **Then:** Set up development environment
4. **Build:** Implement with AI assistance (Stitch + Antigravity)
5. **Test:** Beta with initial target classes
6. **Launch:** Go live!

---
*Created: March 2026*
*Status: Ready for Technical Design*

I've created your Product Requirements Document (PRD) above. This document defines WHAT you're building and WHY.

### Self-Verification Checklist

Before proceeding, let's verify the PRD is complete:

| Required Section | Present? |
|-----------------|----------|
| Core problem clearly defined | Yes |
| Target user well described | Yes |
| 3-5 must-have features listed | Yes |
| Each feature has user story | Yes |
| Success metrics defined | Yes |
| Constraints acknowledged | Yes |
| NOT-in-MVP features listed | Yes |
