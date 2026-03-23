## Overview

This document explains how we'll build ClassDB using an approach that balances your existing C/C++/Python knowledge with rapid, AI-assisted development tools to hit your 7-day launch goal.

## Recommended Approach

### Best Path for You: Agentic Low-Code (Antigravity IDE + Google Stitch)

Based on your skills and the 7-day timeline, here's the optimal strategy:

**Primary Approach: Agentic Low-Code**
*   **Why this works:** It allows you to act as a Project Director. Google Stitch handles the visual design and React code generation [1], while Antigravity IDE's Agent Manager allows you to orchestrate Python backend tasks asynchronously.[2]
*   **Time to MVP:** 7 Days.
*   **Learning curve:** Moderate. You will need to learn how to prompt and manage AI agents rather than write every line of syntax.
*   **Cost:** $0/month using free tiers.

### Alternative Options Compared

| Option | Pros | Cons | Cost | Time to MVP |
| :--- | :--- | :--- | :--- | :--- |
| **Agentic Low-Code (Antigravity + Stitch)** | Extremely fast UI generation; leaves you in control of architecture; outputs standard React/Python code.[1] | Requires learning MCP (Model Context Protocol) workflows; AI can sometimes generate buggy edge cases. | $0/mo | 7 Days |
| **Traditional Full-Code** | Absolute control over every line of code; no AI hallucination risks. | Too slow for a 1-week launch; requires manual CSS styling and API wiring. | $0/mo | 4-6 Weeks |
| **No-Code (e.g., Bubble)** | Fastest possible visual setup; zero coding required. | Vendor lock-in; very difficult to implement custom Python email MX DNS validation and file hashing logic. | ~$30/mo | 5 Days |

## Tech Stack (Balanced for Speed and Scale)

### Frontend
*   **Recommended: React + Tailwind CSS**
    *   *Why:* Google Stitch natively exports UI mockups into production-ready React components and Tailwind CSS.[3]
    *   *Alternatives:* Vue.js or Svelte. *Trade-off:* Stitch does not output these natively, which would break the automated pipeline.

### Backend
*   **Recommended: Python (FastAPI)**
    *   *Why:* Matches your existing Python skills. FastAPI is modern, fast, and excellent for handling REST APIs and file uploads.
    *   *Alternatives:* Node.js (Express). *Trade-off:* You would have to learn JavaScript backend paradigms, slowing down the 7-day timeline.

### Database & Storage
*   **Recommended: Supabase (PostgreSQL & S3-Compatible Storage)**
    *   *Why:* Provides a highly relational PostgreSQL database essential for mapping courses and professors, plus built-in file storage for PDFs. The free tier is generous (500MB DB, 1GB storage) and pricing is predictable.[4]
    *   *Alternatives:* Google Firebase or AWS. *Trade-off:* Firebase uses NoSQL, making complex relational queries difficult, and its usage-based pricing can spike unexpectedly.[5] AWS is powerful but has a steep learning curve that will block a 7-day launch.[6]

### AI Assistance
*   **Recommended: Antigravity IDE**
    *   *Why:* Features an "Agent Manager" that allows multiple AI agents to work on different parts of your app in parallel (e.g., one on the frontend, one on the database schema).[7]

## Project Structure

classdb/
├── frontend/             # Generated mostly by Google Stitch
│   ├── src/
│   │   ├── components/   # UI pieces (tables, upload modals)
│   │   ├── pages/        # Dashboard, Login
│   │   └── styles/       # Tailwind configuration
├── backend/              # Built via Antigravity Agents
│   ├── main.py           # FastAPI entry point
│   ├── routers/          # API endpoints (auth, uploads, search)
│   ├── utils/            # Hashing and email validation logic
│   └── requirements.txt  # Python dependencies
└── DESIGN.md             # Extracted design tokens from Stitch

**Why this structure:**
*   Cleanly separates the frontend from the Python backend.
*   The `DESIGN.md` file acts as the single source of truth for the Antigravity agents when building UI components.

