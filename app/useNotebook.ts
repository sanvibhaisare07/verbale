import { useState, useEffect, useRef, useCallback } from "react";
import { get, set } from "idb-keyval";
import {
  cloud,
  local,
  read,
  write,
  remote,
  publish,
  Snapshot,
  merge,
} from "../lib/storage";
import { uid, Item, Data } from "../lib/model";
export function useNotebook(items: Item[]) {
  const [checked, setChecked] = useState("");
  const [loaded, setLoaded] = useState(""),
    [user, setUser] = useState(""),
    [email, setEmail] = useState(""),
    [data, setData] = useState<Data>(),
    [status, statusText] = useState("Opening…"),
    [error, setError] = useState(""),
    [conflict, setConflict] =
      useState<Awaited<ReturnType<typeof remote>>>(null);
  const ref = useRef<Snapshot | undefined>(undefined),
    chain = useRef(Promise.resolve()),
    busy = useRef(false),
    epoch = useRef(0),
    blocked = useRef(false);
  useEffect(() => {
    if (!cloud) {
      setUser(local);
      return;
    }
    const sub = cloud.auth.onAuthStateChange((event, session) => {
      setEmail(session?.user.email || "");
      setUser(session?.user.id || local);
    });
    return () => sub.data.subscription.unsubscribe();
  }, []);
  const persist = useCallback(
    (s: Snapshot) => {
      const before = ref.current!.token;
      ref.current = s;
      setData(s.data);
      statusText("Saving…");
      const task = chain.current.then(() => write(user, before, s));
      chain.current = task.catch((e) => {
        blocked.current = true;
        setError(String(e));
        statusText("Local save failed");
      });
      task.then(
        () => {
          if (ref.current === s)
            statusText(
              !navigator.onLine
                ? "Offline · saved locally"
                : s.dirty || user === local
                  ? "Saved locally"
                  : "Synced",
            );
        },
        () => {},
      );
    },
    [user],
  );
  const sync = useCallback(async () => {
    if (!user || !ref.current || blocked.current || busy.current || conflict)
      return;
    if (!navigator.onLine) {
      statusText("Offline · saved locally");
      return;
    }
    if (user === local) {
      statusText("Saved locally");
      return;
    }
    busy.current = true;
    const generation = epoch.current;
    try {
      await chain.current;
      if (generation !== epoch.current || !ref.current || blocked.current)
        return;
      const base = ref.current;
      const server = await remote(user, base.revision, items);
      if (epoch.current !== generation || !ref.current) return;
      setChecked(user);
      if (server) {
        if (ref.current.dirty) {
          setConflict(server);
          statusText("Resolve changes");
          return;
        }
        persist({ ...server, token: uid(), dirty: false });
      } else if (base.dirty) {
        statusText("Syncing…");
        const revision = await publish(user, base);
        if (epoch.current !== generation || !ref.current) return;
        persist({
          ...ref.current,
          revision,
          dirty: ref.current.token !== base.token,
          token: uid(),
        });
      } else statusText(base.revision ? "Synced" : "Ready to sync");
    } catch {
      if (generation === epoch.current) statusText("Sync failed · retry");
    } finally {
      busy.current = false;
    }
  }, [user, items, conflict, persist]);
  useEffect(() => {
    if (!user || !items.length) return;
    const generation = ++epoch.current;
    ref.current = undefined;
    blocked.current = false;
    setChecked("");
    setData(undefined);
    setError("");
    setConflict(null);
    chain.current
      .then(() => read(user, items))
      .then((s) => {
        if (epoch.current !== generation) return;
        ref.current = s;
        if (s.revision && !navigator.onLine) setChecked(user);
        setLoaded(user);
        setData(s.data);
        statusText(navigator.onLine ? "Saved locally" : "Offline");
      })
      .catch((e) => setError("Could not load saved data. " + String(e)));
    return () => {
      epoch.current = generation + 1;
    };
  }, [user, items]);
  useEffect(() => {
    if (!data) return;
    const timer = setTimeout(sync, ref.current?.dirty ? 1100 : 100);
    const repeat = setInterval(sync, 30000);
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    window.addEventListener("focus", sync);
    return () => {
      clearInterval(repeat);
      clearTimeout(timer);
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
      window.removeEventListener("focus", sync);
    };
  }, [data, sync]);
  const account = useRef(user);
  useEffect(() => {
    account.current = user;
  }, [user]);
  const change = useCallback(
    (fn: (d: Data) => Data) => {
      if (!ref.current || user !== account.current) return;
      const next = fn(ref.current.data);
      if (next !== ref.current.data)
        persist({ ...ref.current, data: next, dirty: true, token: uid() });
    },
    [user, persist],
  );
  async function resolve(choice: "merge" | "cloud" | "local") {
    if (!conflict || !ref.current || account.current !== user) return;
    const current = ref.current.data;
    await set("recovery:" + user, current);
    await set("remote-copy:" + user, conflict.data);
    if (account.current !== user || current !== ref.current?.data) return;
    persist({
      data:
        choice === "merge"
          ? merge(current, conflict.data)
          : choice === "local"
            ? current
            : conflict.data,
      revision: conflict.revision,
      dirty: choice !== "cloud",
      token: uid(),
    });
    setConflict(null);
  }
  return {
    data: loaded === user ? data : undefined,
    change,
    user,
    email,
    status,
    error,
    sync,
    canRecordDay: user === local || (!conflict && checked === user),
    conflict,
    resolve,
    recovery: (remote = false) =>
      get<Data>((remote ? "remote-copy:" : "recovery:") + user),
    flush: () => chain.current,
  };
}
