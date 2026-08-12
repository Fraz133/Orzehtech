# Orzeh Technologies Landing Pages

This repository contains the front-end codebase for the Orzeh Technologies landing pages, showcasing specialized services across AI Security & Implementation, Data Engineering & DevSecOps, and ERP + AI Solutions (including Odoo integration).

## Overview

Orzeh Technologies is a technical implementation partner that builds and secures production-ready systems. This application features interactive landing pages designed for growing businesses, technical founders, ML engineers, and operations leaders. It includes a fully automated lead generation system that connects directly to Odoo CRM via serverless functions.

## Technology Stack

- **Framework**: React 19
- **Build Tool**: Vite 8
- **Styling**: Tailwind CSS 4 and Vanilla CSS custom design system
- **Routing**: Client-side hash routing
- **Backend / API**: Netlify Serverless Functions (Node.js)
- **CRM Integration**: Odoo JSON-RPC API
- **Key Libraries**:
  - react-icons for modern interface iconography
  - swiper for touch-responsive interactive carousels
  - simple-icons for brand identity vectors
  - @hcaptcha/react-hcaptcha for spam protection

## Directory Structure

The project is organized to maintain clear separation of concerns:

```text
├── netlify/
│   └── functions/           # Serverless backend functions (Odoo CRM integration)
├── public/                  # Static assets served at the root
│   └── images/              # Consolidated image directory (logos, diagrams, photos)
├── scripts/                 # Developer and helper utility scripts
├── src/
│   ├── assets/              # Build-processed icons and core templates
│   ├── components/          # Reusable UI sections and page components
│   ├── App.jsx              # Main entry layout and page switching logic
│   ├── index.css            # Base design system and custom components stylesheet
│   └── main.jsx             # React DOM initialization
├── index.html               # Application HTML entry point
├── vite.config.js           # Vite configuration
└── package.json             # Node dependencies and scripts
```

## CRM Integration (Odoo)

This project features a direct integration with Odoo CRM. When a user submits the "Book Consultation" or "Book Call" forms, a request is sent to the Netlify Serverless Function located at `netlify/functions/submit-form.js`. 

The serverless function securely authenticates with Odoo via JSON-RPC, verifies or creates a "Website" tracking tag, and pushes the form submission directly into the Odoo Pipeline as a new Opportunity.

## Environment Variables

Because this project uses Netlify Functions for secure CRM integration, the following environment variables **must be configured in your Netlify Dashboard** under Site Configuration -> Environment Variables.

Note: These should NOT be placed in the frontend code or committed to version control, as they contain sensitive API keys.

| Variable | Description |
|----------|-------------|
| ODOO_URL | The base URL of your Odoo instance (e.g., https://orzehcrm.odoo.com) |
| ODOO_DB | The database name of your Odoo instance (e.g., orzehcrm) |
| ODOO_USERNAME | The login email address used for Odoo authentication |
| ODOO_API_KEY | The Developer API Key generated from Odoo Account Security preferences |

## Getting Started

### Prerequisites

Ensure Node.js (version 18 or higher) is installed on your local environment.

### Installation

Clone the repository and install the required dependencies:

```bash
npm install
```

### Running Locally

Start the local development server with Hot Module Replacement (HMR):

```bash
npm run dev
```

Open http://localhost:5173 in your browser to view the application.

Note: To test the Odoo form submission locally, you will need to run the Netlify CLI using `npx netlify dev` so the serverless function can execute.

### Building for Production

Compile and optimize the codebase for production deployment:

```bash
npm run build
```

The compiled assets will be written to the `dist/` directory, which can be deployed to static hosting providers. The serverless functions will be automatically detected and deployed by Netlify.

## Static Configuration

Site-level configuration strings are managed in `src/config.js`:

| Key | Value | Description |
|-----|-------|-------------|
| companyName | Orzeh Technologies | Company display name |
| email | hello@orzeh.com | Contact email address |
| phone | +1 (800) 555-0199 | Contact phone number |
| address | Orzeh Technologies Inc. | Company address |
| calendarLink | #book-consultation | Calendar booking URL |

## Guidelines

- **Assets**: Keep all new images, screenshots, logos, and illustration assets within the `public/images/` directory.
- **Components**: Component styles that are specific to a single component should reside either in `src/index.css` or next to their respective JSX file.
