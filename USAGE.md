# Usage Examples

This document provides detailed examples of how to use the Logician Design System in your projects.

## Installation & Setup

### NPM Package Installation

```bash
# Install the package
yarn add logician-ui
# or
npm install logician-ui

# Install required peer dependencies
yarn add react react-dom @chakra-ui/react @emotion/react @emotion/styled framer-motion
```

### Basic Setup

```tsx
import { ChakraProvider } from "@chakra-ui/react";
import { Button, Input, Card } from "logician-ui";

function App() {
  return <ChakraProvider>{/* Your app content */}</ChakraProvider>;
}
```

## Example Implementations

### Basic Form

```tsx
import React from "react";
import { ChakraProvider } from "@chakra-ui/react";
import { Button, Input, FormLabel, Card } from "logician-ui";

function LoginForm() {
  return (
    <ChakraProvider>
      <Card maxWidth="400px" margin="auto" padding={6}>
        <FormLabel>Email</FormLabel>
        <Input type="email" placeholder="Enter your email" marginBottom={4} />

        <FormLabel>Password</FormLabel>
        <Input
          type="password"
          placeholder="Enter your password"
          marginBottom={6}
        />

        <Button variant="primary" width="100%">
          Sign In
        </Button>
      </Card>
    </ChakraProvider>
  );
}
```

### Dashboard Layout

```tsx
import React from "react";
import { ChakraProvider, Box, Grid, GridItem } from "@chakra-ui/react";
import { Button, Card, Badge, Table, Avatar, Typography } from "logician-ui";

function Dashboard() {
  return (
    <ChakraProvider>
      <Box padding={6}>
        <Typography variant="h1" marginBottom={6}>
          Dashboard
        </Typography>

        <Grid templateColumns="repeat(3, 1fr)" gap={6} marginBottom={8}>
          <GridItem>
            <Card>
              <Typography variant="h3">Total Users</Typography>
              <Typography variant="h1" color="fg.link">
                1,234
              </Typography>
              <Badge variant="success">+12%</Badge>
            </Card>
          </GridItem>

          <GridItem>
            <Card>
              <Typography variant="h3">Revenue</Typography>
              <Typography variant="h1" color="green.500">
                $45,678
              </Typography>
              <Badge variant="success">+8%</Badge>
            </Card>
          </GridItem>

          <GridItem>
            <Card>
              <Typography variant="h3">Orders</Typography>
              <Typography variant="h1" color="purple.500">
                892
              </Typography>
              <Badge variant="warning">-3%</Badge>
            </Card>
          </GridItem>
        </Grid>

        <Card>
          <Typography variant="h2" marginBottom={4}>
            Recent Users
          </Typography>
          <Table>{/* Table content */}</Table>
        </Card>
      </Box>
    </ChakraProvider>
  );
}
```

### Modal Example

```tsx
import React, { useState } from "react";
import { Button, Modal, Input, FormLabel } from "logician-ui";

function UserSettingsModal() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Open Settings</Button>

      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="User Settings"
      >
        <FormLabel>Display Name</FormLabel>
        <Input placeholder="Enter display name" marginBottom={4} />

        <FormLabel>Email Notifications</FormLabel>
        <Switch defaultChecked marginBottom={6} />

        <Button variant="primary" marginRight={3}>
          Save Changes
        </Button>
        <Button variant="secondary" onClick={() => setIsOpen(false)}>
          Cancel
        </Button>
      </Modal>
    </>
  );
}
```

## TypeScript Configuration

### Path Aliases (Optional)

