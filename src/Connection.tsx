import { useEffect, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import {
  Eye,
  EyeOff,
  ShieldCheck,
  Trash2,
  KeyRound,
  AlertCircle,
  Check,
  RotateCcw,
} from "lucide-react";
import "./connection.css";

export function Thinking({ label = "Thinking" }: { label?: string }) {
  return (
    <div className="glowReply" role="status" aria-live="polite">
      <span aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      {label}
    </div>
  );
}
export function useConnection(endpoint: string, model: string) {
  const id = JSON.stringify([endpoint, model]);
  const [version, refresh] = useState(0);
  const [current, set] = useState({
    id: "",
    saved: false,
    dirty: false,
    pending: false,
    error: "",
    note: "",
  });
  const fresh = current.id === id;
  const state = fresh
    ? current
    : { id, saved: false, dirty: false, pending: false, error: "", note: "" };
  const [draft, type] = useState(""),
    [visible, show] = useState(false);
  const serial = useRef(0);
  useEffect(() => {
    if (!visible && state.saved && !state.dirty) type("");
  }, [visible, state.saved, state.dirty]);
  const call = (action: string, key?: string) =>
    invoke<boolean | string>("connection", { endpoint, model, action, key });
  const local =
    /^http(s)?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?(\/|$)/i.test(
      endpoint,
    );
  useEffect(() => {
    const changed = (e: Event) => {
      if (
        (e as CustomEvent).detail.id === id &&
        (e as CustomEvent).detail.owner !== serial
      )
      {
        // Another panel changed this credential. Keep this panel's unsaved input.
        if (state.dirty) {
          const saved = (e as CustomEvent).detail.saved;
          set((s) => ({ ...s, saved }));
        } else if (!state.pending) refresh((v) => v + 1);
      }
    };
    window.addEventListener("guoi-credential", changed);
    return () => window.removeEventListener("guoi-credential", changed);
  }, [id, state.dirty, state.pending]);
  useEffect(() => {
    const ticket = ++serial.current;
    type("");
    show(false);
    set({
      id,
      saved: false,
      dirty: false,
      pending: false,
      error: "",
      note: "",
    });
    if (!endpoint || !model.trim()) return;
    const timer = setTimeout(() => {
      void call("status")
        .then((value) => {
          if (ticket === serial.current)
            set((s) => ({ ...s, saved: value === true }));
        })
        .catch((e) => {
          if (ticket === serial.current)
            set((s) => ({ ...s, error: String(e) }));
        });
    }, 160);
    return () => {
      clearTimeout(timer);
      serial.current++;
    };
  }, [id, version]);
  async function act(action: "verify" | "delete" | "reveal") {
    if (!fresh || state.pending) return;
    const ticket = ++serial.current;
    const previous = state.saved && !state.dirty;
    show(false);
    set({ ...state, pending: true, error: "", note: "" });
    try {
      const result = await call(
        action,
        action === "verify" && !previous ? draft.trim() : undefined,
      );
      if (action !== "reveal")
        window.dispatchEvent(
          new CustomEvent("guoi-credential", { detail: { id, owner: serial, saved: action === "verify" } }),
        );
      if (ticket !== serial.current) return;
      if (action === "reveal") {
        if (document.hasFocus()) {
          type(String(result));
          show(true);
        }
        set({ ...state, pending: false });
        return;
      }
      const saved = action === "verify";
      type("");
      set({
        id,
        saved,
        dirty: false,
        pending: false,
        error: "",
        note: saved
          ? local && !draft.trim()
            ? "Connection verified and saved"
            : "API key verified and saved"
          : "Removed from Windows",
      });
    } catch (e) {
      if (ticket === serial.current)
        set({ ...state, pending: false, error: String(e), note: "" });
    }
  }
  function edit(value: string) {
    type(value);
    set({ ...state, dirty: true, error: "", note: "" });
  }
  return {
    ...state,
    draft: fresh ? draft : "",
    visible: fresh && visible,
    show,
    edit,
    act,
    local,
    available:
      fresh && state.saved && !state.pending && !state.dirty && !state.error,
    canTest:
      !!model.trim() &&
      !!endpoint &&
      (local || !!draft.trim() || (state.saved && !state.dirty)),
    reset: () => refresh((v) => v + 1),
  };
}
export function Connection({
  link,
  label = "",
}: {
  link: ReturnType<typeof useConnection>;
  label?: string;
}) {
  const {
    saved,
    dirty,
    visible,
    pending,
    draft,
    show,
    edit,
    act,
    local,
    error,
    note,
  } = link;
  const stored = saved && !dirty;
  useEffect(() => {
    const hide = () => show(false);
    window.addEventListener("blur", hide);
    return () => {
      hide();
      window.removeEventListener("blur", hide);
    };
  }, [show]);
  useEffect(() => {
    if (visible) {
      const t = setTimeout(() => show(false), 15000);
      return () => clearTimeout(t);
    }
  }, [visible]);
  return (
    <div
      className="keyPanel"
      data-state={error ? "error" : stored ? "saved" : "draft"}
    >
      <div className="keyRow">
        <div className="secretField">
          <KeyRound />
          <input
            aria-label={"API key" + label}
            placeholder={
              stored ? "••••••••" : local ? "API key (optional)" : "API key"
            }
            dir="ltr"
            type={visible ? "text" : "password"}
            autoComplete="off"
            spellCheck={false}
            autoCapitalize="off"
            value={stored && !visible ? "" : draft}
            disabled={pending}
            onChange={(e) => edit(e.target.value)}
          />
          <button
            type="button"
            disabled={pending}
            aria-label={(visible ? "Hide key" : "Show key") + label}
            onClick={() =>
              stored && !visible ? void act("reveal") : show(!visible)
            }
          >
            {visible ? <EyeOff /> : <Eye />}
          </button>
        </div>
        <button
          className="testKey"
          type="button"
          disabled={!link.canTest || pending}
          onClick={() => void act("verify")}
        >
          <ShieldCheck />
          {stored ? "Retest" : "Test & save"}
        </button>
        {saved && (
          <button
            type="button"
            aria-label={(dirty ? "Cancel changes" : "Remove key") + label}
            onClick={() => (dirty ? link.reset() : void act("delete"))}
            disabled={pending}
          >
            {dirty ? <RotateCcw /> : <Trash2 />}
          </button>
        )}
      </div>
      {pending ? (
        <Thinking label="Checking connection" />
      ) : error ? (
        <span role="alert">
          <AlertCircle />
          {error}
        </span>
      ) : (
        <span role="status">
          {stored && <Check />}
          {note ||
            (stored
              ? "Saved in Windows Credential Manager"
              : dirty && saved
                ? "Your previous key is kept until this test succeeds."
                : "Sends a short test to this model. API fees may apply.")}
        </span>
      )}
    </div>
  );
}
