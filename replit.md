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
- **Supabase**: Used for backend services, including PostgreSQL database and authentication.
- **Twilio**: Integrated for SMS/OTP functionality for client verification.
- **Nodemailer**: Utilized for sending emails within the application.
- **KVK API**: (Dutch Chamber of Commerce) Integrated for looking up and auto-filling company details based on KVK numbers.