# Conditional rendering

![Conditional rendering](conditional-rendering.jpg)

Choose what React displays based on a value:

```tsx
{enabled ? <AiPanel /> : <TerminalPanel />}
{enabled && <p>AI is enabled</p>}
```

The ternary `condition ? a : b` chooses one of two results. `&&` can show an element when a boolean condition is true. React recalculates the displayed result on render.
