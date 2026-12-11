# Apple Store Online

## Mission
Create implementation-ready, token-driven UI guidance for Apple Store Online that is optimized for consistency, accessibility, and fast delivery across e-commerce storefront.

## Brand
- Product/brand: Apple Store Online
- URL: https://www.apple.com/br/store?afid=p240%7Cgo~cmp-21356792355~adg-167133564910~ad-829828143079_kwd-10778630~dev-c~ext-~prd-~mca-~nt-search&cid=aos-br-kwgo-txt-brand-brand-brand-preorderproled-102826-
- Audience: online shoppers and consumers
- Product surface: e-commerce storefront

## Style Foundations
- Visual style: clean, functional, implementation-oriented
- Main font style: `font.family.primary=SF Pro Text`, `font.family.stack=SF Pro Text, SF Pro Icons, Helvetica Neue, Helvetica, Arial, sans-serif`, `font.size.base=17px`, `font.weight.base=400`, `font.lineHeight.base=25px`
- Typography scale: `font.size.xs=0px`, `font.size.sm=12px`, `font.size.md=14px`, `font.size.lg=14.04px`, `font.size.xl=17px`, `font.size.2xl=18px`, `font.size.3xl=19.89px`, `font.size.4xl=24px`
- Color palette: `color.surface.base=#000000`, `color.text.secondary=#1d1d1f`, `color.text.tertiary=#424245`, `color.text.inverse=#810831`, `color.surface.muted=#d2d2d7`, `color.surface.raised=#f5f5f7`
- Spacing scale: `space.1=2px`, `space.2=5.62px`, `space.3=7px`, `space.4=8px`, `space.5=9px`, `space.6=10px`, `space.7=15px`, `space.8=17px`
- Radius/shadow/motion tokens: `radius.xs=36px`, `radius.sm=980px` | `motion.duration.instant=150ms`, `motion.duration.fast=300ms`, `motion.duration.normal=320ms`, `motion.duration.slow=500ms`

## Accessibility
- Target: WCAG 2.2 AA
- Keyboard-first interactions required.
- Focus-visible rules required.
- Contrast constraints required.

## Writing Tone
Concise, confident, implementation-focused.

## Rules: Do
- Use semantic tokens, not raw hex values, in component guidance.
- Every component must define states for default, hover, focus-visible, active, disabled, loading, and error.
- Component behavior should specify responsive and edge-case handling.
- Interactive components must document keyboard, pointer, and touch behavior.
- Accessibility acceptance criteria must be testable in implementation.

## Rules: Don't
- Do not allow low-contrast text or hidden focus indicators.
- Do not introduce one-off spacing or typography exceptions.
- Do not use ambiguous labels or non-descriptive actions.
- Do not ship component guidance without explicit state rules.

## Guideline Authoring Workflow
1. Restate design intent in one sentence.
2. Define foundations and semantic tokens.
3. Define component anatomy, variants, interactions, and state behavior.
4. Add accessibility acceptance criteria with pass/fail checks.
5. Add anti-patterns, migration notes, and edge-case handling.
6. End with a QA checklist.

## Required Output Structure
- Context and goals.
- Design tokens and foundations.
- Component-level rules (anatomy, variants, states, responsive behavior).
- Accessibility requirements and testable acceptance criteria.
- Content and tone standards with examples.
- Anti-patterns and prohibited implementations.
- QA checklist.

## Component Rule Expectations
- Include keyboard, pointer, and touch behavior.
- Include spacing and typography token requirements.
- Include long-content, overflow, and empty-state handling.
- Include known page component density: cards (521), links (295), buttons (74), lists (66), navigation (5), inputs (2).


## Quality Gates
- Every non-negotiable rule must use "must".
- Every recommendation should use "should".
- Every accessibility rule must be testable in implementation.
- Teams should prefer system consistency over local visual exceptions.