If you want to use shorter import paths, you can set up TypeScript path aliases in your `tsconfig.json`:

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/ui/*": ["node_modules/logician-ui/src/*"]
    }
  }
}
```

Then import like this:

```tsx
import { Button, Input } from "@/ui/components";
```

## Legacy: Git Submodule Usage

> **⚠️ Deprecated**: The following instructions are for legacy submodule usage. We recommend using the NPM package instead.

### Adding the Submodule

```bash
# Add as a submodule in your project
git submodule add https://github.com/yourusername/logician-ui.git src/design-system

# Initialize the submodule
git submodule update --init --recursive
```

### Importing Components (Submodule)

```tsx
// Import specific components (submodule)
import { Button, Input, Card } from "../design-system";

// Or import from specific component directories (submodule)
import { Button } from "../design-system/src/components/Button";
```

### Updating the Submodule

```bash
# Update to latest version
git submodule update --remote

# Commit the submodule update
git add .
git commit -m "Update design system to latest version"
```

### Path Aliases for Submodules

If using submodules, update your `tsconfig.json`:

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/design-system/*": ["src/design-system/*"],
      "@/components/*": ["src/design-system/src/components/*"]
    }
  }
}
```

Then import like this:

```tsx
import { Button, Input } from "@/design-system";
import { Card } from "@/components/Card";
```

## Theme Customization

You can extend the Chakra UI theme to customize the design system:

```tsx
import { ChakraProvider, extendTheme } from "@chakra-ui/react";

const customTheme = extendTheme({
  colors: {
    brand: {
      50: "#E6FFFA",
      500: "#38B2AC",
      900: "#234E52",
    },
  },
  fonts: {
    heading: `'Open Sans', sans-serif`,
    body: `'Raleway', sans-serif`,
  },
});

function App() {
  return <ChakraProvider theme={customTheme}>{/* Your app */}</ChakraProvider>;
}
```

## Best Practices

### 1. Component Organization

- Group related components together
- Use consistent naming conventions
- Create wrapper components for complex patterns

### 2. Performance

- Import only the components you need
- Use React.lazy() for code splitting when needed
- Leverage Chakra UI's built-in optimization

### 3. Accessibility

- Always use semantic HTML elements
- Provide proper ARIA labels
- Test with screen readers
- Ensure proper color contrast

### 4. Responsive Design

- Use Chakra UI's responsive props
- Test on multiple device sizes
- Consider mobile-first approach

```tsx
// Responsive example
<Button
  size={{ base: "sm", md: "md", lg: "lg" }}
  width={{ base: "100%", md: "auto" }}
>
  Responsive Button
</Button>
```

### Rows of controls (filter bars, toolbars, inline forms)

Give every control in the row the same `size` and nothing else — no `h=` /
`height` overrides. `Button`, `IconButton`, `Input`, `Select`, `Combobox`,
`SegmentedControl`, interactive `Tag`, the date-picker triggers and `Tabs` all
resolve `size` through the shared `controlSizes` scale, so they share height,
type, padding and corner per size (also inside `ScaledContext`). See the
Storybook page **Foundations / Control sizes**.

```tsx
<HStack gap="2">
  <SegmentedControl size="sm" options={views} />
  <Tag as="button" size="sm" selected>전체 22</Tag>
  <Input size="sm" leftIcon={<SearchIcon boxSize={controlSizes.sm.iconBoxSize} />} />
  <SelectField size="sm" options={sortOptions} ariaLabel="정렬" />
  <RangeDatePicker size="sm" selectedDates={dates} onDateChange={setDates} />
  <IconButton size="sm" aria-label="필터"><FilterIcon boxSize={controlSizes.sm.iconBoxSize} /></IconButton>
</HStack>
```

### 5. Forms

- Two to seven options are shown, not put in a dropdown; several answers are chips
- A label is a noun for a fact and a short question for a choice
- A placeholder is an example, never the label

Which control, how to word it, and a checklist: Storybook → **Guidelines / Forms** (`src/guidelines/Forms.mdx`).

### 6. Actions in Feedback Surfaces

- A toast takes at most one action, through the `action` prop; dismiss is the ×
- Never put a `<Button>` inside a toast's `description`
- Inside a tinted toast or banner, the action uses the status color
- Panes and dialogs carry buttons: ink solid primary + outline neutral

Full rules and the surface matrix: Storybook → **Guidelines / Actions in feedback surfaces** (`src/guidelines/FeedbackActions.mdx`).

```tsx
showToast({
  status: 'error',
  description: '크레딧이 부족합니다.',
  action: { label: '크레딧 구매', onClick: openCreditPurchaseModal },
});
```
