# Lance

Internal operating system for one company. Lance holds the directory, delivery, the commercial pipeline, the client desk, and the books. Sign-in is real. Authority is by role. Every action is recorded as the person who is signed in.

| | |
|---|---|
| Status | Describes the product as built |
| Company name | Lance |
| Staff addresses in opening data | `@lance.dev` |
| Employee codes | `TX-` |
| Currency | Indian rupees, on Finance only |
| Audience | Founder, chief executive, and anyone operating or changing the system |

Money is not shown on Home. Letters are issued inside Lance and are not sent by a mail server. Meetings can store a link a person pastes. Lance does not create Google Calendar events.

---

## 1. Purpose

Lance replaces a set of separate tools for a company that sells and delivers software and related services. One signed-in person moves through people, delivery, commercial work, money, and the office around them.

This document is the project record. It states what the product does, who may do it, what data is present when a workspace is first opened, and where that behaviour lives in the source. It is not a design sketch and not a backlog. Sample people, sample deals, and sample books are opening data. They change as soon as someone enrolls a person, completes work, or posts an entry. They are not statutory accounts.

## 2. What the product will not do

- It does not send email. Welcome, thank-you, invoice, and handover notes are stored with status `issued`. Copy and a mailto link are the handoff to a mail program.
- It does not create Google Calendar events. It can read existing events and free/busy time when that connection is present.
- It does not show rupees on Home, on the client progress strip, or in the operational follow-up list. Charts of money are on Finance only.
- It does not invent an assistant answer when Lance AI is not configured.
- It does not treat the founder mailbox and the chief executive’s mailbox as one login.
- It does not re-fire a rule that has already been recorded for that lead, client, or day. Pausing the won-lead rule does not secretly issue the pack.
- It does not accept a file whose encoded content is longer than 900,000 characters, about 650 KB.
- It does not include two-factor sign-in, a deadline job separate from the follow-up sweep, or a control that re-arms a deduplicated rule.

## 3. Identity

The founder and the chief executive are two seats. They are not one profile with two titles. Signing in as one does not overwrite the other. Extra profiles that claim the founder role are demoted, except these two identities. The founder display name is rewritten to Lance on each request so a later edit cannot drift it. The chief executive path refuses to stamp a founder login into the CEO profile.

| | Chief executive | Founder |
|---|---|---|
| Display name | Vides | Lance |
| Title | Founder & CEO | Founder |
| Role in the product | CEO | Founder / Director |
| Sign-in email | videshthota889@gmail.com | tronx.agency@gmail.com |
| Phone | 6305003695 | 6305003695 |
| Username | vides | founder |
| Employee code | TX-1001 | TX-1000 |
| Location | Bengaluru | Bengaluru |

Both see the whole company. Organisation settings stay with the CEO. The two mailboxes are sign-in identities. They are not a brand name, and they are not interchangeable.

Sign-in accepts the enrolled email and a password, and also Google or X where those providers are configured. An invitation is claimed only by the email it was issued to. The login screen states that the founder seat and the CEO seat are different mailboxes.

## 4. A working day, by role

**Chief executive.** Home names one thing. Do it, or assign it. The rest of the company is visible: every task, every client, finance, the audit log, and organisation settings. Enroll from Employees or the command palette. A won deal issues the client pack without a second manual step, provided that rule is on.

**Founder.** The same company view, including finance, audit, announcements, and the right to post money. Organisation settings stay with the CEO. The founder enrolls people and can see their own work and everyone else’s.

**Executive assistant.** Runs onboarding, enrollment, calendar, announcements, and follow-through. Sees finance and does not post it. Assigns work. Does not change organisation settings and does not deactivate people. The desk checklist covers the first two weeks. After that, the operating rhythm replaces it. The opening assistant is Meera Iyer.

**Manager.** Enrolls the team, assigns work, reviews it, manages leads and sales notes, and edits workflows. No finance screen. No company-wide chat or company-wide meeting. No audit.

**Team lead.** Assigns and reviews inside delivery. Updates projects and adds members. No leads, no finance, and no enrollment of new employees.

**Employee.** Home shows what is theirs. My Work is the list. They start work, send it for review, mark it done, or mark it blocked with a note. They update client work they own, including percent and the latest note, and they cannot hand it to someone else. They can upload a file under the size limit. They do not see the pipeline or the books.

## 5. Information architecture

The sidebar is grouped by the job the person is doing, not by the order features were built. Items the role cannot use are omitted. They are not shown as locked decoration.

| Group | Items | Who sees them |
|---|---|---|
| Today | Home, My Work | Everyone |
| Clients | Clients, Leads, Sales | CEO, founder, executive assistant, manager |
| Delivery | Tasks, Projects, Files, Meetings | Everyone |
| People | Employees, Workflows, Teams, Onboarding | Workflows: executive office and managers. Onboarding: the executive desk |
| Office | Chat, Inbox, Calendar, Finance, Admin, Analytics, Lance AI | Finance if they may view money. Admin if they update employees or may read the audit log |

The header is Search, then Assign (or Add, if the person cannot assign), a meeting shortcut, appearance, and inbox. The person’s name and role sit in the sidebar, not as a second identity in the header. Search opens a command palette: jump to a place, assign work, or enroll someone, according to permission.

On a narrow screen, Assign moves into the page. A bottom bar offers Home, Work, Clients or Tasks, Inbox, and Files.

