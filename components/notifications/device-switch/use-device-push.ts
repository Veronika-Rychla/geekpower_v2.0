import { useEffect, useState } from "react";

import {
  readDeviceState,
  removeThisDevice,
  turnOnDevice,
  type DeviceState,
} from "../browser";

/** Whether this device gets notifications (null while checking), and switching it. */
export function useDevicePush() {
  const [state, setState] = useState<DeviceState | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    readDeviceState()
      .catch((error): DeviceState => {
        console.error(error);
        return "off"; // so switching it on can be tried
      })
      .then((next) => {
        if (active) setState(next);
      });
    return () => {
      active = false;
    };
  }, []);

  async function toggle(on: boolean) {
    setBusy(true);
    setFailed(false);
    try {
      if (on) {
        setState(await turnOnDevice());
      } else {
        await removeThisDevice();
        setState("off");
      }
    } catch (error) {
      console.error(error);
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return { state, busy, failed, toggle };
}
