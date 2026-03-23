Strategic Architecture and Implementation Blueprint for a Verified University Course Material Platform
Introduction and Architectural Vision
The transition from traditional, localized study groups to digital, decentralized knowledge sharing has fundamentally disrupted the higher education landscape. While incumbent platforms have successfully aggregated vast quantities of academic material, they have simultaneously cultivated environments plagued by low-fidelity content, commercial spam, and severe academic integrity violations. The objective of developing a verified, spam-free web platform for university students to share course materials—beginning with a tightly constrained Minimum Viable Product (MVP) of twenty classes at Northwestern University—presents a unique opportunity to correct these market failures.

By operating as a Project Director and leveraging advanced agentic workflows through Google Stitch and the Antigravity Integrated Development Environment (IDE), the development lifecycle can be radically compressed into a seven-day sprint. This methodology allows for the delegation of boilerplate code generation to artificial intelligence while retaining strict human oversight over system architecture, database schema design, and security implementations. This comprehensive report outlines the optimal strategic and technical pathways for deploying this MVP, providing deep analysis of email verification logic, relational database structuring, cloud hosting economics, and the mitigation of profound legal and academic risks.

Market Validation and Competitor Analysis
The current ecosystem of educational technology platforms is dominated by massive repositories such as Course Hero and formalized learning environments like Coursera. However, the operational models of these incumbents reveal significant structural vulnerabilities that a localized, verified platform can exploit.

The Structural Pitfalls of Incumbent Platforms

Course Hero operates primarily as a peer-to-peer document-sharing platform that monetizes user-provided content through subscriptions and pay-per-access unlock systems. The fundamental flaw in this model lies in its incentive structure. Students who choose not to pay the subscription fee can earn unlocks by uploading their own documents, typically requiring a high volume of uploads to secure meaningful access to the platform's resources. This economic incentive inherently prioritizes quantity over quality, transforming the platform into a dumping ground for low-effort submissions, irrelevant coursework, and commercial spam. An analysis of public question pages reveals that these platforms are frequently flooded with promotional services disguised as academic inquiries, diluting the educational value of the repository.   

Furthermore, the effectiveness of Course Hero's community-based model relies heavily on active, good-faith participation, which is actively undermined by the sheer volume of users attempting to game the unlock system. Coursera, by contrast, avoids the user-generated spam problem by partnering directly with leading universities to offer structured, professional training and certificates. However, Coursera does not serve the peer-to-peer study aid market, leaving a critical gap for localized, high-trust document sharing.   

Overcoming the "Upload-to-Unlock" Paradox

The proposed MVP for Northwestern University must actively avoid the pitfalls of the upload-to-unlock economy. By establishing a platform that restricts access exclusively to verified university members and removing arbitrary upload quotas, the architecture inherently filters out spam and encourages high-signal, high-value sharing. The strategic advantage relies on building a high-trust, closed-loop network. When students know that only their verified peers can access the platform, the quality of discourse and shared materials naturally elevates, creating a localized knowledge base that far exceeds the utility of anonymous, global repositories.

Conflicting Information in Market Sentiment

It is vital to note a significant conflict in how the market views platforms like Course Hero. While the company markets itself as a collaborative learning platform dedicated to student success and claims to utilize proprietary copyright filters to protect intellectual property , the academic community overwhelmingly views it as a facilitator of contract cheating and copyright theft. Instructors report that automated filters are easily bypassed and that the platform's reliance on user anonymity makes it incredibly difficult to enforce academic honesty. The proposed MVP must resolve this conflict by aligning its architecture with institutional policies rather than subverting them.   

Academic Integrity and Copyright Considerations
Operating a platform that hosts past university examinations and lecture notes requires navigating a complex and highly litigious web of institutional honor codes and federal intellectual property laws. The failure to properly structure the platform to mitigate these risks exposes both the users and the platform operators to severe legal liabilities.

Defining Academic Dishonesty at Northwestern University