An employee record opens on tabs: Overview, Work, Projects, Tasks, Files, Messages, Meetings, Onboarding, and Activity.

### Home

Home does one job. It names the single most pressing thing, in this order: overdue work, then work waiting for review, then an overdue call, then something due today. It offers one verb. If nothing is pressing, it says so and points at Assign or My Work.

Three counts sit under that card: still open, due today, and either waiting for review or open around you. Recent activity is five lines. Client progress has no rupee amounts. Calls are listed as who to call, not as deal value.

### Appearance

Each person can set theme (light, dark, or match the system), accent (teal, ink, dusk, or sand), and density (comfortable or compact). The choice is kept on the device. The default accent is teal. Page labels are sentence case.

## 6. Authority

Six roles. Rank decides who may change whom. A person may act on someone else only when their rank is strictly higher. The founder cannot rewrite the CEO.

| Role | Label | Rank | Visibility |
|---|---|---|---|
| CEO | CEO | 5 | Whole company |
| Founder | Founder / Director | 4 | Whole company |
| Executive assistant | Executive Assistant | 3.5 | Whole company |
| Manager | Manager | 3 | Own management scope |
| Team lead | Team Lead | 2 | Own team scope |
| Employee | Employee | 1 | Own work |

Company-wide visibility means the CEO, the founder, and the executive assistant are not filtered to their own tasks. They open another person’s work, clients, and pipeline. An employee opens only what is assigned to them.

A team lead sees their own work, the members of teams they lead, and people who report to them as team lead. A manager sees their own work, people who report to them, and people in departments they head. Search, analytics, and task lists use that same boundary. An employee’s project search is limited to projects they own, belong to, or have a task on. Lead and client search is omitted entirely unless the role may view leads.

The table below is the live permission set. A mark means the role holds it. A blank cell means it does not. Assistant is the executive assistant. Lead is the team lead.

| Permission | CEO | Founder | Assistant | Manager | Lead | Employee |
|---|---|---|---|---|---|---|
| Create and invite employees | Yes | Yes | Yes | Yes | | |
| Update employees | Yes | Yes | | Yes | | |
| Deactivate employees | Yes | Yes | | Yes | | |
| View employees | Yes | Yes | Yes | Yes | Yes | Yes |
| Create managers | Yes | Yes | | | | |
| Create departments | Yes | Yes | | Yes | | |
| Create and manage teams | Yes | Yes | | Yes | | |
| Add team members | Yes | Yes | Yes | Yes | Yes | |
| Create projects | Yes | Yes | | Yes | | |
| Update projects | Yes | Yes | | Yes | Yes | |
| Archive or delete projects | Yes | Yes | | | | |
| Add project members | Yes | Yes | Yes | Yes | Yes | |
| Create and update tasks | Yes | Yes | Yes | Yes | Yes | Yes |
| Assign and reassign tasks | Yes | Yes | Yes | Yes | Yes | |
| Delete tasks | Yes | Yes | | | | |
| Review and approve work | Yes | Yes | | Yes | Yes | |
| Company chat and company meetings | Yes | Yes | Yes | | | |
| Team chat and team meetings | Yes | Yes | Yes | Yes | Yes | |
| Project chat and direct messages | Yes | Yes | Yes | Yes | Yes | Yes |
| Department meetings | Yes | Yes | Yes | Yes | | |
| Project and direct meetings | Yes | Yes | Yes | Yes | Yes | Yes |
| Company analytics | Yes | Yes | Yes | | | |
| Team and project analytics | Yes | Yes | Yes | Yes | Yes | |
| Own work analytics | Yes | Yes | Yes | Yes | Yes | Yes |
| Organisation settings | Yes | | | | | |
| Audit log | Yes | Yes | | | | |
| Send announcements | Yes | Yes | Yes | Yes | | |
| Run executive onboarding | Yes | Yes | Yes | | | |
| View and manage leads | Yes | Yes | Yes | Yes | | |
| View company money | Yes | Yes | Yes | | | |
| Post revenue and cost | Yes | Yes | | | | |

Consequences that follow from the table:

- Enrollment is the CEO, the founder, the executive assistant, and managers.
- Workflows can be edited by the executive office and by managers.
- Team leads assign and review. They cannot open leads or finance.
- Employees create and update tasks only along the transitions in section 8. They can mark their own assigned task done. They cannot set “changes requested” on someone else’s work.
- The founder can audit, announce, and post money. Organisation settings stay with the CEO.
- The executive assistant can see money and cannot post it.

Meeting scope is company, department, team, project, direct, or a selected set of people. The scope a person may start is the meeting permission in the table above.

## 7. People, structure, and onboarding

### 7.1 The person record

Each person has a display name, title, role, and status (`active`, `invited`, or `disabled`). The record also holds employee code, phone, gender, date of birth, emergency contact, employment type, location, work email, username, biography, skills, private notes, manager, team lead, department, team, and joining date.

Employment type is full time, part time, contract, or intern. Avatar colour is chosen from a fixed set so the directory stays consistent.

Enrollment creates the person and an invitation. The invited person claims it by signing in with that email and sets their own password. The enrolling person does not invent a permanent password for them. The invitation link is `/invite/` plus a token, and the product copies that link when enrollment succeeds. A duplicate email is refused. A new enrollment also fires the new-hire rule, which opens a setup task. That task is separate from the invitation.

