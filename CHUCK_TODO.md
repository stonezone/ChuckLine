# Chuck Harlan – Owner Task Checklist

This document lists everything Chuck (or his ops contact) needs to deliver so the engineering team can finish the Real-Estate AI assistant MVP. Each item includes the expected output to hand back.

## 1. Branding & Messaging Inputs

1. **Bio + Positioning**
   - Task: Write a short bio (150–250 words) emphasizing luxury expertise on Oahu.
   - Deliverable: Markdown or Google Doc with approved copy.
2. **Neighborhood Highlights**
   - Task: Provide bullet summaries for primary areas (Honolulu, Kailua, North Shore, Ko Olina).
   - Deliverable: Table or bullets with notable features, average price ranges, and target clientele.
3. **Buyer & Seller Process Notes**
   - Task: Describe Chuck’s standard process (pre-approval expectations, staging, marketing plan, etc.).
   - Deliverable: Two separate documents (buyer vs. seller) or one doc with labeled sections.
4. **FAQs**
   - Task: List 10–15 common questions Chuck answers (financing, taxes, escrow, military relocation).
   - Deliverable: Spreadsheet or markdown with Q&A pairs.
5. **Showcase Listings / Case Studies**
   - Task: Provide 3–5 anonymized examples of recent deals (address optional, neighborhood + price range preferred).
   - Deliverable: Bullet list or slide deck with key stats.

## 2. Third-Party Accounts & Secrets

1. **SendGrid**
   - Task: Create account, verify sending domain (e.g., `@chuckharlan.com`), generate API key.
   - Deliverable: API key (secure channel) + confirmation of verified domain/sender.
2. **Calendly**
   - Task: Set up profile, create event types (`intro-call`, `showing`), connect Google Calendar.
   - Deliverable: Base URL (e.g., `https://calendly.com/chuck-harlan`) + event type names and descriptions.
3. **Google Workspace / Calendar**
   - Task: Enable Calendar API, create service account with delegated authority, share calendar ID dedicated to bookings.
   - Deliverable: Service account JSON (secure channel) + calendar ID.
4. **Postgres (AWS or Azure)**
   - Task: Provision Aurora Serverless v2 (Postgres) or Azure Flexible Server (burstable tier), create database + user.
   - Deliverable: Connection string (host, port, db, username, password, SSL mode) shared securely.
5. **Cloud Hosting Access**
   - Task: Confirm AWS or Azure subscription, create IAM user/service principal with permissions to deploy container apps, manage secrets, and create networking resources.
   - Deliverable: Credential bundle (Access key/secret or client ID/secret/tenant) + region preference.
6. **Domain / SSL**
   - Task: Decide whether the chat widget/portal will live on the main domain or subdomain; be ready to add DNS records/CNAMEs.
   - Deliverable: Target domain/subdomain list and DNS contact info.

## 3. Compliance & Preferences

1. **Communication Tone**
   - Task: Approve sample tone (friendly, professional, concise) or provide edits.
   - Deliverable: Short note confirming preferred tone and any phrases to avoid.
2. **Legal/Disclaimer Text**
   - Task: Provide any mandatory disclosures, license numbers, brokerage statements.
   - Deliverable: Doc with finalized wording.
3. **Internal Bot Access**
   - Task: Choose password + recovery email for the private portal.
   - Deliverable: Securely share credentials or confirm use of managed auth provider (e.g., Clerk) with admin email.

## 4. Optional / Future

1. **Voice Assets** (if pursuing soon)
   - Task: Provide preferred voices or sample recordings for TTS.
   - Deliverable: Audio references or voice descriptions.
2. **Additional Agents**
   - Task: List other agents who might join later so we can plan onboarding.
   - Deliverable: Names, markets, and desired go-live windows.

---
**How to return items:**
- Send documents via shared drive or email; send secrets through the designated secure channel (1Password, Vault link, etc.).
- Check items off this list as they are delivered to keep everyone aligned.
