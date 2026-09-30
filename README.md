# Focus Class Fetcher

On top of the cached D-Bus `FocusClass` method, every focus *change* is written to `$XDG_RUNTIME_DIR/focusClassFetcher/focusClassFetcher-pipe`
(one atomic write). Readers skip D-Bus entirely — `cat` the file or run `./test.py` to
watch it live in the terminal.

## Files

- `extension.js` — cached D-Bus method plus the `$XDG_RUNTIME_DIR/focusClassFetcher/focusClassFetcher-pipe` signal file
- `metadata.json` — `focus-class-fetcher@lostallmymoney`
- `install.sh` — installs the extension and enables it
- `test.py` — watch the signal file in the terminal (event-driven, no polling)

## Try it

```sh
./install.sh   # log out/in on Wayland
./test.py     # focus windows to see updates
```