The next employee code is `TX-` plus one more than the highest existing `TX-` number, starting from 1000. TX-1014 is unused in the opening data, so the next issued code continues from the highest number present, not from the first gap.

The enrollment form records personal and professional fields: full name, email, phone, gender, date of birth, emergency contact, job title, role, department, team, manager, team lead, employment type, location, work email, joining date, skills, biography, private notes, and avatar colour. A new person starts as invited. Founder and executive-assistant enrollments also open the 14-day checklist and land on that desk.

A person cannot change their own role. The CEO cannot be given another role and cannot be disabled. A person can assign only a role their own rank is allowed to create. Updates land immediately and are written to the audit log.

### 7.2 Opening organisation

Eight departments. Heads are people, not labels.

| Department | Head | Purpose |
|---|---|---|
| Software Development | Maya Shah | Product engineering across web, API, and platform |
| Design | Jordan Hale | Product, brand, and interface |
| AI & Automation | Faiziya | Copilots and operational automation |
| Sales | Aisha Khan | Pipeline, accounts, and partnerships |
| Marketing | Noah Kim | Brand, growth, and communications |
| Operations | Lena Ortiz | Delivery, facilities, and internal systems |
| Finance | Kiran Rao | Planning, billing, and controls |
| HR | Kiran Rao | People operations and enrollment |

Four teams.

| Team | Lead | Focus |
|---|---|---|
| MERN Team | Prakash | Hospital, restaurant, and estate platforms |
| Product Design | Jordan Hale | Interface, brand, and the design system |
| Applied AI | Faiziya | Copilots, kiosk, and automation |
| Ops Desk | Lena Ortiz | Internal delivery and vendors |

Reporting lines in the opening data: Maya Shah and Aisha Khan report to the CEO. Engineering and design under Maya report through Prakash or Jordan Hale. Faiziya reports to Maya. Lena Ortiz reports to Kiran Rao. Noah Kim reports to Aisha. Kiran Rao and Meera Iyer report to the CEO. The CEO sits in Software Development for directory purposes.

### 7.3 Executive onboarding

Onboarding is a checklist with an owner, a due offset from the start, a category, and a link into the product. It is not a static page. The executive assistant runs the desk. The founder checklist starts when the founder is enrolled. The assistant checklist starts when the assistant is enrolled. A kickoff meeting is placed on the meetings list inside Lance. It is a Lance meeting, not a Google event created by the product.

Founder checklist, twelve steps. The day is an offset from the start.

| Day | Step | Owner | Intent |
|---|---|---|---|
| 0 | Claim workspace access | Self | Accept the invitation and sign in with the enrolled email |
| 0 | Confirm identity and title | Desk | Name, title, phone, and reporting line match the leadership record |
| 1 | Introduce the executive assistant | Desk | The assistant is the office partner |
| 1 | Kickoff with Founder & CEO | Desk | 45-minute briefing with Vides |
| 1 | Open the operating system | Self | Company chat, meetings, calendar, command palette |
| 3 | Tour departments and flagship work | Desk | Org chart and the hospital, restaurant, and estate projects |
| 3 | Authority briefing | Desk | What they may enroll, approve, announce, and see |
| 7 | Meet department heads | Desk | Engineering, Product, Design, Operations, and Finance |
| 2 | Internal announcement | Desk | Company note that the director has joined |
| 5 | First-week priorities signed off | Both | Three outcomes for week one |
| 10 | 30-day goals recorded | Both | What done looks like at day 30 |
| 14 | Close the first two weeks | Desk | Assistant and CEO confirm the desk runs without the checklist |

Executive assistant checklist, eleven steps.

| Day | Step | Owner | Intent |
|---|---|---|---|
| 0 | Claim workspace access | Self | Accept the invitation and sign in |
| 0 | Office hours and contact | Desk | Hours, phone, and how the CEO reaches the desk |
| 1 | Kickoff with Founder & CEO | Desk | Calendar, meetings, and follow-through |
| 2 | Calendar and meeting protocol | Self | How to start a meeting, paste a Meet link, and choose scope |
| 2 | People directory walkthrough | Desk | Who reports to whom, and how enrollment works |
| 3 | Enrollment flow | Self | Invite a person and copy the invitation link |
| 5 | Communications runbook | Desk | Announcements, direct messages, follow-through |
| 7 | Visitor and guest handling | Desk | External guests, selected meetings, Meet links |
| 5 | First-week operating rhythm | Both | Daily brief, meeting prep, close-of-day notes |
| 10 | 30-day desk goals | Both | What a running executive office looks like at day 30 |
| 14 | Close onboarding | Desk | CEO signs off that the desk is live |

## 8. Delivery

### 8.1 Projects

A project has a name, description, owner, team, status, priority, start, due date, colour, and members. Status is `planning`, `active`, `on_hold`, or `completed`. Priority is `urgent`, `high`, `medium`, or `low`. A member’s role on a project is owner, manager, lead, member, or observer. A project may also carry milestones.

Opening projects:

