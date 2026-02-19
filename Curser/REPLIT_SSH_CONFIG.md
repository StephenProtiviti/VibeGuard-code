# Replit SSH config

Add this block to your SSH config file (`~/.ssh/config`) so you can connect to Replit via SSH:

```
Host *.replit.dev
  Port 22
  IdentityFile ~/.ssh/replit
```

## How to add it

1. Open or create `~/.ssh/config` (on macOS: `/Users/stehor07/.ssh/config`).
2. Paste the block above.
3. Ensure your key exists: `~/.ssh/replit` (and `~/.ssh/replit.pub` if you use one).
4. Set permissions: `chmod 600 ~/.ssh/config` and `chmod 600 ~/.ssh/replit`.
