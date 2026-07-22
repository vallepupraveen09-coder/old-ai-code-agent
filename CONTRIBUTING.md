# 🤝 Contributing to AI Code Generator

Thank you for your interest in contributing! This document provides guidelines for contributing to the project.

---

## 📋 Table of Contents

1. [Code of Conduct](#code-of-conduct)
2. [Getting Started](#getting-started)
3. [Development Process](#development-process)
4. [Coding Standards](#coding-standards)
5. [Commit Guidelines](#commit-guidelines)
6. [Pull Request Process](#pull-request-process)
7. [Testing](#testing)
8. [Documentation](#documentation)

---

## 📜 Code of Conduct

This project adheres to a Code of Conduct. By participating, you are expected to uphold this code.

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18 or higher
- npm or yarn
- Git
- VS Code (recommended)

### Setup Development Environment

1. **Fork the repository**
   ```bash
   # Click "Fork" on GitHub
   ```

2. **Clone your fork**
   ```bash
   git clone https://github.com/YOUR_USERNAME/ai-code-generator.git
   cd ai-code-generator
   ```

3. **Add upstream remote**
   ```bash
   git remote add upstream https://github.com/ORIGINAL_OWNER/ai-code-generator.git
   ```

4. **Install dependencies**
   ```bash
   npm install
   ```

5. **Start development server**
   ```bash
   npm run dev
   ```

---

## 💻 Development Process

### Branch Naming Convention

Use descriptive branch names:

```bash
feature/add-user-profile-edit
bugfix/fix-login-validation
hotfix/security-patch
docs/update-readme
refactor/optimize-api-calls
```

### Workflow

1. **Create a branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes**
   - Write clean, readable code
   - Follow existing patterns
   - Add comments where necessary

3. **Test your changes**
   ```bash
   npm run dev
   # Test manually in browser
   ```

4. **Commit your changes**
   ```bash
   git add .
   git commit -m "feat: add user profile editing"
   ```

5. **Push to your fork**
   ```bash
   git push origin feature/your-feature-name
   ```

6. **Create Pull Request**
   - Go to GitHub
   - Click "New Pull Request"
   - Fill in the template

---

## 📝 Coding Standards

### TypeScript

- **Use strict types**
  ```typescript
  // Good
  interface User {
    id: string;
    name: string;
  }
  
  // Bad
  const user: any = { ... };
  ```

- **Avoid `any` type**
  ```typescript
  // Good
  function processData(data: UserData): ProcessedData { }
  
  // Bad
  function processData(data: any): any { }
  ```

- **Use interfaces over types when possible**
  ```typescript
  // Good
  interface ButtonProps {
    text: string;
    onClick: () => void;
  }
  
  // Acceptable for unions
  type Status = 'pending' | 'success' | 'error';
  ```

### React Components

- **Use functional components**
  ```typescript
  // Good
  export const Button: React.FC<ButtonProps> = ({ text, onClick }) => {
    return <button onClick={onClick}>{text}</button>;
  };
  
  // Avoid class components
  ```

- **Extract reusable logic into hooks**
  ```typescript
  // Good
  const useAuth = () => {
    const { user } = useAuthStore();
    return { user, isAuthenticated: !!user };
  };
  ```

- **Keep components small and focused**
  ```typescript
  // If a component exceeds 200 lines, consider splitting it
  ```

### File Structure

```
ComponentName/
├── ComponentName.tsx       # Main component
├── ComponentName.test.tsx  # Tests (if applicable)
├── types.ts               # Component-specific types
└── utils.ts               # Component-specific utilities
```

### Naming Conventions

- **Components**: PascalCase
  ```typescript
  UserProfile.tsx
  DashboardLayout.tsx
  ```

- **Files**: camelCase or PascalCase
  ```typescript
  authService.ts
  UserProfile.tsx
  ```

- **Variables and Functions**: camelCase
  ```typescript
  const userName = 'John';
  function getUserData() { }
  ```

- **Constants**: UPPER_SNAKE_CASE
  ```typescript
  const API_BASE_URL = 'http://localhost:3001';
  const MAX_LOGIN_ATTEMPTS = 5;
  ```

- **Interfaces**: PascalCase with 'I' prefix (optional)
  ```typescript
  interface User { }
  interface IUserProfile { } // Optional style
  ```

### CSS/Tailwind

- **Use Tailwind utility classes**
  ```tsx
  <div className="flex items-center gap-4 p-6 rounded-lg bg-card">
  ```

- **Extract repeated patterns**
  ```typescript
  // In index.css
  .sidebar-item {
    @apply flex items-center gap-3 px-3 py-2 rounded-lg;
  }
  ```

- **Use cn() utility for conditional classes**
  ```typescript
  import { cn } from '@/lib/utils';
  
  <button className={cn(
    'base-classes',
    isActive && 'active-classes',
    isDisabled && 'disabled-classes'
  )} />
  ```

---

## 📝 Commit Guidelines

### Commit Message Format

```
type(scope): subject

body (optional)

footer (optional)
```

### Types

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks
- `perf`: Performance improvements

### Examples

```bash
feat(auth): add password strength indicator

Added real-time password strength validation with visual feedback.
Shows weak/fair/good/strong based on multiple criteria.

Closes #123

---

fix(login): correct validation error display

Fixed issue where validation errors weren't clearing after successful input.

---

docs(readme): update installation instructions

Added Windows-specific setup steps and troubleshooting section.

---

refactor(api): simplify user service methods

Extracted common logic into helper functions to reduce duplication.
```

### Commit Best Practices

- Write in present tense: "add feature" not "added feature"
- Keep subject line under 50 characters
- Separate subject from body with blank line
- Wrap body at 72 characters
- Use body to explain what and why, not how
- Reference issues and PRs in footer

---

## 🔄 Pull Request Process

### Before Submitting

- [ ] Code follows project style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex logic
- [ ] Documentation updated (if needed)
- [ ] No console errors or warnings
- [ ] Tested on multiple screen sizes
- [ ] Tested on both light and dark themes
- [ ] No TypeScript errors
- [ ] Build succeeds (`npm run build`)

### PR Title Format

```
[Type] Brief description of changes
```

Examples:
```
[Feature] Add user profile editing
[Fix] Resolve login validation bug
[Docs] Update API documentation
[Refactor] Optimize project listing
```

### PR Description Template

```markdown
## Description
Brief description of changes made.

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Changes Made
- List specific changes
- Use bullet points
- Be detailed but concise

## Screenshots (if applicable)
Add screenshots to show visual changes.

## Testing
Describe how you tested the changes.

## Related Issues
Closes #123
Relates to #456

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] No new warnings
- [ ] Tested thoroughly
```

### Review Process

1. **Automated Checks** (if configured)
   - Linting passes
   - Build succeeds
   - Tests pass

2. **Code Review**
   - At least one approval required
   - Address all feedback
   - Keep discussions constructive

3. **Merge**
   - Squash commits (preferred)
   - Use descriptive merge message
   - Delete branch after merge

---

## 🧪 Testing

### Manual Testing Checklist

- [ ] Feature works as expected
- [ ] No console errors
- [ ] No TypeScript errors
- [ ] Responsive on mobile (375px)
- [ ] Responsive on tablet (768px)
- [ ] Responsive on desktop (1280px)
- [ ] Works in dark mode
- [ ] Works in light mode
- [ ] Loading states display correctly
- [ ] Error states display correctly
- [ ] Empty states display correctly

### Browser Testing

Test on:
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

### Test User Flows

1. **Authentication Flow**
   - Registration → Success → Redirect
   - Login → Success → Dashboard
   - Logout → Redirect to login

2. **Generation Flow**
   - Enter prompt → Generate → View code
   - Copy code → Success message
   - Download → File downloads

3. **Project Flow**
   - Create → View → Edit → Delete
   - Search → Results shown
   - Filter → Results filtered

---

## 📚 Documentation

### Code Comments

```typescript
// Good: Explain WHY, not WHAT
// Using setTimeout to debounce rapid API calls
// and prevent rate limiting
const debouncedSearch = debounce(searchProjects, 500);

// Unnecessary: Code is self-explanatory
// Increment counter by one
counter++;
```

### JSDoc for Complex Functions

```typescript
/**
 * Generates a complete project structure based on user prompt
 * @param prompt - User's natural language description
 * @param options - Generation options (stack, features, etc.)
 * @returns Promise resolving to generated project data
 * @throws {ValidationError} If prompt is invalid
 * @example
 * const project = await generateProject(
 *   "Build a todo app",
 *   { stack: ['React', 'TypeScript'] }
 * );
 */
async function generateProject(
  prompt: string,
  options: GenerationOptions
): Promise<Project> { }
```

### README Updates

When adding new features:
- Update feature list
- Add usage examples
- Update screenshots
- Document configuration options

---

## 🐛 Reporting Bugs

### Bug Report Template

```markdown
**Describe the bug**
Clear description of what the bug is.

**To Reproduce**
Steps to reproduce:
1. Go to '...'
2. Click on '...'
3. Scroll down to '...'
4. See error

**Expected behavior**
What you expected to happen.

**Screenshots**
Add screenshots if applicable.

**Environment:**
 - OS: [e.g. Windows 11]
 - Browser: [e.g. Chrome 120]
 - Version: [e.g. 1.0.0]

**Additional context**
Any other relevant information.
```

---

## 💡 Suggesting Features

### Feature Request Template

```markdown
**Is your feature request related to a problem?**
Clear description of the problem.

**Describe the solution you'd like**
Clear description of desired solution.

**Describe alternatives you've considered**
Any alternative solutions or features.

**Additional context**
Mockups, examples, or other context.
```

---

## 🎨 Design Guidelines

### UI Consistency

- Follow existing design patterns
- Use components from `src/components/ui`
- Maintain consistent spacing (4, 8, 12, 16, 20, 24, 32, 48, 64)
- Use theme colors from Tailwind config

### Accessibility

- Use semantic HTML
- Add ARIA labels where needed
- Ensure keyboard navigation works
- Maintain sufficient color contrast
- Test with screen readers (if possible)

---

## 📦 Adding Dependencies

### Before Adding

1. Check if functionality can be implemented without dependency
2. Search for existing dependencies that might provide same functionality
3. Consider bundle size impact
4. Check license compatibility
5. Verify maintenance status

### How to Add

```bash
# Add to dependencies
npm install package-name

# Add to devDependencies
npm install -D package-name
```

Update documentation:
- Add to README technology stack
- Document usage in relevant files
- Update package.json comments if needed

---

## 🚫 What NOT to Do

- ❌ Don't commit `node_modules`
- ❌ Don't commit `.env` files
- ❌ Don't use `console.log` in production code
- ❌ Don't use `any` type unless absolutely necessary
- ❌ Don't ignore TypeScript errors
- ❌ Don't bypass ESLint rules without justification
- ❌ Don't make breaking changes without discussion
- ❌ Don't copy-paste code without understanding it
- ❌ Don't push directly to main branch

---

## ✅ Checklist for Contributors

Before submitting PR:

- [ ] Read this contributing guide
- [ ] Forked and cloned repository
- [ ] Created feature branch
- [ ] Made changes following standards
- [ ] Tested thoroughly
- [ ] Written descriptive commit messages
- [ ] Updated documentation
- [ ] No TypeScript or linting errors
- [ ] Build succeeds
- [ ] PR template filled out
- [ ] Ready for review

---

## 🆘 Getting Help

- **Documentation**: Read README, SETUP_GUIDE, and other docs
- **Issues**: Search existing issues for similar problems
- **Discussions**: Use GitHub Discussions for questions
- **Code**: Read existing code for patterns and examples

---

## 🎉 Recognition

Contributors will be recognized in:
- README contributors section
- Release notes
- Project documentation

---

## 📞 Contact

For questions about contributing:
- Open an issue with "Question" label
- Start a GitHub Discussion
- Comment on relevant issues

---

**Thank you for contributing! Every contribution helps make this project better.** 🚀
