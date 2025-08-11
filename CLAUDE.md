# CLAUDE.md

## 항상 한국어로 초보와 대화한다는 것을 기억하고, 쉬운 비유와 함께 답변하세요.

## 🚨🚨🚨 CRITICAL RULES - ABSOLUTELY NEVER VIOLATE 🚨🚨🚨

### ❌❌❌ FORBIDDEN: Background Server Execution ❌❌❌
```
NEVER EVER use run_in_background: true for servers
NEVER run npm run dev with background option
NEVER start dev server in background
This is a HARD RULE - NO EXCEPTIONS
```

**CORRECT approach:**
- Always use `run_in_background: false` 
- Or suggest user to run in their own terminal: "별도 터미널에서 `npm run dev`를 실행해주세요"

### 개발 서버 실행 규칙
- **절대 백그라운드로 개발 서버를 실행하지 마세요**
- 사용자가 명시적으로 요청한 경우에만 서버를 실행합니다
- 서버 실행 시 항상 포그라운드에서 실행합니다 (run_in_background: false)
- 사용자가 별도 터미널에서 서버를 관리하도록 안내합니다

## 🚀 Essential Commands

### Development
```bash
# Start development server (WSL2 optimized)
./dev.sh

# Or manually with hot reload optimization
export WATCHPACK_POLLING=true
export CHOKIDAR_USEPOLLING=true
npm run dev

# Build for production
npm run build

# Run production server
npm run start

# Lint code
npm run lint
```

### Testing
```bash
# Run Playwright tests
npx playwright test

# Run specific test
npx playwright test tests/printing-bug.spec.ts

# Open Playwright UI
npx playwright test --ui
```

## 🏗️ High-Level Architecture

### Project Overview
**Eyebottle** is an AI-powered ophthalmology practice automation platform that helps Korean eye clinics reduce repetitive tasks by 3x. Built with Next.js 15 App Router, it provides medical-grade tools with Korean language support throughout.

### Core Technology Stack
- **Frontend**: Next.js 15.3.3 (App Router) + React 19 + TypeScript 5
- **Styling**: Tailwind CSS 4 + Shadcn/ui + Glassmorphism design
- **Authentication**: Clerk (Production with Google OAuth) ✅
- **Database**: Supabase (PostgreSQL with Third Party Auth)
- **State Management**: LocalStorage (migrating to Supabase)
- **Email**: Resend API
- **Data Visualization**: Recharts
- **PDF Generation**: React PDF Renderer
- **Deployment**: Vercel (eyebottle.kr)
- **Development Environment**: WSL2 Ubuntu 24.04.2 LTS + Node.js v22.17.0

### Key Architectural Patterns

#### 1. **Feature-Based Module Structure**
```
src/app/
├── myocare/          # Complete myopia care system
├── exam-results/     # Examination result management
├── api/send-email/   # Email API endpoint
└── (shared pages)    # Landing, about, etc.
```

#### 2. **Medical Data Flow**
1. **Input Layer**: Forms with Korean labels and medical validation
2. **Processing Layer**: Type-safe calculations in `lib/calculations.ts`
3. **Storage Layer**: LocalStorage with TypeScript wrappers in `lib/storage.ts`
4. **Presentation Layer**: Real-time preview with print optimization

#### 3. **Component Architecture**
- **UI Components**: Shadcn/ui base components in `components/ui/`
- **Feature Components**: Domain-specific in `components/[feature]/`
- **Common Components**: Shared utilities in `components/common/`

### Critical Medical Calculations
Located in `lib/calculations.ts`:
- **Spherical Equivalent (SE)**: `sphere + (cylinder / 2)`
- **Risk Level Assessment**: Based on SE ≤ -6.0D or AL ≥ 26.0mm
- **Progression Rate**: Annual change in SE/AL with threshold alerts

### Data Validation Ranges
From `constants/index.ts`:
```typescript
MYOCARE_LIMITS = {
  sphere: { min: -25, max: 25 },
  cylinder: { min: -10, max: 0 },
  axis: { min: 0, max: 180 },
  axialLength: { min: 20, max: 35 }
}
```

## ⚠️ Critical Constraints

### Package Management
- **MUST use npm** - Never use pnpm (causes Next.js SWC/Turbopack crashes)
- **Install packages one by one** - Avoid bulk installations
- **Test after each package** - Run `npm run dev` to verify

