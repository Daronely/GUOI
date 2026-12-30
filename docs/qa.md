# Windows acceptance checks

Use a disposable directory. Keep one instance of GUOI open at a time.

1. Launch offline. The startup screen should yield to the hub with a dismissible warning. Click each window control, double-click the header and drag the window. Change its name, theme and motion preference. Restart to confirm persistence.
2. Create a project. While Git runs, keep the current screen visible. Create a folder and enter it. Make a file named hello.md. Try creating it again. The original should remain intact.
3. Enter text, save with Ctrl+S and reopen. Check the file in another editor. Add a file outside GUOI and return to GUOI. The new file should appear. A filter without matches should show a different message from an empty directory.
4. Change the same file in two programs. Save outside GUOI first. GUOI must report a conflict and keep its buffer. Cancel the discard prompt on both file close and window close. Confirm the buffer survives.
5. Open a binary file and a text file larger than 2 MiB. Confirm the editor reports each problem and leaves the current document alone.
6. Check the layout at 100%, 125%, 150% and 200% display scaling. Verify that the editor scrolls and the header controls remain reachable.
7. From an older installed version, test the signed stable release on a clean VM. Verify the installed version after relaunch. Never publish a modified package as a live update.
