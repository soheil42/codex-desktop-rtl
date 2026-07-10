# Codex Desktop Smart RTL

Automatically finds the official macOS ChatGPT/Codex app and adds smart RTL support. By default it creates a separate `ChatGPT-RTL.app`; an opt-in in-place mode patches the existing app with a restorable backup.

![ChatGPT RTL application icon](assets/chatgpt-rtl.png)

The patch detects the first strong character in each message or editor. Persian, Arabic, Hebrew, and related scripts become RTL and right-aligned; English stays LTR. Code blocks, inline code, paths, and terminal-like content remain LTR.

## Install

Requires macOS and Node.js 20 or newer. Download or clone the repository, then run:

```bash
./install.sh
```

The script installs its small dependency, finds ChatGPT automatically, requests administrator permission when `/Applications` needs it, creates the RTL edition, and opens it.

To patch the existing app instead:

```bash
./install.sh install --in-place
```

For a global CLI command:

```bash
npm install
npm link
codex-rtl install
```

The default command copies the app, adds the included RTL-badged icon, assigns it the distinct bundle identifier `com.openai.codex.rtl`, ad-hoc signs it, and launches it.

## Commands

```bash
codex-rtl install                  # create ChatGPT-RTL.app
codex-rtl install --in-place       # patch the existing ChatGPT.app
codex-rtl install --force          # rebuild after an app update
codex-rtl install --no-launch      # install without opening
codex-rtl status
codex-rtl restore                  # remove only ChatGPT-RTL.app
codex-rtl restore --in-place       # restore the original ChatGPT.app files
codex-rtl --help
```

The CLI finds ChatGPT/Codex in `/Applications` or `~/Applications`. Custom locations are supported with `--source` and `--target`.

The in-place mode stores a backup beside the app as `ChatGPT.app.codex-rtl-backup` before changing anything. Keep the app closed while patching or restoring, and retain that backup until you no longer need to restore.

## Notes

- Quit ChatGPT/Codex completely before patching or restoring.
- Keep at least 2 GB free for in-place mode or 4 GB for creating a separate copy. The CLI checks this before making changes.
- Re-run `codex-rtl install --force` after the official app updates.
- The clone is ad-hoc signed because changing packaged resources invalidates the vendor signature.
- macOS may ask for permissions again because the RTL copy has a separate identity.
- Quit ChatGPT-RTL before rebuilding it.

## Recovery

If Electron's default welcome screen appears, the app archive is missing or invalid. Quit the app and run:

```bash
./install.sh restore --in-place
```

The patcher keeps the recovery backup until the original archive has been restored and the app has been signed successfully.

## Disclaimer

This is an unofficial community project and is not affiliated with or endorsed by OpenAI. Patching invalidates the vendor signature, so the CLI ad-hoc signs the result. Review the source before using in-place mode.