### Development Rules
1. **Korean UI Required** - All user-facing text must be in Korean
2. **Medical Accuracy** - Validate all medical calculations and ranges
3. **Accessibility** - WCAG 2.1 AA compliance required
4. **No Arbitrary Tailwind** - Use only default scale values
5. **Print Optimization** - A4 format with proper Korean fonts
6. **WSL2 Environment** - Project runs in WSL2 at ~/projects/eyebottle

### Security Considerations
- Never log patient data in errors
- Sanitize all medical inputs
- Use environment variables for API keys
- Implement rate limiting on API endpoints

## 🔄 Development Workflow

### WSL2 Development Setup
1. **Project Location**: `~/projects/eyebottle`
2. **Node Version**: v22.17.0 (managed by nvm)
3. **Hot Reload**: Requires WATCHPACK_POLLING environment variables
4. **VS Code**: Use Remote-WSL extension for best experience

### Three-Phase Process (MANDATORY)
1. **Phase 1: Codebase Analysis**
   - Search for related files and patterns
   - Identify conventions and styles
   - Review medical validation logic

2. **Phase 2: Implementation Planning**
   - Create detailed task breakdown
   - Define acceptance criteria
   - Include medical accuracy checks

3. **Phase 3: Implementation**
   - Follow identified conventions
   - Validate against acceptance criteria
   - Test Korean language support

### Medical Feature Development
When implementing medical features:
1. Review Korean medical terminology in types
2. Implement proper validation ranges
3. Add auto-fill based on risk levels
4. Test print layout with A4 format
5. Verify calculations with test cases

## 📋 Common Tasks

### Adding New Examination Type
1. Create types in `types/[exam-name].ts`
2. Add validation in `lib/validation/[exam-name].ts`
3. Create form component with Korean labels
4. Implement preview with print styles
5. Add to exam-results page router

### Debugging Print Issues
1. Check `@media print` styles in `globals.css`
2. Verify A4 page sizing: `@page { size: A4; margin: 15mm; }`
3. Test with Chrome/Edge print preview
4. Ensure Korean fonts: `font-family: 'Malgun Gothic', sans-serif`

### Email Integration
1. Set `RESEND_API_KEY` in `.env.local`
2. Use dynamic import for Resend: `const { Resend } = await import('resend')`
3. Implement rate limiting
4. Test with Korean content encoding

## 🏥 Medical Domain Context

### Examination Types
1. **당뇨망막병증 (Diabetic Retinopathy)**: 5-stage classification
2. **고혈압망막병증 (Hypertensive Retinopathy)**: 4-stage grading
3. **근시진행 (Myopia Progression)**: SE and AL tracking
4. **눈종합검진 (Comprehensive Exam)**: Multi-factor assessment

### Risk Level Colors
- **정상 (Normal)**: Green indicators
- **경미한 (Mild)**: Yellow warnings
- **중등도 (Moderate)**: Amber alerts
- **심각한 (Severe)**: Red critical

### Korean Medical Terms
Key terms are defined throughout the codebase with English abbreviations:
- 안축장 (Axial Length) - AL
- 구면대응치 (Spherical Equivalent) - SE
- 안압 (Intraocular Pressure) - IOP
- 시력 (Visual Acuity) - VA

## 🚨 Troubleshooting

### Common Issues
1. **Module not found errors**: Run `npm ci` to clean install
2. **Korean text encoding**: Ensure UTF-8 file encoding
3. **Print layout breaks**: Check print-specific CSS classes
4. **LocalStorage quota**: Implement cleanup for old data
5. **Email not sending**: Verify Resend API key and domain
6. **Hot reload not working**: Check WATCHPACK_POLLING env vars

### Emergency Rollback
```bash
git checkout .
git clean -fd
npm ci
./dev.sh
```

### WSL2 Specific Issues
1. **Line ending problems**: Use .gitattributes for normalization
2. **File permissions**: May need to chmod +x for scripts
3. **Path issues**: Always use Unix-style paths in WSL2

## 🎨 UI/UX Guidelines

### Unified Header System
The application uses a unified header system for consistency across all pages. Key principles:

1. **Always use StickyAppHeader**
   ```tsx
   import { StickyAppHeader } from '@/components/common/app-header';
   ```

