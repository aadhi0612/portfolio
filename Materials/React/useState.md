# useState

![State update cycle](useState.jpg)

`useState` gives a React component a value that persists between renders. Calling its setter requests another render using the new value.

```tsx
const [enabled, setEnabled] = useState(false);
setEnabled(previous => !previous);
```

`false` is the initial value, `enabled` is the current value, and `setEnabled` requests an update. The callback computes the next value from the previous one. For arrays and objects, make a new value rather than mutating existing state.

**Remember:** state is suitable for data that affects what appears on screen.