| Project | Status | Priority | Owner | Scope |
|---|---|---|---|---|
| Hospital Management Platform | Active | Urgent | Vides | Patient portal, appointments, EHR, ward operations |
| Restaurant SaaS | Active | High | Prakash | Orders, kitchen display, inventory, analytics |
| Google Review Automation | Active | High | Aisha Khan | Collection, reply drafts, reputation |
| AI Kiosk | Active | Medium | Faiziya | Voice, vision, queue |
| Real Estate Platform | Planning | Medium | Prakash | Listings, agent CRM, viewings, document vault |

### 8.2 Tasks

A task belongs to a project. It has a title, description, creator, assignee, optional parent task, priority, tags, estimate and actual minutes, an optional block reason, dependencies, checklist items, comments, and a status.

| Status | Meaning |
|---|---|
| Backlog | Not committed |
| To do | Committed, not started |
| In progress | Someone is doing it |
| In review | Waiting on a reviewer |
| Changes requested | A reviewer sent it back. Only a reviewer sets this |
| Completed | Accepted as done. The assignee may set this on their own task |
| Blocked | Cannot move. Requires a reason. Moving to any other status clears the block |

Team lead and above may set any status. An employee may only move along these paths:

- Backlog → to do, or in progress
- To do → in progress, blocked, or backlog
- In progress → in review, completed, blocked, or to do
- In review → in progress, or completed
- Changes requested → in progress, in review, or completed
- Blocked → in progress, or to do
- Completed → in progress, which reopens it

On My Work those moves are verbs, not a row of status names: Start, Send for review, Done, I’m blocked, Resume, and, for a reviewer, Approve, Ask for changes, Keep working, Start again. Blocking or adding a note opens a short panel: the note, and optional time of 0, 15, 30, or 60 minutes. Saving writes the comment, the activity, and, when useful, a notice to the creator. When an assignee marks their own task done, the creator, manager, or team lead is told that the work was marked done.

The task page has the same verbs, plus Log an update. A reviewer still approves or requests changes. The assignee, if they are not the reviewer, can still mark the work done from in review or from changes requested.

Tasks can be viewed as a kanban board or as a list. A project has the same board. Each task can carry a checklist, comments, and time. A running timer can be started and stopped on the task. A manual time entry can also be added. Time is what Analytics later reports. There is no screen capture, key logging, or hidden monitoring. Lance only records work a person logs or moves: tasks, time entries, comments, and status.

Search, from the header or the command palette, matches tasks, projects, people (name, email, or employee code), files, messages in channels the person belongs to, and meetings they attend. People who may view leads also get leads and clients. Results respect the visibility rules in section 6.

### 8.3 Opening task plan

Twenty-nine tasks. Due dates are offsets from the day the workspace is seeded, so they are not printed as calendar dates. Estimates and time already spent are stored in minutes on each task. Two tasks are blocked, and each carries a reason.

| Project | Task | Assignee | Status | Priority |
|---|---|---|---|---|
| Hospital | Hospital patient portal | Vides | In review | Urgent |
| Hospital | Patient appointment API | Hemanth | In progress | Urgent |
| Hospital | Appointment request validation | Hemanth | To do | High |
| Hospital | EHR HL7 adapter | Infran | Blocked — clinic VPN credentials | High |
| Hospital | Ward operations board | Ravi | To do | Medium |
| Hospital | Patient identity verification | Prakash | Completed | High |
| Hospital | Prescription refill flow | Vides | Changes requested | High |
| Hospital | Portal accessibility pass | Harsha | In review | Medium |
| Hospital | Lab results timeline | Ravi | Backlog | Low |
| Restaurant | Restaurant order API | Prakash | In progress | Urgent |
| Restaurant | Kitchen display system | Infran | In progress | High |
| Restaurant | Staff PIN authentication | Hemanth | Completed | High |
| Restaurant | Menu builder | Harsha | In review | Medium |
| Restaurant | Inventory depletion | Ravi | To do | Medium |
| Restaurant | Restaurant analytics | Vides | To do | Low |
| Restaurant | Split tender payments | Infran | Backlog | Medium |
| Reviews | Review request journeys | Aisha Khan | Completed | High |
| Reviews | Reply copilot | Faiziya | In progress | High |
| Reviews | Reputation dashboard | Ravi | In review | Medium |
| Reviews | Moderation queue | Vides | To do | High |
| Reviews | Multilingual replies | Faiziya | Backlog | Low |
| Kiosk | Wake-word and barge-in | Faiziya | In progress | High |
| Kiosk | Attract loop | Harsha | To do | Medium |
| Kiosk | Queue ticket printer | Hemanth | To do | Medium |
| Kiosk | Vision occupancy estimate | Faiziya | Blocked — camera policy review | Low |
| Estate | Listings data model | Prakash | In progress | High |
| Estate | Agent CRM pipeline | Aisha Khan | To do | Medium |
| Estate | Viewing scheduler | Infran | Backlog | Medium |
| Estate | Document vault | Vides | Backlog | Low |

### 8.4 Assigning

Assign work is a dialog, not a separate area of the product. It is available on Tasks, on another person’s profile, and in the command palette, wherever the person has assign permission. The assigner chooses task or client work. Client work is offered only if they may manage leads. They pick a person, a priority, a due date, and a project or a client. The person who receives client work is notified on My Work.

### 8.5 Client work

Client work is the delivery list on a client. It is not an internal project task. Each item has a title, the requirement it satisfies, a percent from 0 to 100, a status (`todo`, `doing`, `review`, `done`), an owner, a position, and a note of up to 500 characters.

