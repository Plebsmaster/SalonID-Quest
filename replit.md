# SalonID Design - Multi-Step Form Application

## Overview
The SalonID Design application is a Next.js 14 multi-step form for creating custom salon product designs. It aims to streamline the customization process for clients by offering a guided questionnaire for style, color, and product selection. The platform integrates client detail collection with OTP verification and provides an admin dashboard for submission management. The project's ambition is to offer a seamless and intuitive design experience, enhancing client engagement and operational efficiency for SalonID Design.

## User Preferences
- Full TypeScript type checking enabled for production-quality code
- Images are unoptimized for development speed
- ESLint checking enabled for code quality

## System Architecture
The application is built on Next.js 14 with TypeScript and React 18 for the frontend. Tailwind CSS is used for styling, complemented by Radix UI components for a modern and accessible user interface. The UI/UX prioritizes a multi-step questionnaire flow, incorporating style and color palette selection, and client detail collection.

Key technical implementations and design choices include:
- A centralized image preload system for instant slide transitions, managing assets through `lib/form/image-registry.ts` and parallel preloading of components and images.
- Dynamic image selection for color-choice slides based on style selection: Template 3 styles show E3 variants, Modern 3.1 shows M3.1 variants, Modern 3.2 shows M3.2 variants, elegant styles show E4 variants, and other modern styles show M4 variants.
- Dynamic image selection for icon-choice slides based on style selection: Elegant styles show E4 variants, modern styles show M4 variants for both "Met icoon" and "Zonder icoon" options.
- A robust, XState v5 state machine for managing the wizard's flow, ensuring type-safe step registry and handling complex navigation.
- A centralized database configuration system (`lib/database/field-mappings.ts`) for type-safe data transformations and schema alignment.
- A design philosophy focused on consolidating duplicate form slides into reusable components, driven by a configuration-driven architecture (`lib/form/step-config.ts`).
- Responsive design principles are applied, including mobile-specific navigation scroll behaviors (fade-out/fade-in headers/footers) and global mobile side-scrolling for carousels.
- Enhanced registration flow with country-conditional validation using Zod and integration of external APIs (e.g., KVK API for Dutch businesses) for auto-filling company information.
- A simplified data architecture using `design_responses` as the single source of truth for form submissions, eliminating data redundancy.

## External Dependencies
- **Supabase**: Used for backend services, including PostgreSQL database, authentication, and vector search (pgvector) for AI chat.
- **Twilio**: Integrated for SMS/OTP functionality for client verification.
- **Nodemailer**: Utilized for sending emails within the application.
- **KVK API**: (Dutch Chamber of Commerce) Integrated for looking up and auto-filling company details based on KVK numbers.
- **OpenAI**: Powers the AI customer support chat widget with text-embedding-3-small for embeddings and GPT-4o for responses.

## AI Chat Widget (RAG Architecture)
The application includes an AI-powered customer support chat widget located in `/chat-widget/`:

**Architecture:**
- RAG (Retrieval-Augmented Generation) pattern using Supabase pgvector for semantic search
- OpenAI text-embedding-3-small (1536 dimensions) for document embeddings
- GPT-4o for generating contextual responses
- Server-side only processing with `server-only` imports for security

**Key Files:**
- `chat-widget/lib/embeddings.ts`: OpenAI embedding generation
- `chat-widget/lib/vector-search.ts`: Supabase vector similarity search
- `chat-widget/lib/chat-service.ts`: RAG pipeline and response generation
- `chat-widget/components/ChatWidget.tsx`: Main widget component
- `chat-widget/scripts/supabase-setup.sql`: Database setup script (run in Supabase dashboard)
- `app/api/chat/route.ts`: Chat API endpoint

**Setup Required:**
Run the SQL script in `chat-widget/scripts/supabase-setup.sql` in your Supabase SQL editor to enable pgvector and create the knowledge base table.

## Shopify Integration
Webhook endpoint at `/api/webhooks/shopify/orders` receives `orders/paid` events for order tracking.

## Tailwind v4 / Build Configuration

**Problem solved**: Tailwind CSS v4.1.13 generates `mask-image: url(...)` as a placeholder in its CSS output. Next.js's css-loader attempts to resolve the literal `...` string as a webpack module (`./...`), causing a build failure.

**Solution**: A custom PostCSS plugin (`postcss-remove-mask-placeholder.cjs`) runs after `@tailwindcss/postcss` and removes any CSS declarations containing `url(...)` (the three-dot placeholder). Configured in `postcss.config.mjs` using object syntax with the local path `'./postcss-remove-mask-placeholder.cjs'`.

**Font loading**: Playfair Display is loaded via `@font-face` declarations in `globals.css` using relative paths (`../public/fonts/playfair-*.woff2`) so webpack can resolve and bundle the font files as assets from `public/fonts/`.

**Dark mode**: Tailwind v4 class-based dark mode is enabled via `@custom-variant dark (&:is(.dark, .dark *))` in `globals.css`.

## Cookie Domain Configuration
For subdomain deployments (e.g., design.salonid.com), the application uses a centralized cookie domain helper (`lib/cookies.ts`) that:
- In production: Uses `COOKIE_DOMAIN` env var if set, otherwise derives root domain (e.g., `.salonid.com`) from host
- In development: Uses exact host or undefined for localhost
- All API routes (submit-form, otp/verify, logout, design-response/delete) use this helper for consistent cookie handling