To successfully launch the MVP at Northwestern, the platform must fundamentally align with the university's specific academic integrity frameworks. The Northwestern University Provost's Academic Integrity policy explicitly forbids behaviors that subvert the educational process. Prohibited actions include the retention, possession, use, or circulation of previously given examination materials where those materials clearly indicate they are to be returned to the instructor. Furthermore, the policy strictly prohibits providing or selling class materials to websites that share such materials, explicitly naming homework, exams, exam solutions, and original course materials like PowerPoint decks.   

These rules are enforced strictly across individual schools, including the Weinberg College of Arts and Sciences and the School of Education and Social Policy (SESP), which maintain rigorous procedures for investigating alleged violations. A platform that encourages or turns a blind eye to the distribution of restricted materials directly facilitates aiding and abetting an academic integrity violation. To mitigate this, the platform's user interface must introduce deliberate friction. During the upload process, users must be required to affirmatively attest that the document is their original creation (e.g., personal study notes) and does not contain restricted examination questions or faculty-owned intellectual property.   

Copyright Law and Faculty Intellectual Property

Beyond internal university discipline, the hosting of educational materials implicates United States federal copyright law. Under 17 U.S.C. § 102, copyright protection extends to original works of authorship fixed in any tangible medium of expression. This means that professors hold the copyright to their original syllabi, lecture slides, and examination questions from the moment they are created and distributed.   

According to Northwestern University's Copyright Policy, members of the academic community own the copyrights to their traditional works. However, the university retains specific rights to instructional materials integral to program administration, such as placement tests and laboratory manuals. The unauthorized distribution of these materials constitutes direct copyright infringement. This is not merely a theoretical risk; the legal landscape is shifting aggressively against platforms that exploit faculty intellectual property. In Post University v. Course Hero, a private university sued the platform for systemic copyright and trademark infringement, alleging that Course Hero intentionally created derivative preview versions of copyrighted documents to obscure them behind paywalls, thereby manipulating Copyright Management Information (CMI) and violating the Digital Millennium Copyright Act (DMCA). Similarly, an assistant professor at Chapman University successfully sued students for copyright infringement after discovering his midterm and final exams were uploaded to Course Hero without permission.   

Broader state laws also highlight the severe legal environment surrounding academic materials. For instance, Texas Penal Code § 32.50 criminalizes the deceptive preparation and marketing of academic products, classifying the sale of materials intended to satisfy academic requirements as a Class C misdemeanor. While Illinois law regarding the sale of academic papers focuses heavily on administrative rules within institutions, the overarching legal consensus dictates that facilitating the trade of copyrighted faculty materials is highly actionable.   

Structuring the Platform for Risk Mitigation (DMCA Safe Harbor)

To ensure the longevity of the platform and protect the Project Director from secondary liability for copyright infringement committed by users, the technical architecture and operational policies must strictly comply with the Safe Harbor provisions of the Digital Millennium Copyright Act (17 U.S.C. § 512). The DMCA Safe Harbor protects online service providers from monetary damages for the infringing activities of their users, provided the platform meets stringent conditions.   

To qualify for this protection, the platform must implement a robust Notice and Takedown procedure. This requires designating an agent to receive copyright infringement claims, registering this agent with the U.S. Copyright Office, and posting the agent's contact information prominently on the website. The platform must operate without "actual knowledge" of the infringement; it cannot actively curate, review, or edit the user submissions in a way that suggests editorial control over copyrighted materials, as this voids the safe harbor protections.   

If a professor submits a valid DMCA takedown notice containing the required elements—such as a signature, identification of the copyrighted work, the URL of the infringing material, and a statement of good faith—the platform must disable access to the material expeditiously. Furthermore, the platform is legally required to adopt and reasonably implement a Repeat Infringer Policy that terminates the accounts of users who repeatedly upload infringing content. By relying strictly on automated processing, user attestation agreements, and swift compliance with DMCA takedowns, the platform can successfully insulate itself from the existential legal threats that currently entangle larger competitors.   

Fast, Reliable, and Free.edu Email Verification
The cornerstone of the platform's security and exclusivity is a robust .edu email verification system. Restricting access to verified Northwestern University students prevents the influx of commercial spam and establishes the localized trust network necessary for high-quality academic sharing. As a Project Director with foundational knowledge in Python, C++, and C, understanding the underlying logic of this verification flow is essential for directing the AI agents effectively.