The client record shows requirements, the work list, and how far the engagement has moved. My Work lists the person’s open client items, with done items last. The owner of an item may update its status, percent, and note. They may not reassign it. Reassignment requires lead management. Updating an item writes activity. When every item is done, the handover rule in section 11 can close the client.

### 8.6 Files

A file is stored with the company record, including its bytes, not only its name. It can hang off a project, a task, or a client. Encoded content longer than 900,000 characters is rejected with a clear error. Opening the file returns the bytes for download. Uploading a file onto a client fires the “client file tells the owner” rule, unless the owner uploaded it themselves.

## 9. Commercial desk

### 9.1 Leads

A lead is a person at a company. The record holds email, phone, title, city, industry, website, source, temperature, stage, value in rupees, a score, an owner, a next follow-up date, last contact, notes, and, if lost, a reason.

| Field | Allowed values |
|---|---|
| Source | Inbound, referral, outbound, website, partner, event |
| Temperature | Hot, warm, cold |
| Stage, in order | New, contacted, qualified, proposal, negotiation, won, lost |

Open pipeline value on the leads list excludes won and lost. Marking a lead won is the commercial commit. Marking it lost closes it.

The score is a sorting aid, not a forecast. It starts from the stage, then adjusts, and is clamped between 0 and 100.

| Stage | Base score |
|---|---|
| New | 18 |
| Contacted | 32 |
| Qualified | 52 |
| Proposal | 70 |
| Negotiation | 84 |
| Won | 100 |
| Lost | 0 |

Hot adds 12. Cold subtracts 8. A value of ₹10,00,000 or more adds 8. An overdue follow-up on a lead that is neither won nor lost subtracts 10.

Activity on a lead is a note, call, email, meeting, WhatsApp message, or follow-up. Each activity can set the next date. Sales updates are a separate log: a title, a body, a next step, and a time, tied to a lead or a client. They are not a free-floating notebook.

### 9.2 What happens when a lead is won

If the built-in won-lead rule is enabled, marking the lead won does all of the following once:

1. Creates the client if one does not already exist for that lead. Status is `onboarding`. Requirements default to the lead notes.
2. Opens two starter work items: confirm requirements, at 10 percent and doing, and delivery, at 0 percent and to do.
3. Issues three letters, status `issued`: welcome, thank-you, and invoice.
4. Tells leadership that the lead is on the client desk and that the three letters exist.

The invoice number is `LN-` plus the last four characters of the client identifier, in capitals. The amount is the lead value. The body names Lance, the client, and the requirement. Letters can be copied or opened with a mailto link. Status stays `issued`. This document does not describe them as sent.

If that rule is paused, marking a lead won does not fall back to issuing the pack. The pause is honoured. If the automation store itself is missing, the product falls back to opening the client and issuing the pack directly, so a missing table does not silently drop onboarding.

Client status after onboarding is `active`, `paused`, or `complete`. A follow-up letter can be issued later by hand or by the handover rule. Letter kinds are `welcome`, `thanks`, `invoice`, and `follow_up`.

### 9.3 Opening pipeline

These eight leads are created the first time the commercial record is opened, and only if the workspace has no leads yet. Follow-up dates are relative to that day. Open pipeline, excluding won and lost, is ₹56,50,000. Won value is ₹18,50,000. Lost value is ₹7,50,000.

| Account | Contact | Stage | Source | City | Value (₹) |
|---|---|---|---|---|---|
| Aarogya Hospitals | Dr. Kavya Reddy, CIO | Won | Referral | Hyderabad | 18,50,000 |
| Nava Kitchen Group | Sameer Patel, Founder | Proposal | Inbound | Mumbai | 9,40,000 |
| Coastal Estates | Priya Menon, Head of Sales | Negotiation | Partner | Kochi | 12,00,000 |
| BrightBite QSR | Arun Iyer, Ops Director | Qualified | Website | Chennai | 4,80,000 |
| Orbit Malls | Mehul Shah, CX Lead | Contacted, follow-up overdue | Event | Ahmedabad | 6,20,000 |
| Lotus Clinics | Nandini Rao, Practice Manager | New | Outbound | Bengaluru | 3,10,000 |
| Northwind Logistics | Vikram Das, IT Head | Lost | Outbound | Delhi | 7,50,000 |
| Harbor Brands | Leila Costa, CMO | Qualified | Inbound | Remote | 21,00,000 |

Sample sales notes already on the record: a proposal to Nava Kitchen, a call with Coastal Estates about commission language, an overdue follow-up on the Orbit Malls pilot, and a meeting note that the reply copilot was demoed to BrightBite.

Aarogya is the won account. The won-lead rule places that hospital on the client desk with the three letters and the two starter work items. Until that rule has run in a given workspace, Aarogya exists as a won lead and as posted finance lines. The client pack appears when the rule executes.

## 10. Finance

Finance is a separate screen. It is not on Home. The CEO, the founder, and the executive assistant may open it. Only the CEO and the founder may post an entry. Managers, team leads, and employees do not see it in navigation.

An entry is revenue or cost, a category, an amount in rupees stored as a whole number, a date, a title, optional notes and vendor, an optional link to a lead or project, and a status. Posted entries count toward the totals. An amount of zero is rejected. The screen shows year-to-date revenue, cost, and profit, the current month, totals by category, and totals by lead.

