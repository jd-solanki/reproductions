import { defineTask } from "nitro/task";

// Fails at once, like a sync whose upstream API is down.
export default defineTask({
  meta: { name: "a" },
  run({ context }) {
    if (context.cloudflare?.env.A_THROWS !== "false") throw new Error("task a failed");
    console.log("[task-a] done");
    return { result: "a" };
  },
});