The Inadequacy of Basic Syntax Checks

A common, rudimentary approach to email verification relies solely on Regular Expressions (Regex) to determine if an input string matches standard email formatting and ends with a .edu top-level domain. While computationally inexpensive, Regex validation is fundamentally flawed for a production-grade application. It merely confirms that the text looks like an email address; it cannot verify whether the domain actually exists, whether it is configured to receive mail, or whether the user controls the inbox. Relying on Regex alone will result in a database polluted with fabricated addresses, leading to massive bounce rates when the system attempts to send transactional emails. High bounce rates severely damage the application's sender reputation, causing legitimate emails to be blacklisted by major Internet Service Providers (ISPs).   

Optimal Verification Logic: DNS Checks and Magic Links

The fastest, most reliable, and entirely free method to implement verification involves a two-stage backend process: Domain Name System (DNS) validation coupled with cryptographic token verification.

Stage One: Syntax and DNS Validation via Python Libraries
The optimal technical approach utilizes the open-source Python library email-validator (https://pypi.org/project/email-validator/, accessed March 2026), developed by Joshua Tauberer. This library represents the de facto standard for Python backends such as FastAPI or Django.   

The underlying architecture of this library goes beyond simple syntax checking. When an email address is submitted, the library extracts the domain portion and performs a live DNS query to locate the Mail Exchange (MX) records. MX records are critical infrastructure components that dictate which mail servers are responsible for accepting email messages on behalf of a specific domain. If the DNS query returns no MX records, or if the domain does not resolve, the library immediately raises an EmailNotValidError, rejecting the input. This pre-flight check ensures that the backend never attempts to dispatch an email to a non-existent server, thereby preserving the platform's sender reputation.   

To enforce the academic constraint, the backend logic must parse the validated domain and ensure it matches the authorized institutional format (e.g., exactly northwestern.edu or subdomains thereof). While open-source lists of global university domains exist—such as the GitHub repository maintained by Hipo containing thousands of global academic domains —hardcoding the validation logic to accept only the specific Northwestern domain is the most secure and efficient approach for the initial MVP.   

Stage Two: Cryptographic Identity Verification (Magic Links)
Verifying that the email server exists is insufficient; the platform must prove that the user actively controls the inbox. While third-party APIs like ZeroBounce or ApyHub offer robust validation, their free tiers are often severely restricted (e.g., 100 free credits per month), making them unsuitable for a scaling application without incurring immediate costs.   

The optimal free solution is a self-hosted "Magic Link" authentication flow. When a user submits a valid Northwestern email, the Python backend utilizes the PyJWT library to generate a JSON Web Token (JWT). A JWT is a cryptographically signed payload that securely transmits information between parties. The backend encodes the user's email address and a strict expiration timestamp (e.g., 15 minutes) into the token, signing it with a secure server-side secret key.   

This token is then appended as a query parameter to a verification URL (e.g., https://platform.com/verify?token=eyJhbGciOi...). The backend leverages Python's built-in smtplib to dispatch this unique URL to the user via a standard SMTP connection. Because the email has already passed the MX record check, the likelihood of a hard bounce is virtually eliminated. When the user receives the email and clicks the link, the frontend routes the request back to the Python server, which decodes and verifies the JWT signature. If the signature matches and the timestamp is valid, the user's identity is cryptographically proven, and the backend updates their database record to is_verified = true. This architecture is highly secure, eliminates the need to manage user passwords during the initial onboarding phase, and operates with zero recurring API costs.   

Optimal Database Schema Design (PostgreSQL)
The underlying database architecture is the foundation upon which platform scalability and performance rely. Given that the repository must manage highly structured and profoundly interrelated entities—universities, academic departments, specific courses, professors, academic terms, students, and granular file metadata—a traditional relational database management system (RDBMS) is mandatory.   

While non-relational (NoSQL) databases offer flexibility for unstructured data, they are fundamentally unsuited for the complex querying required by an academic repository. In a NoSQL environment, answering a simple user query such as "Show me all the highly-rated PDF study guides for Computer Science 101 taught by Professor Smith in the Fall 2025 term" would require retrieving massive document collections and assembling the relationships client-side, leading to severe performance bottlenecks and excessive bandwidth consumption. PostgreSQL, an advanced, open-source object-relational database, provides the rigid structuring, advanced data types, and complex JOIN capabilities necessary to execute these queries efficiently on the server side.   

Schema Normalization and Entity Relationships

To prevent data anomalies, reduce redundancy, and ensure referential integrity, the database schema must adhere strictly to the principles of database normalization, specifically aiming for Third Normal Form (3NF). Normalization ensures that every non-key attribute is dependent only on the primary key, meaning that if a professor's name changes, it only needs to be updated in a single location rather than across thousands of individual document records.   

The optimal relational schema for the MVP—designed to scale gracefully as new universities and departments are added—is outlined in the table below:

Table Name	Primary Key	Foreign Keys	Key Attributes & Data Types	Architectural Logic
Universities	id (UUID)	None	name (VARCHAR), domain (VARCHAR), is_active (BOOLEAN)	
Acts as the foundational root. Isolates institutions to allow future scaling beyond the MVP.

Departments	id (UUID)	university_id	code (VARCHAR), name (VARCHAR)	
Categorizes disciplines (e.g., 'COMP_SCI' for Computer Science).

Courses	id (UUID)	department_id	course_number (VARCHAR), title (VARCHAR), description (TEXT)	
Represents the abstract concept of a class (e.g., Introduction to Microeconomics).

Professors	id (UUID)	department_id	first_name (VARCHAR), last_name (VARCHAR), email (VARCHAR)	
Separating professors allows students to filter materials by specific teaching styles or past exam formats.

Academic_Terms	id (UUID)	university_id	season (ENUM: Fall, Winter, Spring, Summer), year (INT)	
Enables chronological filtering, critical for tracking curriculum changes over time.

Course_Offerings	id (UUID)	course_id, professor_id, term_id	syllabus_url (VARCHAR)	
A critical junction table that links the abstract course to a specific instructor in a specific semester.

Users	id (UUID)	university_id	email (VARCHAR), is_verified (BOOLEAN), role (ENUM)	Manages authentication and authorization identities.
Materials	id (UUID)	offering_id, uploader_id	title (VARCHAR), file_url (VARCHAR), doc_type (ENUM), metadata (JSONB)	The core repository table housing the links to the actual cloud storage blobs.
  
Advanced File Metadata Tagging

In a digital repository, metadata—information that describes, explains, and locates an information resource—is essential for searchability and long-term data preservation. A robust metadata structure guarantees that users can filter out noise and immediately locate the specific documents they require.   

PostgreSQL offers a profound advantage here through its native JSONB data type, which allows for the indexing and querying of semi-structured JSON documents directly within the relational table. This provides the flexibility to store varying metadata schemas without constantly altering the database columns.   

The metadata strategy should follow the principles of the Dublin Core metadata standard, divided into three distinct categories :   

Descriptive Metadata: Attributes that enable discovery, such as the document title, subjective user-generated tags (e.g., "midterm review," "cheat sheet"), and language.   

Technical Metadata: Information automatically generated by the system regarding the file's physical properties. This must minimally include the file format (MIME type, e.g., application/pdf), the file size in bytes, and the page count.   

Administrative and Integrity Metadata: This is the most crucial element for maintaining a spam-free platform. The backend must calculate and store the cryptographic hash (e.g., MD5 or SHA-256) of every uploaded file. By storing the file_hash as a unique constraint in the database, the system can automatically reject duplicate uploads instantly. Furthermore, if a professor submits a DMCA takedown notice for a specific exam, the platform can permanently blacklist that specific file hash, ensuring that no other student can ever re-upload the exact same document, thereby effortlessly enforcing the repeat infringer policies required by the DMCA.   

Free Hosting and Storage Solutions for PDF Uploads
Selecting the correct infrastructure provider is critical for maintaining zero overhead costs during the MVP phase while ensuring a seamless upgrade path as the user base expands. The platform requires a relational database (PostgreSQL), serverless or containerized backend hosting for the Python logic, frontend hosting for the React application, and robust, scalable blob storage to house the actual PDF files.

Comparative Analysis of Infrastructure Providers

The primary contenders in the modern Backend-as-a-Service (BaaS) and cloud infrastructure markets are Google's Firebase, Supabase, and Amazon Web Services (AWS).

Feature Category	Supabase (Optimal Choice)	Google Firebase	AWS (with GitHub Student Pack)
Database Architecture	
Standard PostgreSQL 

Proprietary NoSQL (Firestore) 

Amazon RDS (PostgreSQL/MySQL) 

Storage Technology	
S3-compatible Object Storage 

Google Cloud Storage 

Amazon S3 

Free Tier Capabilities	
500MB Database, 1GB Storage, 50K Users, 2 Projects 

1GB Database, 5GB Storage, 50K Users 

Dependent on $200 hard credit limit 

Pricing Predictability	
High Predictability (Flat tiers) 

Low Predictability (Pure usage-based) 

Extremely granular, highly unpredictable
Vendor Lock-in	
Low (Open-source standards) 

High (Proprietary Google SDKs) 

Medium (Dependent on AWS specific tooling)
  
Analyzing the Trade-offs

AWS with the GitHub Student Developer Pack
The GitHub Student Developer Pack provides verified students with an extraordinary suite of premium tools for free, including free domain names via Name.com, professional IDE licenses from JetBrains, and $200 in AWS cloud hosting credits. While AWS represents the absolute pinnacle of enterprise scalability, the operational overhead is severe. Configuring Identity and Access Management (IAM) roles, Virtual Private Clouds (VPCs), S3 bucket policies, and RDS database instances requires profound DevOps expertise. For a Project Director aiming for a rapid 7-day MVP launch utilizing AI-generated code, the steep learning curve of AWS infrastructure management will act as a massive velocity bottleneck.   

Google Firebase
Firebase is renowned for its rapid prototyping capabilities and seamless mobile integrations. Its free "Spark" plan is generous, offering 5GB of cloud storage for PDFs. However, Firebase is fundamentally built around Cloud Firestore, a document-oriented NoSQL database. As established in the schema design, academic repositories require complex, relational queries. Emulating relational behavior in Firebase requires heavy data denormalization and multiple client-side reads. Firebase's paid "Blaze" plan scales purely on usage; an inefficient query structure combined with a sudden spike in traffic during finals week can result in thousands of unintended database reads, causing massive, unexpected billing spikes (commonly known as "bill shock").   

Supabase (The Recommended Architecture)
Supabase is an open-source alternative to Firebase built natively on top of PostgreSQL. It is the optimal choice for this MVP. It provides a full-stack backend including a Postgres database, S3-compatible blob storage, and an authentication module that natively integrates with the database schema.   

Crucially, Supabase utilizes Row Level Security (RLS). RLS is a profound architectural advantage; it allows the developer to write security policies directly in SQL within the database layer. For example, a policy can dictate that only users whose JWT indicates is_verified = true can execute a SELECT query on the Materials table. This eliminates the need to write complex authorization middleware in the Python backend, significantly speeding up development time and reducing the surface area for bugs. The primary constraint is the free tier, which limits the database to 500MB, storage to 1GB, and automatically pauses the project after one week of inactivity.   

The Economics of Upgrading to a Paid Tier

For an MVP constrained to 20 classes, the 1GB PDF storage limit on Supabase's free tier may be reached within the first semester of heavy use. Understanding the specific benefits of upgrading to a paid tier is vital for budget forecasting.

Supabase Pro Plan ($25/month): Upgrading provides immense value and cost predictability. The storage capacity increases exponentially from 1GB to 100GB, and the database size increases from 500MB to 8GB. Furthermore, it removes the inactivity pausing limitation, ensuring the platform remains continuously available. The Pro tier also introduces automated daily backups, a critical feature for disaster recovery and preserving the integrity of user-submitted metadata.   

Conflicting Information in Market Scaling: It is important to note a divergence in expert opinions regarding hyperscaling. At moderate scale (e.g., 50k to 100k Monthly Active Users), Supabase's flat $25/month fee makes it drastically cheaper than Firebase, which can cost hundreds of dollars for operation-heavy apps. However, some infrastructure analysts note that at extreme hyperscale (exceeding 10 million MAUs), Supabase's architecture hits performance limits and its bandwidth overage charges ($0.09/GB) become prohibitive, making migration to raw AWS infrastructure more economically viable. For the scope of this project, Supabase remains the undisputed leader for the first 1-3 years of operation.   

AI-Driven Development Strategy: Stitch & Antigravity IDE
Executing a full-stack MVP launch within a rigid 7-day timeline necessitates a departure from traditional software engineering workflows. By transitioning from manual coding to an "Agentic" paradigm, the Project Director can operate as a systems orchestrator, delegating boilerplate implementation to autonomous AI agents while retaining strategic control over architecture and logic.

The Paradigms of Development Acceleration

Before outlining the workflow, it is necessary to understand the trade-offs between current rapid-development methodologies:

No-Code (e.g., Bubble, Webflow): Provides the fastest time to market (2-3 days) with zero programming knowledge required. However, the trade-off is extreme vendor lock-in. No-code platforms severely restrict the ability to implement highly custom backend logic, such as integrating the Python email-validator library for precise DNS MX lookups, or executing custom PostgreSQL Row Level Security policies. They are entirely unsuited for managing large-scale, high-bandwidth PDF blob storage efficiently.

Traditional Full-Code: Offers complete control and infinite scalability but requires significant time investment (4-8 weeks) and intense manual debugging. It is an inefficient use of resources for a Project Director focused on product-market fit.

Agentic Low-Code (Stitch + Antigravity): The optimal middle path. It utilizes AI to write the actual syntax and scaffold the project, operating at the speed of a no-code builder, but outputs a fully owned, standard, and highly scalable codebase (React, Python, PostgreSQL). It requires architectural understanding to instruct the AI correctly, perfectly matching a director with foundational C/C++/Python skills.

The Agentic Tool Stack

Google Stitch: An experimental, AI-native software design canvas developed by Google Labs. Stitch fundamentally alters the ideation phase by allowing users to generate high-fidelity, interactive User Interfaces (UI) using natural language prompts (a process termed "vibe designing"). Powered by Gemini 2.5 models, Stitch bypasses wireframing entirely, outputting structural HTML, Tailwind CSS, and React components. Furthermore, it extracts "Design Tokens" (colors, typography, spacing) to ensure visual consistency across multiple screens.   

Google Antigravity IDE: A revolutionary, agent-first development platform built on a VS Code foundation. Unlike traditional coding assistants that merely autocomplete syntax in a sidebar, Antigravity introduces an "Agent Manager" (or Mission Control). This interface allows the user to spawn multiple autonomous agents that can execute tasks asynchronously across different workspaces. These agents possess the capability to read files, actuate terminal commands (e.g., installing dependencies, starting servers), and even control an embedded browser to visually verify that the code they wrote functions correctly in the DOM.   

The "God Mode" Workflow: Bridging Design and Code

The traditional friction point in software development is the handoff from the design phase to frontend engineering. To execute the 7-day launch, this friction is eliminated by connecting Stitch directly to Antigravity using the Model Context Protocol (MCP). MCP acts as an automated, secure bridge that allows the AI agents in the IDE to ingest data and context from external cloud services.   

Phase 1: Generative Design in Google Stitch
Instead of manually dragging boxes in Figma, the director utilizes highly specific plain-language prompts in the Stitch canvas.   

Execution: "Create a clean, minimalist SaaS dashboard for a university document repository. The primary view must be a data table displaying PDF study guides with columns for Title, Course Code, Professor, and Date. Include a prominent 'Upload Material' button and a persistent sidebar navigation menu."

Stitch will instantly generate the visual prototype, define the overarching design system, and allow for interactive user-journey testing directly in the browser.   

Phase 2: The MCP Handshake
To seamlessly transfer this design into the codebase, the director generates a secure API key from the Google Stitch settings. Within the Antigravity IDE, this key is injected into the MCP Server configurations. This secure handshake grants the Antigravity coding agents direct read access to the visual design, the DOM structure, and the raw React/Tailwind code residing in the Stitch cloud project.   

Phase 3: Autonomous Implementation via Antigravity
Operating from the Antigravity Agent Manager, the director dispatches high-level architectural commands:

Frontend Orchestration: "Agent A: Utilize the Stitch MCP connection to fetch the 'Repository Dashboard' project. Extract the typography and color palette into a DESIGN.md file. Scaffold a new React/Vite application that accurately replicates the Stitch UI components using Tailwind CSS.".   

Backend Orchestration: "Agent B: Construct a Python FastAPI backend server. Implement a PostgreSQL connection matching the schema outlined in schema.sql. Build RESTful endpoints for handling PDF uploads, and integrate the email-validator library to handle the user registration logic."

Verification: Antigravity agents do not operate in a black box. They produce "Artifacts"—structured, reviewable outputs such as implementation plans and code diffs—before executing changes. The IDE's built-in Browser Agent will autonomously launch the local server, navigate to the newly created frontend, and visually confirm that the code matches the intended design, allowing the director to review the results without writing a single line of test code.   

Required Deliverables for MVP Execution
1. Feature Matrix (Prioritization for 1-Week Launch)

To meet the aggressive deadline, features must be strictly prioritized to focus solely on core value delivery and security.

Priority Level	Feature Description	Architectural Rationale
Critical (Must Have)	DNS MX Email Validation	The primary defense mechanism against spam and unauthorized access.
Critical (Must Have)	JWT Magic Link Auth	Eliminates the security overhead of storing and hashing user passwords.
Critical (Must Have)	PostgreSQL Relational Schema	Essential for managing the complex mapping of courses, terms, and professors.
Critical (Must Have)	PDF Blob Upload to Supabase	The core functional utility of the platform.
Important (Should Have)	MD5 Cryptographic Hashing	Silently blocks duplicate uploads and automates DMCA repeat-infringer enforcement.
Important (Should Have)	Basic Search and Filtering	Allows students to locate materials by Course Code or Professor ID.
Deferred (Could Have)	PDF Thumbnail Generation	Enhances user experience but requires heavy backend processing (e.g., PyMuPDF) that extends development time.
Excluded (Won't Have)	In-browser PDF Annotation	Massive feature creep; distracts from the core sharing utility.
Excluded (Won't Have)	Paywalls or Subscription Unlocks	Subverts the goal of building a high-trust, accessible community network.
2. Recommended Tech Stack

Operational Layer	Recommended Technology	Alternative Consideration	Justification for Recommendation
Frontend Framework	React (via Vite) + Tailwind CSS	Vue.js	React and Tailwind are the native structural outputs of Google Stitch, ensuring zero-friction ingestion by the Antigravity agents.
Backend API	Python (FastAPI)	Node.js (Express)	Aligns perfectly with the director's existing Python skills. FastAPI is modern, asynchronous, and excels at handling HTTP requests and JWT logic.
Database & Auth	Supabase (PostgreSQL)	Google Firebase	PostgreSQL handles complex relational course data effortlessly. Row Level Security (RLS) pushes authorization to the database layer.
Cloud Storage	Supabase Storage (S3-Compatible)	Amazon S3	Keeps storage natively integrated with the database, reducing architectural complexity.
Agentic Tooling	Google Stitch & Antigravity IDE	Figma & Cursor	
Deep ecosystem integration. The Stitch MCP server allows Antigravity to read designs directly from the cloud.

Moderation API	Cloudmersive API	Klippa DocHorizon	
Offers specific, easily integrated REST endpoints for real-time virus scanning and AI spam detection on uploaded files.

  
3. AI Tool Guide: Task Allocation

Google Stitch: Dedicated exclusively to visual ideation, layout structure generation, and establishing the unified design system (colors, fonts, padding).

Antigravity Agent Manager: Utilized as the primary command center to run frontend and backend tasks in parallel.

Antigravity Editor View: Used for highly granular, synchronous debugging. If the FastAPI routing fails, the director can highlight the specific Python function and use the inline "Command" feature to instruct the AI to patch the logic.   

Antigravity Browser Agent: Delegated to perform automated User Interface testing, ensuring that buttons correctly trigger backend API calls within the rendered DOM.   

4. Seven-Day Development Roadmap

Day	Primary Objective	Key Milestones & Agentic Prompts
Day 1	Infrastructure & Ideation	
Provision Supabase project. Initialize GitHub repository. Set up Antigravity IDE and authorize the Stitch MCP server.

Day 2	UI Generation (Stitch)	Use Stitch to generate the Login, Dashboard, Course View, and Upload Modal interfaces. Finalize the Design Tokens.
Day 3	Frontend Scaffolding	Instruct Antigravity: "Using the Stitch MCP, scaffold a React/Vite application implementing the Repository Dashboard layout using Tailwind CSS." Review the generated Artifacts.
Day 4	Backend Architecture	Instruct Antigravity: "Build a Python FastAPI server. Implement the email-validator library for DNS checking and build the PyJWT Magic Link authentication flow."
Day 5	Database Integration	Connect the React frontend to Supabase. Implement the PDF upload functionality to Supabase Storage. Implement the MD5 hashing logic in Python before database insertion.
Day 6	Security & Policy	Write the PostgreSQL Row Level Security (RLS) policies to lock down data access. Integrate the Cloudmersive API to scan uploads for viruses.
Day 7	Testing & Deployment	Deploy Antigravity Browser Agents for end-to-end flow testing. Deploy the frontend to Vercel (free tier). Deploy the Python backend to Render (free tier) or Heroku using GitHub Student Pack credits.
  
5. Prioritized Learning Resources

To successfully execute this roadmap, the Project Director must focus on understanding high-level architectural concepts and agentic prompt engineering, rather than memorizing Python syntax.

Agentic Workflow Mastery: Getting Started with Google Antigravity (Google Developers Codelab). This is the definitive guide to understanding the Agent Manager, Artifacts, and MCP integration.   

Database Architecture: PostgreSQL Schemas Explained: The Missing Tool for Clean, Scalable Database Design. Crucial for understanding how to structure the relational tables for courses and academic terms.   

Security Implementation: Supabase Official Documentation on Row Level Security (RLS). Understanding how to write SQL security policies is paramount, as it replaces the need to write complex Python authorization logic.

Legal Compliance: U.S. Copyright Office guidelines on DMCA Section 512 (Safe Harbor). Essential reading to ensure the Notice and Takedown mechanisms are legally robust.

6. Budget Forecast (First 6 Months)

The aggressive utilization of free-tier cloud services and the GitHub Student Developer Pack ensures that the MVP can launch with zero initial capital expenditure, scaling predictably only as user adoption demands.

Resource Category	Free Tier Capabilities	Paid Tier Trigger & Estimated Cost
Supabase (DB, Auth, Storage)	
500MB Database, 1GB Storage, 50K Active Users, 2 Projects.

$25/month (Pro Plan). Triggered when PDF uploads exceed 1GB. Provides 100GB storage, 8GB DB, and prevents the project from pausing due to inactivity.

Email Verification	email-validator Python library operates locally and is entirely free and open-source.	$0. Replaces third-party APIs that charge after 100 verifications.
Frontend Hosting	Vercel or Netlify free tiers provide highly generous bandwidth for static React apps.	$20/month (Pro Plan). Triggered only if bandwidth exceeds 100GB/month (highly unlikely for an MVP).
Backend Hosting	
Render's free tier is sufficient but spins down during inactivity. Heroku is free via GitHub Student Pack credits.

$7/month (Render basic tier) if continuous uptime is required without GitHub credits.
Domain Name	
One free .TECH or Name.com domain for 1 year via GitHub Student Pack.

~$15/year upon renewal in Year 2.
Total Est. Launch Cost	$0	N/A
Total Est. Month 6 Cost	N/A	~$32/month (Assuming upgrade to Supabase Pro and continuous backend hosting).
  
By synthesizing the rapid prototyping capabilities of Google Stitch with the autonomous engineering power of the Antigravity IDE, this strategy empowers a single Project Director to deploy a highly secure, legally compliant, and architecturally sound educational platform. The reliance on rigorous PostgreSQL structuring and automated DNS email verification ensures that the platform circumvents the structural flaws of market incumbents, providing a high-trust, scalable solution for the Northwestern University community.

