# EventVerse

> AI-powered event management and approval platform for higher education institutions.

EventVerse is a role-based college event management system built with React, Firebase, and Google Gemini. It combines event discovery, event creation, approval workflows, schedule and venue collision checks, coordinator management, and an event-specific AI assistant in one platform.

## Problem

College events are often managed through separate forms, messages, spreadsheets, and communication channels. EventVerse provides a centralized workflow for students, faculty coordinators, and administrators while reducing scheduling conflicts and repeated event-related questions.

## Features

### Role-Based Access

- **Student:** view approved events relevant to their year/branch/section, create event proposals, and ask event questions.
- **Faculty:** coordinate events and answer questions forwarded by students.
- **Admin / HOD:** review event proposals and approve or reject them.

Student profiles can include roll number, year, branch, and section.

### Event Discovery

Students can browse approved events and filter them by All, Mandatory, Academic, and Extra-curricular categories. Event visibility can be targeted using year, branch, and section.

### Event Creation & Approval

Events can contain a title, description, venue, start/end time, event type, target audience, payment link, external link, and student/faculty coordinators. Non-admin event submissions go through an approval workflow.

### Collision Detection

Before approval, EventVerse checks event data for potential conflicts using:

- overlapping time ranges
- overlapping target audiences
- venue conflicts
- mandatory-event conflicts.

### Event-Specific Gemini Assistant

Each event can provide an AI assistant powered by **Google Gemini (`gemini-2.5-flash`)**. The assistant is constrained to event details and the event knowledge base instead of acting as an unrestricted chatbot.

When the assistant cannot answer a question, it uses the `NEEDS_COORDINATOR` handoff state so the student can forward the question to a coordinator. Coordinator answers can then become part of the event knowledge base.

### Event Details & Communication

Event detail pages centralize event information, announcements, coordinator details, useful links, AI questions, and coordinator answers.

## Application Flow

Student / Faculty / Admin Login

→ role-aware dashboard

→ browse existing events or create an event proposal

→ collision checks

→ admin approval/rejection

→ approved event becomes available to its target audience

→ student asks the event AI

→ known question: AI answers

→ unknown question: coordinator answers

## Architecture

**React Frontend**
→ AuthContext + EventContext
→ role-based pages and event UI
→ Firestore realtime event data
→ Gemini-powered event assistant

**Firebase**
→ Authentication
→ Cloud Firestore

**AI**
→ Google Gemini
→ event-context prompt
→ coordinator fallback / knowledge base

## Tech Stack

| Area | Technology |
|---|---|
| Frontend | React 19, Vite, JavaScript / JSX |
| Routing | React Router |
| UI | Lucide React |
| Date handling | date-fns |
| Authentication | Firebase Authentication |
| Database | Cloud Firestore |
| AI | Google Gemini, gemini-2.5-flash |

## Project Structure

Key application areas include:

- `src/components/AIChatbot.jsx` — event AI assistant and coordinator handoff
- `src/context/AuthContext.jsx` — authentication and user profile state
- `src/context/EventContext.jsx` — Firestore event state, CRUD operations, approval state, and collision checks
- `src/pages/Login.jsx` — role-aware authentication UI
- `src/pages/Dashboard.jsx` — event discovery and filtering
- `src/pages/CreateEvent.jsx` — event proposal form and conflict warnings
- `src/pages/EventDetails.jsx` — event information, announcements, coordinators, and AI assistant

## Getting Started

### Prerequisites

- Node.js
- npm
- Firebase project with Authentication and Firestore configured
- Google Gemini API access

### Installation

Clone the repository:

git clone https://github.com/bhuvncodes/eventverse.git
cd eventverse

Install dependencies:

npm install

Configure the Firebase credentials and Gemini API configuration used by the project, then start the development server:

npm run dev

Open the local URL provided by Vite.

## Implementation Highlights

### Realtime Firestore Updates

EventVerse subscribes to Firestore event data so event changes such as approvals and updates can be reflected in the application without requiring a manual page refresh.

### Targeted Event Visibility

The dashboard uses the student's profile information to determine which approved events are relevant to them.

### Collision Detection

The event context compares scheduling, audience, and venue information when evaluating event conflicts. This is intended to catch practical college-event clashes before an administrator accepts the event.

### Human-in-the-Loop AI

The AI assistant is intentionally paired with a coordinator fallback:

Event details / knowledge base
→ Gemini answer
→ if unknown: NEEDS_COORDINATOR
→ coordinator answer
→ updated event knowledge

## Security Notes

Firebase provides authentication and database access control. For production deployment, the project should additionally be hardened with strict server-side authorization, least-privilege Firestore rules, secure handling of AI credentials, abuse/rate limiting, and stronger validation of administrative operations.

Client-side role checks should not be treated as the only authorization boundary.

## Current Limitations

- Production-grade backend authorization can be strengthened.
- AI credential handling should be hardened for public production deployment.
- Automated tests, audit logs, and notification infrastructure can be expanded.
- Large-scale campus analytics and registration workflows are not yet the main focus.

## Future Improvements

- Push and email notifications
- Calendar integration
- QR-based attendance
- Event registration and participant management
- Admin analytics and audit trails
- Stronger backend authorization
- CI/CD and automated testing
- AI evaluation, monitoring, and moderation

## Why EventVerse?

EventVerse is more than a basic event CRUD application. Its core workflow connects:

**Event Discovery + Approval Workflow + Collision Detection + Role-Based Access + Event-Specific AI + Human Coordinator Fallback**

This makes the project a practical example of combining full-stack application development, cloud services, workflow management, and contextual AI for a college environment.

## Author

**Bhuvan M**

GitHub: https://github.com/bhuvncodes

---

Built as a college full-stack project for improving event management and communication within higher education institutions.