| Kind | Categories |
|---|---|
| Revenue | Project, retainer, license, support, other |
| Cost | Payroll, tools, cloud, vendors, office, travel, marketing, tax, other |

### Opening books

These entries are created with the opening leads, once. Dates are counted back from the day the books are first opened, so they stay inside that year. They are sample posted entries for a company that already has a hospital account and a small pipeline. They are not a bank feed. Posting, voiding, or a fresh workspace changes them.

For a workspace first opened in October 2026:

| | Amount (₹) |
|---|---|
| Revenue | 34,65,000 |
| Cost | 29,22,500 |
| Profit | 5,42,500, about 16 percent of revenue |

| Kind | Title | When, relative to opening | Amount (₹) |
|---|---|---|---|
| Revenue | Aarogya Hospitals — discovery and design | 5 months prior | 6,20,000 |
| Revenue | Aarogya Hospitals — appointment API | 3 months prior | 7,40,000 |
| Revenue | Aarogya Hospitals — portal milestone | 1 month prior | 4,90,000 |
| Revenue | Aarogya Hospitals — go-live | Opening month | 8,90,000 |
| Revenue | Hospital OS annual license | 1 month prior | 1,20,000 |
| Revenue | Nava Kitchen — discovery retainer | 4 months prior | 1,80,000 |
| Revenue | Hospital OS support window | 2 months prior | 45,000 |
| Revenue | BrightBite evaluation sprint | Opening month | 2,20,000 |
| Revenue | Harbor Brands discovery | Opening month | 1,60,000 |
| Cost | April through September payroll, six entries | Six pay months | 26,83,000 |
| Cost | Design and analytics stack | Opening month | 42,000 |
| Cost | Database, storage, inference | Opening month | 28,500 |
| Cost | HL7 contractor | 1 month prior | 64,000 |
| Cost | Partner event booth | 1 month prior | 18,000 |
| Cost | Bengaluru studio | Opening month | 35,000 |
| Cost | GST installment | 2 months prior | 52,000 |

Payroll is six posted lines: ₹4,20,000, ₹4,35,000, ₹4,48,000, ₹4,52,000, ₹4,60,000, and ₹4,68,000. Titles run April to September even when the entry date falls on the following month’s pay date. Non-payroll cost is ₹2,39,500.

Deal value on a lead is not the same number as posted revenue. Aarogya’s lead value is ₹18,50,000. Posted Aarogya lines sum to more than that because license and support sit outside the original deal. Nava, BrightBite, and Harbor have posted discovery or sprint revenue while their leads are still open. Money can be recognised before a lead is won. Finance is where that is visible.

## 11. Automation

A rule has a name, a description, a trigger, a condition, one or more actions, and an enabled flag. Built-in rules can be paused. Pausing does not delete them. Custom rules use the same triggers and actions. Each run is stored. The Workflows screen shows the rule, whether it is on, and its history. The executive office and managers may edit rules. A custom rule can be removed. A built-in rule cannot. The product refuses with “Built-in workflows can be paused, not removed.”

| Trigger | Fires when |
|---|---|
| `lead.stage` | A lead’s stage changes |
| `client.progress` | Client work changes |
| `followup.overdue` | A live lead’s follow-up date has passed |
| `employee.enrolled` | Someone is enrolled |
| `sales.logged` | A sales note is logged |
| `file.uploaded` | A file is stored |

A condition can require a stage, require that every client work item is done, or require percent complete at or above a number. Actions are: notify the owner (optionally skipping the person who just acted), notify leadership, create a task, set client status, issue a follow-up letter, or issue the welcome pack. The welcome pack runs only when the stage is won.

Placeholders in action text are `{subject}` (usually the company or the person), `{detail}` (the note or the file name), and `{stage}`.

The same event does not apply twice. There is no separate “arm again” control. A handover that has already fired for a client will not fire a second time if the work is reopened and finished again, until the stored key is cleared outside the product. Overdue nudges are swept when the workspace is loaded, not by a hidden clock.

| Event | Recorded once per |
|---|---|
| Lead stage | Rule, lead, and stage |
| Client complete | Rule and client |
| Percent threshold | Rule, client, and threshold |
| Overdue follow-up | Rule, lead, and day |
| Enrollment | Rule and person |

| Rule | When | What it does |
|---|---|---|
| Won lead opens the client | Stage becomes won | Issues welcome, thank-you, and invoice. Tells leadership. |
| Handover when the work is done | Every client work item is done | Marks the client complete, issues a handover note, tells the owner. |
| Nudge an overdue follow-up | A live lead’s follow-up date has passed | Tells the owner, at most once that day, to open the lead and log what happened. |
| Desk task for a new hire | Someone is enrolled | Opens a task titled “Set up the desk for {name}”. The enrollment notice still goes out on its own. |
| Sales note reaches the owner | A meeting note is logged | Tells the owner, unless they wrote the note. |
| Client file tells the owner | A file is stored on a client | Tells the owner, unless they uploaded it. |

## 12. Office

### 12.1 Chat

Channels are company, department, team, project, or direct. A person can also open a group channel. Presence shows who is typing and when each member last read the channel. Messages can carry reactions. A person can delete their own message. Search only returns messages from channels the person belongs to.

### 12.2 Inbox and announcements

