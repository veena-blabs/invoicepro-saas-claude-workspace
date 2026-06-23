# UI Conventions

## Component structure
- All components live under `src/ui/components/`
- One component per file, named `PascalCase.tsx`
- Co-locate styles, tests, and stories: `InvoiceCard/InvoiceCard.tsx`, `InvoiceCard.test.tsx`
- Page-level components go in `src/ui/pages/`

## React patterns
- Functional components only — no class components
- Custom hooks in `src/ui/hooks/`, prefixed `use`: `useInvoice.ts`, `useSubscription.ts`
- State management: Zustand stores in `src/ui/store/`
- Server state: TanStack Query (`useQuery`, `useMutation`) — never `useEffect` for fetching

## Props
- Always define a `Props` type at the top of the file (not inline)
- Required props first, optional props last with defaults
- Use `children: React.ReactNode` (not `JSX.Element`) when accepting children

## Styling
- Tailwind utility classes only — no inline styles, no CSS modules
- Use the design token aliases in `tailwind.config.ts`: `text-brand`, `bg-surface`, etc.
- Dark mode via `dark:` prefix — always add dark variant for bg/text classes

## Forms
- Use React Hook Form with Zod resolvers — never controlled inputs for complex forms
- Form field wrapper component: `<FormField label="..." error="...">` from `@ui/components/ui`
- Disable submit button while mutation is pending

## Data fetching conventions
```typescript
// ✅ Correct
const { data: invoices, isLoading } = useQuery({
  queryKey: ['invoices', orgId],
  queryFn: () => api.invoices.list(orgId),
});

// ❌ Wrong — never do this
useEffect(() => {
  fetch('/api/v1/invoices').then(r => r.json()).then(setInvoices);
}, []);
```

## Accessibility
- Every interactive element needs a label or `aria-label`
- Use semantic HTML: `<button>` not `<div onClick>`
- Color alone must never be the only indicator of state
