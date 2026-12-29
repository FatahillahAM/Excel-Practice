import { use } from "react";
import type { Messages } from ".";
import { getMessages } from "./server";

/**
 * `#messages` in the server-component layer (package.json `imports`, the
 * `react-server` condition); `client.tsx` everywhere else. So a component used
 * on both sides reads its texts one way. An async component cannot use hooks:
 * it awaits `getMessages()`.
 */
export function useMessages(): Messages {
  return use(getMessages());
}