Notifications cover review requests, assignment, a won lead, an overdue follow-up, a file added, and a sales note. Each notification stores a type, a title, a body, and a link back to the record. In-app alerts are on for assignments, mentions, reviews, meetings, and missed deadlines. Email and push are not sent. The Settings screen says they can follow once a mail provider is configured.

Announcements are a separate company note. Sending one notifies every other active person and writes an audit row. People, Departments, Teams, Announcements, Audit, and Settings are the Admin tabs, and each tab is omitted when the role lacks that permission. Founder and executive-assistant enrollment is called out on the Admin page because it opens the first-week desk automatically.

### 12.3 Calendar and meetings

A meeting stores title, time, attendees, scope, status, and an optional Google Meet link. Scope is company, department, team, project, direct, or a selected set of people. Where the calendar connection is available, Lance can list calendars, search events, and read free/busy time. It cannot create the event and it cannot mint a Meet link. The person creates the room in Meet and pastes the URL. Settings shows whether Google Calendar is connected for the signed-in viewer. A kickoff written by onboarding is a Lance meeting.

Google Drive, Gmail, Slack, and Microsoft Teams are not connected. The Integrations screen says they stay out until a connector exists. Credentials are never stored in the browser.

### 12.4 Settings

Settings has five tabs.

| Tab | What it does |
|---|---|
| Profile | Name, phone, location, skills, and biography. The sign-in email shown here is the enrolled address. |
| Appearance | Light, dark, or match the system. Accent: teal, ink, dusk, or sand. Density: comfortable or compact. Applied immediately and kept for that person. |
| Security | Change password. The new password must be at least 8 characters. Other sessions are revoked when the platform supports it. Invitation is the verification path. Reset-by-email is not configured. Two-factor sign-in is not present. |
| Integrations | Google Calendar read access, and an explicit statement that creating a Meet link is not available. |
| Notifications | States that alerts are in-app only, and that Lance does not monitor the screen or the keyboard. |

Signing out is available from Profile and from Security.

### 12.5 Lance AI

The assistant answers from the workspace the signed-in person is allowed to see: projects, overdue work, blocked work, work due today, and workload. It does not widen visibility. If `XAI_API_KEY` is not configured, the screen says Lance AI is not available. It does not invent an answer.

### 12.6 Admin

Admin is limited to people who can update employees or read the audit log. Anyone else is returned to Home.

| Tab | Who sees it | What it does |
|---|---|---|
| People | Anyone who can open Admin | Change title, role, or status, within rank. Enroll, if the role may enroll. |
| Departments | People who may create departments | Add a department and name its head. |
| Teams | People who may create teams | Add a team and name its lead. |
| Announcements | People who may announce | Write a company note. |
| Audit | CEO and founder | The latest 40 audit rows: actor, action, target, summary, and time. |
| Settings | CEO only | The organisation display name. The change is audited. |

The audit records sensitive changes with the actor. A member update is one of those changes.

### 12.7 Analytics

Analytics is operational. It is not a surveillance view, and it does not chart money.

The eyebrow changes with the role: Company for the executive office, Team for a manager or team lead, Personal for an employee. Four counts are always the signed-in person’s own: active tasks, completed tasks, overdue tasks, and logged time.

Below that, the screen shows completions for the last seven days, a count of tasks by status, project velocity (done against total, plus minutes), and workload by person. Workload and status counts follow the visibility rules in section 6. Project totals are counts of top-level tasks, not subtasks. Overdue means not completed, with a due date before today.

## 13. Opening roster

Fifteen people. All are full time and active in the opening data. TX-1014 is unused. Phone numbers in the sample directory are synthetic except the two leadership numbers, which are the number specified for both seats.

| Code | Name | Title | Role | Email | Place |
|---|---|---|---|---|---|
| TX-1000 | Lance | Founder | Founder | tronx.agency@gmail.com | Bengaluru |
| TX-1001 | Vides | Founder & CEO | CEO | videshthota889@gmail.com | Bengaluru |
| TX-1002 | Kiran Rao | Director, Finance & HR | Manager | kiran@lance.dev | Bengaluru |
| TX-1003 | Maya Shah | Engineering Manager | Manager | maya@lance.dev | Bengaluru |
| TX-1004 | Aisha Khan | Product Manager | Manager | aisha@lance.dev | Hyderabad |
| TX-1005 | Prakash | Engineering Lead | Team lead | prakash@lance.dev | Bengaluru |
| TX-1006 | Jordan Hale | Design Lead | Team lead | jordan@lance.dev | Remote |
| TX-1007 | Hemanth | Backend Engineer | Employee | hemanth@lance.dev | Bengaluru |
| TX-1008 | Infran | Full-stack Engineer | Employee | infran@lance.dev | Chennai |
| TX-1009 | Harsha | Product Designer | Employee | harsha@lance.dev | Bengaluru |
| TX-1010 | Faiziya | AI Engineer | Employee | faiziya@lance.dev | Bengaluru |
| TX-1011 | Ravi | Frontend Engineer | Employee | ravi@lance.dev | Pune |
| TX-1012 | Lena Ortiz | Operations Lead | Team lead | lena@lance.dev | Bengaluru |
| TX-1013 | Noah Kim | Marketing Associate | Employee | noah@lance.dev | Remote |
| TX-1015 | Meera Iyer | Executive Assistant | Executive assistant | meera@lance.dev | Bengaluru |

