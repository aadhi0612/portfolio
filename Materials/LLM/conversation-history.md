# Conversation history

![Conversation history](conversation-history.jpg)

A model does not automatically see previous independent API requests. To answer “summarize that,” the application can send previous user and assistant messages before the current question.

```text
system: instructions + reference
user: explain the robot
assistant: previous answer
user: summarize that
```

Displaying messages and sending them to the model are separate tasks. Bound history for size and cost, validate it on the server, and avoid accepting client-supplied system instructions. In-memory history can reset on refresh or component remount.
