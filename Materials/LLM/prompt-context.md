# Prompt context

![Prompt context](prompt-context.jpg)

An LLM generates an answer from the input it receives. An application can include instructions and reference information along with a user's question. This is supplying **context**, not training the model.

Typical roles are `system` for application instructions, `user` for questions, and `assistant` for prior answers. Asking the model to acknowledge missing facts helps but cannot guarantee correctness; check important claims against their sources.

A model produces text, a provider runs the model, and an API router connects requests to providers. A hosted model need not be downloaded locally. Open-source licensing, open weights and free hosted usage are separate concepts.