## Building Each Feature

### Feature 1:.edu Magic Link Authentication

**Complexity:** Medium

**How to build:**
1.  **Email Validation:** Use the Python `email-validator` library to check DNS MX records and ensure the email can actually receive mail.[8]
2.  **Token Generation:** Generate a JWT (JSON Web Token) containing the user's email and a 15-minute expiration.
3.  **Magic Link:** Send an email via SMTP containing the token. When clicked, the frontend verifies the JWT with the backend.

### Feature 2: PDF Upload & Supabase Storage

**Complexity:** Medium

**How to build:**
1.  **Frontend:** Create a React dropzone component.
2.  **Backend:** FastAPI receives the `UploadFile` and pushes the buffer directly to the Supabase Storage bucket using the `supabase-py` client.

### Feature 3: File Hashing Duplicate Prevention

**Complexity:** Easy (Python Logic)

**How to build:**
1.  Before uploading to Supabase, use Python's `hashlib` to calculate the MD5 or SHA-256 hash of the incoming PDF file.
2.  Query the PostgreSQL database to check if this hash already exists.
3.  If it exists, reject the upload to save storage space and enforce DMCA takedowns.

### Feature 4: Relational Search & Filtering

**Complexity:** Medium (SQL Schema)

**How to build:**
1.  **Database Setup:** Create relational tables in Supabase for `Universities`, `Courses`, `Professors`, and `Materials`.
2.  **API Integration:** Create a FastAPI GET endpoint that accepts query parameters (e.g., `?course=CS101`) and filters the database.

## Development Setup

### Required Tools

1.  **Google Stitch:** For visual UI ideation and establishing the design system.
2.  **Antigravity IDE:** Download and install. Select "Agent-Assisted Development" mode.[9]
3.  **Supabase Account:** Create a free project to get your API keys and Database URL.

### Stitch to Antigravity Workflow (The "God Mode")

1.  **Design:** Prompt Google Stitch to create your dashboard and upload modal.
2.  **Connect:** Generate a Stitch API key and configure the Stitch MCP server inside Antigravity.
3.  **Extract:** Tell the Antigravity agent: *"Use the Stitch MCP to fetch my project. Extract the color palette and typography into a DESIGN.md file."*
4.  **Code:** Instruct the agent: *"Build the React components using the specifications in DESIGN.md."*

## AI Prompting Guide

### For New Backend Features
I need to add a PDF upload endpoint to my FastAPI backend.
Current setup: Supabase python client.
Requirements:
- Accept a multipart file.
- Calculate the SHA-256 hash of the file.
- Check the 'materials' table to ensure the hash doesn't exist.
- Upload to Supabase storage if unique.
Please write the Python routing logic and explain how it handles the file buffer.

### For Debugging
I'm getting this error from the email-validator library: [error message]
Context: Trying to validate a student email during sign-up.
Current code: [paste relevant Python code]
Please explain what's wrong and provide the corrected logic.

## Simplified Architecture

1.  **User Action:** Student drops a PDF into the React frontend.
2.  **API Call:** Frontend sends file to FastAPI backend.
3.  **Backend Logic:** Python calculates the file hash and checks for duplicates.
4.  **Storage Operation:** If unique, Python uploads the PDF to Supabase Storage.
5.  **Database Operation:** Python inserts a new record into the Supabase PostgreSQL database with the file URL, course info, and file hash.
6.  **Response:** Success message returned to React UI.

## Step-by-Step Implementation (7-Day Sprint)

