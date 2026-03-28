# Testing Philosophy: Test the Contract, Not the Implementation

**Last Updated**: 2025-11-25

## The Core Problem

The central tension in testing:

- **Catching bugs** (need comprehensive tests)
- **Enabling refactoring** (tests shouldn't break when you change internals)

**Bad tests** are brittle: they break when you refactor, even if behavior is unchanged.
**Good tests** are robust: they survive refactoring as long as behavior stays the same.

---

## The Solution: Test the Contract

**Contract** = The public API and expected behavior
**Implementation** = How it works internally

### The Rule

> Test what the module **does**, not how it **does it**.

---

## Bad Test vs Good Test

### ❌ Bad Test (Brittle, Blocks Refactoring)

```typescript
// web/app/components/ui/__tests__/NavItem.test.tsx - WRONG APPROACH
import { NavItem } from '../NavItem';
import * as styles from '../NavItem.styles';

test('calls navItemVariants with correct params', () => {
  const spy = vi.spyOn(styles, 'navItemVariants');
  render(<NavItem to="/orders">Orders</NavItem>);
  expect(spy).toHaveBeenCalledWith({ active: false, variant: undefined }); // ❌ COUPLED TO IMPLEMENTATION
});

test('renders NavLink before span', () => {
  const { container } = render(<NavItem to="/orders">Orders</NavItem>);
  const navLink = container.querySelector('a');
  expect(navLink?.firstChild?.nodeName).toBe('SPAN'); // ❌ BRITTLE - DOM structure
});
```

**Problems:**

- Breaks when you rename style functions
- Breaks when you change internal DOM structure
- Doesn't actually prove the behavior works
- Makes refactoring painful

---

### ✅ Good Test (Robust, Enables Refactoring)

```typescript
// web/app/components/ui/__tests__/NavItem.test.tsx - RIGHT APPROACH
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { NavItem } from '../NavItem';

describe('NavItem', () => {
  const renderNavItem = (props = {}) => {
    return render(
      <MemoryRouter initialEntries={['/']}>
        <NavItem to="/orders" {...props}>
          Orders
        </NavItem>
      </MemoryRouter>
    );
  };

  // Test the CONTRACT: "Given this input, I expect this output"
  test('renders as a link to the specified route', () => {
    renderNavItem();
    const link = screen.getByRole('link', { name: /orders/i });
    expect(link).toHaveAttribute('href', '/orders');
  });

  test('renders children as link text', () => {
    renderNavItem();
    expect(screen.getByText('Orders')).toBeInTheDocument();
  });

  test('renders icon when provided', () => {
    renderNavItem({ icon: <span data-testid="icon">🛒</span> });
    expect(screen.getByTestId('icon')).toBeInTheDocument();
  });

  test('renders end adornment when provided', () => {
    renderNavItem({ endAdornment: <span data-testid="arrow">→</span> });
    expect(screen.getByTestId('arrow')).toBeInTheDocument();
  });
});
```

**Why this works:**

- ✅ Tests **behavior** (renders link, shows text), not implementation
- ✅ Survives refactoring (can change internals freely)
- ✅ Proves actual correctness
- ✅ No spying on internal functions

---

## Five Principles for Refactor-Friendly Tests

### 1. Test Public API Only

```typescript
// ❌ Bad: Testing internal helper
import { navItemVariants } from '../NavItem.styles';
// Had to export this just for tests!

// ✅ Good: Testing public component
import { NavItem } from '../NavItem';
```

**Rule**: If it's not exported for production use, don't test it directly.

---

### 2. Mock External Dependencies, Never Your Code

```typescript
// ❌ Bad: Mocking your own code
vi.mock('~/components/ui/NavItem.styles');
vi.spyOn(myModule, 'internalFunction');

// ✅ Good: Only mock external systems
vi.mock('react-intl', () => ({
  FormattedMessage: ({ id }: { id: string }) => <span>{id}</span>,
}));
```

**What to mock:**

- ✅ External APIs (fetch, loaders)
- ✅ Third-party libraries (react-intl, analytics)
- ✅ Browser APIs (localStorage, navigator)
- ❌ Your own modules
- ❌ Your own functions

---

### 3. Test Properties, Not Examples

```typescript
// ❌ Bad: Testing specific example
test('renders Orders link', () => {
  expect(screen.getByText('Orders')).toBeInTheDocument();
});

// ✅ Good: Testing properties/invariants
test('renders all navigation items from config', () => {
  navigationItems.forEach(({ labelId }) => {
    expect(screen.getByText(labelId)).toBeInTheDocument();
  });
});
```

**Examples of properties:**

- "All navigation items render as links"
- "Active route has distinct styling"
- "Component is accessible (has aria-label)"

---

### 4. Integration-Style Unit Tests

```typescript
// ❌ Bad: Testing each sub-component
test('GreetingSection renders', () => { ... });
test('PromoBannerSection renders', () => { ... });
test('NavigationList renders', () => { ... });

// ✅ Good: Test the whole component
test('AccountNavigation renders complete navigation', () => {
  render(<AccountNavigation />);

  // Test OUTCOMES, not steps
  expect(screen.getByRole('navigation')).toBeInTheDocument();
  expect(screen.getByText(/hello/i)).toBeInTheDocument();
  expect(screen.getByText(/orders/i)).toBeInTheDocument();
  expect(screen.getByText(/sign out/i)).toBeInTheDocument();
});
```

---

### 5. Use Real Data Structures

```typescript
// ❌ Bad: Mocking everything
const mockNavItem = {
  to: vi.fn().mockReturnValue('/orders'),
  labelId: vi.fn().mockReturnValue('myAccount.nav.orders'),
};

// ✅ Good: Use actual data structures
const mockNavItem: NavItemConfig = {
  to: '/orders',
  labelId: 'myAccount.nav.orders',
  icon: <OrdersIcon />,
};
```

---

## The "Black Box" Principle

**Treat your component like a black box:**

```
┌─────────────────────────────┐
│   AccountNavigation         │
│                             │
│   [Implementation details]  │ ← Don't test this
│   [You can change freely]   │
└─────────────────────────────┘
     ↑              ↓
  Props         Rendered  ← Only test this
 (config)        Output
```

---

## Real-World Examples: My Account MFE

### Good Test Targets

1. **Route Configuration** (`web/app/routes.ts`)
   - Tests: Route paths match expected patterns
   - Why: Critical for navigation, easy to break

2. **Navigation Config** (`web/app/components/my-account/navigation.config.tsx`)
   - Tests: All items have valid routes and labels
   - Why: Data-driven, ensures consistency

3. **Loaders** (`web/app/server/loaders/`)
   - Tests: Return expected data shape, handle errors
   - Why: Server-side logic, data integrity

### Poor Test Targets

1. **Style variants** (`NavItem.styles.ts`)
   - Skip: CSS-in-JS utility functions
   - Alternative: Visual regression tests

2. **Icon components** (`icons.tsx`)
   - Skip: Simple SVG wrappers
   - Alternative: Storybook + screenshot tests

3. **Simple wrappers** (`UserGreeting.tsx`)
   - Skip: Just renders props as text
   - Alternative: Integration tests cover this

---

## Test Pyramid for MFEs

### 1. Unit Tests (Vitest) - `web/app/**/*.test.ts`

- **Scope**: Single component or function
- **Speed**: Very fast (<10ms per test)
- **When**: Every commit

```typescript
// web/app/__tests__/routes.test.ts
describe('Routes', () => {
  it('should have valid route', () => {
    const routesPath = Object.entries(scenarios);
    routesPath.forEach(([path, expected]) => {
      expect(findMatchingRoute(path)).toStrictEqual(expected);
    });
  });
});
```

### 2. E2E Tests (Playwright) - `automation/tests/`

#### Smoke Tests (`@smoke`)

- **Scope**: Critical user journeys
- **Speed**: Medium (2-5s per test)
- **When**: Every deployment

```typescript
// automation/tests/smoke/navigation.spec.ts
test('user can navigate to all account sections', async ({ page }) => {
  await page.goto('/');

  for (const route of ['/orders', '/wishlists', '/personal-details']) {
    await page.click(`a[href="${route}"]`);
    await expect(page).toHaveURL(route);
  }
});
```

#### Functional Tests (`@functional`)

- **Scope**: Feature behavior
- **Speed**: Medium-slow (5-15s per test)
- **When**: PR validation

```typescript
// automation/tests/functional/account.spec.ts
test('displays user greeting with name', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText(/hello/i)).toBeVisible();
});
```

#### Accessibility Tests (`@accessibility`)

- **Scope**: WCAG compliance
- **Speed**: Medium (3-10s per test)
- **When**: PR validation (as warnings)

```typescript
// automation/tests/accessibility/index.spec.ts
test('homepage passes accessibility checks', async ({ page }) => {
  await page.goto('/');
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  expect(results.violations).toHaveLength(0);
});
```

#### Screenshot Tests (`@screenshot`)

- **Scope**: Visual regression
- **Speed**: Slow (5-10s per test)
- **When**: PR validation (via Docker)

---

## CI Strategy

**On Pull Requests (fast feedback):**

```yaml
✅ Unit tests (Vitest)
✅ Type checking
✅ Linting
✅ E2E smoke tests
✅ E2E functional tests
⚠️ E2E accessibility tests (allow_failure: true)
✅ Screenshot tests
```

**On Main Branch:**

```yaml
✅ All PR checks
✅ Deploy to review environment
✅ Full automation suite
```

---

## Testing Checklist

Before writing a test, ask:

1. **Is this testing behavior or implementation?**
   - ✅ Behavior: "When I click, the page changes"
   - ❌ Implementation: "onClick calls navigate()"

2. **Would this test survive a rewrite?**
   - ✅ Yes: Tests the contract
   - ❌ No: Tests the implementation

3. **Am I mocking my own code?**
   - ✅ No: Only mocking external dependencies
   - ❌ Yes: Coupled to implementation

4. **Is this complex enough to test?**
   - ✅ Yes: Business logic, state management, async operations
   - ❌ No: Simple props → render, type checks

5. **Would this catch a real bug?**
   - ✅ Yes: Tests edge cases, error states, user flows
   - ❌ No: Tests that component renders without crashing

---

## Running Tests

```bash
# Unit tests (fast, no browser)
yarn test
yarn test:watch
yarn test:coverage

# E2E tests (requires app running)
yarn dev  # In one terminal
yarn automation:debug  # Opens Playwright UI

# Screenshot tests (via Docker for consistency)
yarn automation:screenshots
yarn automation:screenshots:update
```

---

## Summary

**The Golden Rule:**

> Test what the component **does**, not how it **does it**.

**The Refactoring Test:**

> If I rewrote this component, would my tests still pass?

**The Priority:**

> Test complex, bug-prone logic. Skip simple, obvious code.

This gives you **bug detection without refactoring friction**.
