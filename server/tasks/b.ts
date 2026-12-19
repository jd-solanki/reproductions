import { defineTask } from "nitro/task";

// Independent of task a; only needs a moment of async work.
export default defineTask({
  meta: { name: "b" },
  async run() {
    console.log("[task-b] start");
    await new Promise((resolve) => setTimeout(resolve, 500));
    console.log("[task-b] done");
    return { result: "b" };
  },
});