*   **Day 1:** Set up Supabase project, GitHub repo, and Antigravity IDE with Stitch MCP.
*   **Day 2:** Generate the UI screens (Dashboard, Login, Upload) in Google Stitch.
*   **Day 3:** Use Antigravity to scaffold the React frontend based on the Stitch designs.
*   **Day 4:** Instruct Antigravity to build the Python FastAPI server and `.edu` email validation logic.
*   **Day 5:** Implement PDF upload, file hashing, and Supabase database connections.
*   **Day 6:** End-to-end testing using the Antigravity Browser Agent; fix UI and routing bugs.
*   **Day 7:** Deploy frontend to Vercel and backend to a free-tier host (e.g., using GitHub Student Pack credits).

## Common Challenges & Solutions

*   **"The AI generated complex UI code but it looks broken."**
    *   *Solution:* Ensure the `DESIGN.md` file was correctly generated via the MCP server. Tell the agent to strictly follow the design tokens in that file.
*   **"Supabase storage uploads are failing."**
    *   *Solution:* Check your Supabase Row Level Security (RLS) policies. By default, buckets are locked. You may need to write an SQL policy allowing authenticated users to `INSERT`.

## Deployment Guide

*   **Frontend (Vercel):** Connect your GitHub repository to Vercel. It will automatically detect the React/Vite app and deploy it on every `git push`.
*   **Backend (Heroku/Render):** Utilize GitHub Student Developer Pack credits to host your FastAPI server.[10] Ensure you set your environment variables (Supabase keys, JWT secrets) in the hosting dashboard.
*   **Database:** Supabase is already hosted in the cloud.

## Cost Breakdown

### Development & Launch Phase

| Service | Free Tier Limits | You Need | Cost |
| :--- | :--- | :--- | :--- |
| **Antigravity IDE** | Free in preview | Yes | $0 |
| **Google Stitch** | Free in labs | Yes | $0 |
| **Supabase** | 500MB DB, 1GB Storage, 50K Users [4] | Yes | $0 |
| **Vercel (Frontend)** | Generous bandwidth | Yes | $0 |
| **Backend Host** | Free via Student Pack credits [10] | Yes | $0 |
| **Total** | | | **$0/mo** |

### Scaling Phase (After 1GB of PDFs)
*   **Supabase Pro:** $25/month. Upgrades storage to 100GB and database to 8GB, removing the inactivity pause limit.[4]

## Maintenance & Updates
*   Rely on `requirements.txt` to lock Python dependency versions to avoid breaking changes.
*   Update your AI prompt rules as you learn more about your specific codebase to keep the agents on track.

## Growing Beyond MVP
*   **Storage Limits:** Monitor your Supabase storage. When you approach 1GB, prepare to upgrade to the $25/mo Pro plan.
*   **Content Moderation:** In v2, you can integrate AI moderation APIs (like Cloudmersive) to scan uploaded PDFs for inappropriate content or spam.[11]

## Definition of Technical Success
Your technical implementation is successful when:
*   The `.edu` email validation correctly blocks non-university emails.
*   A user can upload a PDF and it successfully saves to Supabase.
*   Attempting to upload the exact same PDF twice is blocked by the hashing logic.
*   You understand the Python backend architecture enough to ask the AI to modify it later.

---
*Technical Design for: ClassDB*
*Approach: Agentic Low-Code (Antigravity + Stitch)*
*Estimated Time to MVP: 7 Days*
*Estimated Cost: $0/month*

***

I've created your Technical Design Document above. This document defines HOW to build what's described in your PRD.

### Self-Verification Checklist

Let's verify the Technical Design is complete:

| Required Section | Present? |
|-----------------|----------|
| Platform/approach clearly chosen | Yes |
| Alternatives compared with pros/cons | Yes |
| Tech stack fully specified | Yes |
| Trade-offs honestly acknowledged | Yes |
| Cost breakdown included | Yes |
| Timeline realistic | Yes |
| AI assistance strategy defined | Yes |

*If any items are missing, I'll add them now.*

### Critical Review Questions

Before proceeding, let's sanity-check:
1. **Does this tech stack match the budget?** (Free tiers vs paid)
2. **Does the timeline match the complexity?** (Realistic expectations)
3. **Are there any security concerns?** (User data, payments)