## 14. Data model

One organisation. Records cascade from it. Identifiers are text. Money is an integer number of rupees. Dates that drive follow-ups and finance are calendar dates, not timestamps.

| Area | Tables | What they hold |
|---|---|---|
| Access | `user`, `session`, `account`, `verification` | Sign-in. A profile links to a user when the invitation is claimed |
| Company | `organizations`, `profiles`, `departments`, `teams`, `team_members` | The directory and reporting structure |
| Delivery | `projects`, `project_members`, `milestones`, `tasks`, `task_dependencies`, `checklist_items`, `comments`, `time_entries` | Projects and the work on them |
| Files | `attachments` | Name, type, and the stored bytes. May point at a project, a task, or a client |
| Office | `channels`, `channel_members`, `messages`, `message_reactions`, `channel_typing`, `notifications`, `announcements`, `meetings`, `meeting_participants`, `calendar_events` | Chat, inbox, announcements, meetings |
| Record | `activity_logs`, `audit_logs`, `user_preferences`, `invitations` | What happened, the audit trail, appearance, and outstanding invites |
| Commercial | `leads`, `lead_activities`, `sales_updates`, `finance_entries` | Pipeline, conversations, and the books |
| Clients | `clients`, `client_work`, `client_letters` | The desk, the work list, and issued letters |
| Automation | `automations`, `automation_runs`, `automation_dedupe` | Rules, history, and the keys that stop a repeat |
| Onboarding | `executive_onboardings`, `onboarding_steps` | The two executive checklists |

SQL is applied in filename order from `migrations/`.

| File | What it adds |
|---|---|
| `0001_auth.sql` | Sign-in tables |
| `0002_tronx.sql` | Organisation, people, projects, tasks, chat, files, activity, audit. The filename is historical. The product name is Lance. Do not rename it. Applied migrations are recorded by filename |
| `0003_org.sql` | Departments and announcements |
| `0004_os.sql` | Meetings, participants, invitations |
| `0005_presence.sql` | Typing presence |
| `0006_onboarding.sql` | Executive onboarding |
| `0007_commercial.sql` | Leads, lead activity, finance entries |
| `0008_clients.sql` | Clients, client work, letters, sales updates, and file bytes |
| `0009_automations.sql` | Rules, runs, and dedupe keys |
| `0010_work_notes.sql` | The note column on client work |

`migrations/auth/` is the auth package schema. The application migrator does not apply that folder on its own.

## 15. Engineering

The interface is React 19 on TanStack Start, TanStack Router, and TanStack Query, styled with Tailwind CSS v4. Screens call server functions. Those functions check the signed-in user and the role before they read or write. The browser does not choose whose data it may see.

Postgres is used when `DATABASE_URL` is set. Migrations run during `npm run build` and are recorded in `_migrations`, so each file runs once. When `DATABASE_URL` is unset, the app uses an in-memory Postgres (PGLite) and applies the same SQL files at startup. That database is empty again after the dev server process restarts. Opening data is seeded on first use, not by a separate fixture command.

```bash
npm install
npm run dev
```

The dev server listens on port 8080.

```bash
npm run typecheck
npm run test
npm run lint
npm run build
```

`npm run build` produces the production bundle, copies the local database assets the preview server needs, and applies pending migrations when `DATABASE_URL` is set. Without that variable, migration is skipped and the log says so.

Do not commit a `.env` file. On deploy, the platform supplies `DATABASE_URL` and the auth credentials. Only variables prefixed with `VITE_` reach the browser. `XAI_API_KEY` stays on the server.

| Path | Responsibility |
|---|---|
| `src/routes/_app/` | Signed-in screens |
| `src/routes/login.tsx` | Sign-in |
| `src/routes/invite.$token.tsx` | Invitation claim |
| `src/components/shell.tsx` | Navigation and header |
| `src/components/assign-work.tsx` | Assign dialog |
| `src/lib/permissions.ts` | Roles, rank, and the permission table |
| `src/lib/types.ts` | Shared types and the labels shown in the product |
| `src/lib/server/owner.ts` | The two leadership identities |
| `src/lib/server/seed.ts` | Opening directory, projects, and tasks |
| `src/lib/server/commercial.ts` | Leads, sales, finance, and the opening books |
| `src/lib/server/clients.ts` | Clients, letters, and client work |
| `src/lib/server/automations.ts` | The rule engine |
| `src/lib/server/onboarding.ts` | The two checklists |
| `src/lib/server/fns.ts` | Server functions the screens call |
| `src/lib/db.ts` | Database connection and migration load |
| `src/styles.css` | Theme tokens. New interface colour uses these tokens |

## 16. Rules that must not drift

- Keep the two mailboxes. Do not merge the founder into the CEO, and do not rewrite either address.
- The company name on screen is Lance. Do not restore an earlier name in labels, staff addresses, placeholders, or the assistant’s name.
- Employee codes stay `TX-`.
- Do not render rupee amounts on Home.
- Do not describe an issued letter as delivered.
- Do not claim a Google event was created.
- Identity constants belong in `src/lib/server/owner.ts`.
- New permissions belong in `src/lib/permissions.ts`, and the table in section 6 of this document is updated in the same change.
- A new SQL file is the next number in `migrations/`. Do not edit a migration that has already been applied.
