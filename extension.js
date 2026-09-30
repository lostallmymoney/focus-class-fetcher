// Focus Class Fetcher — Copyright (C) 2026 lostallmymoney
// This program is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.

import Gio from 'gi://Gio';
import GLib from 'gi://GLib';

// Focus Class Fetcher: cached D-Bus method, plus every focus *change* is
// also written to $XDG_RUNTIME_DIR/focusClassFetcher/focusClassFetcher-pipe,
// so readers can skip D-Bus entirely and just read the file.
const FOCUS_FETCHER_IFACE = `
<node>
    <interface name="org.gnome.Shell.Extensions.FocusClassFetcher">
        <method name="FocusClass">
            <arg type="s" direction="out" />
        </method>
    </interface>
</node>`;

// One atomic write per focus change; readers never block waiting for us.
// $XDG_RUNTIME_DIR is per-user and tmpfs-backed: no sudo, no stale state
// after logout, and one session can't clobber another's.
const SIGNAL_DIR = GLib.build_filenamev([GLib.get_user_runtime_dir(), 'focusClassFetcher']);
const SIGNAL_PATH = GLib.build_filenamev([SIGNAL_DIR, 'focusClassFetcher-pipe']);

export default class FocusClassFetcherExtension {
    enable() {
        this._lastClass = '';
        try {
            Gio.File.new_for_path(SIGNAL_DIR).make_directory_with_parents(null);
        } catch (e) {
            log(`FocusClassFetcher: cannot create ${SIGNAL_DIR}: ${e.message}`);
        }
        this._dbus = Gio.DBusExportedObject.wrapJSObject(FOCUS_FETCHER_IFACE, this);
        this._dbus.export(Gio.DBus.session, '/org/gnome/Shell/Extensions/FocusClassFetcher');

        // WAIT HERE: the system calls us when the focused window changes; we do nothing until then.
        this._focusWindowNotifyId = global.display.connect('notify::focus-window', () => this._onFocusChanged());
        this._onFocusChanged();
    }

    disable() {
        if (this._focusWindowNotifyId) {
            global.display.disconnect(this._focusWindowNotifyId);
            this._focusWindowNotifyId = 0;
        }
        if (this._dbus) {
            this._dbus.unexport();
            this._dbus = null;
        }
    }

    // Just hands back the saved class; no searching through windows.
    FocusClass() {
        return this._lastClass;
    }

    _onFocusChanged() {
        const focusedWindow = global.display.focus_window;
        // Empty text when there is no focused window or it has no class name.
        const windowClass = focusedWindow ? (focusedWindow.get_wm_class() ?? '') : '';
        // Only a real change is a signal: no redundant file writes.
        if (windowClass === this._lastClass)
            return;
        this._lastClass = windowClass;
        try {
            GLib.file_set_contents(SIGNAL_PATH, windowClass);
        } catch (e) {
            log(`FocusClassFetcher: cannot write ${SIGNAL_PATH}: ${e.message}`);
        }
    }
}