2. **Header Props**
   - `pageTitle`: Current page name
   - `showDemoVideo`: Show demo video button
   - `demoVideoUrl`: YouTube URL for demo
   - `customNavigation`: Page-specific navigation (tabs, menus)
   - `showHomeText`: Show "아이보틀" text on home page

3. **Navigation Patterns**
   - **Tab Navigation**: For multi-section pages (MyoCare, Exam Results)
   - **Menu Navigation**: For landing page sections
   - **No Navigation**: For simple information pages

4. **Implementation Examples**
   - MyoCare: `/src/app/myocare/layout.tsx`
   - Exam Results: `/src/app/exam-results/page.tsx`
   - Landing: `/src/app/page.tsx`

5. **Design Consistency**
   - Background: `bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40`
   - Container: `container mx-auto px-6 lg:px-8 py-8`
   - Active tab: `bg-blue-600 text-white shadow-md`
   - Logo: Always `rounded-xl` (no beta badge)

For detailed guidelines, see:
- `/docs/components/header-design-principles.md`
- `/docs/components/header-implementation-checklist.md`

Remember: This is a medical application. Prioritize accuracy, safety, and Korean language support in every decision.

<rules>
The following rules should be considered foundational. Make sure you're familiar with them before working on this project:
@.cursor/rules/common/cursor-rules.mdc
@.cursor/rules/common/self-improve.mdc
@.cursor/rules/common/vibe-coding.mdc

When analyzing large codebases or multiple files that might exceed context limits, use the Gemini CLI with its massive context window. Use `gemini -p` to leverage Google Gemini's large context capacity.:
@.cursor/rules/common/gemini-cli.mdc

Git convention defining branch naming, commit message format, and issue labeling based on GitFlow and Conventional Commits.:
@.cursor/rules/common/git-convention.mdc

Guidelines for writing tests and implementing code following TDD and Tidy First principles.:
@.cursor/rules/common/tdd.mdc

Guidelines for writing Next.js apps with Supabase Auth:
@.cursor/rules/supabase/bootstrap-auth.mdc

Guidelines for writing Supabase database functions:
@.cursor/rules/supabase/create-db-functions.mdc

Guidelines for writing Postgres migrations:
@.cursor/rules/supabase/create-migration.mdc

Guidelines for writing Postgres Row Level Security policies:
@.cursor/rules/supabase/create-rls-policies.mdc

For when modifying the Supabase database schema.:
@.cursor/rules/supabase/declarative-database-schema.mdc

Guidelines for writing Postgres SQL:
@.cursor/rules/supabase/postgres-sql-style-guide.mdc

Coding rules for Supabase Edge Functions:
@.cursor/rules/supabase/writing-edge-functions.mdc

Playwright 테스트 작성 가이드:
@.cursor/rules/web/playwright-test-guide.mdc

When working with files that match the following extensions (.js, .jsx, .ts, .tsx), review and apply the relevant rules:
@.cursor/rules/web/nextjs-convention.mdc
@.cursor/rules/web/toss-frontend.mdc
</rules>

## 📅 Date and Time Recording

**중요**: 문서에 날짜를 기록할 때는 반드시 한국/서울 시간대(KST, UTC+9)를 기준으로 현재 시각을 파악하고 진행하세요. 시스템이 UTC나 다른 시간대를 표시하더라도 한국 시간으로 변환하여 기록해야 합니다.

## 🏥 Hospital Settings & Print Management (2025-08-11)

### Hospital Information Settings
The `/settings/hospital` page manages hospital information for all printed documents:

#### Core Features:
1. **Hospital Profile Management**
   - Doctor name and license number
   - Hospital name, address, phone
   - Logo upload with real-time preview

2. **Print Options Control**
   - Checkbox-based selection for printable elements
   - Persistent settings via localStorage
   - Real-time preview updates with print options

3. **Data Architecture**
   - Supabase `user_profiles` table
   - User-specific settings isolation
   - Print options stored in localStorage with fallback

#### Technical Implementation:
- **Print Options API**: `getPrintOptions()` from `@/app/settings/hospital/components/print-options`
- **Print Components**: `PrintFooter` (3-column layout), `PrintLayout` (exam results)
- **Preview System**: Real-time update via custom events (`printOptionsChanged`)

### Header System Unification
All pages now use `StickyAppHeader` component for consistency:
- Hospital Settings page aligned with app-wide header system
- Proper spacing with sticky elements (top-20 for buttons, top-36 for cards)