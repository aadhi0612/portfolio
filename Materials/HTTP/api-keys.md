# API keys and environment variables

![API key handling](api-keys.jpg)

An API key identifies a caller to a service and should be treated like a password. Keep secret keys on a backend rather than in browser code. An environment variable supplies configuration to a process; a local `.env` file can be loaded using `dotenv`.

Ignore secret files in version control. If a key has been exposed, revoke it and create a replacement. Provider usage can incur charges or limits, so configure limits where available.
