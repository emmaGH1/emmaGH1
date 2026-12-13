// rails/adapters/pi.ts: the pi adapter. installed GLOBALLY (~/.pi/agent/extensions/hackathon-rails.ts) so it
// loads even when T3 runs pi in RPC mode on an untrusted project.
import { homedir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const CORE = pathToFileURL(join(process.env.HACKGATE_HOME || join(homedir(), ".hackgate"), "core.mjs")).href;

export default async function (pi: any) {
  let core: any = null;
  try { core = await import(CORE); } catch { return; }
  pi.on("before_agent_start", async (event: any, ctx: any) => {
    try {
      const r = event.messageType === "user"
        ? core.handle({ kind: "prompt", cwd: ctx.cwd, text: event.prompt })
        : core.handle({ kind: "session", cwd: ctx.cwd, source: "custom message" });
      if (r.context) event.systemPromptOptions.sections["hackathon-rails"] = r.context;
    } catch {}
  });
  pi.on("tool_call", async (event: any, ctx: any) => {
    try {
      if (event.toolName === "bash") {
        const r = core.handle({ kind: "pre_shell", cwd: ctx.cwd, command: event.input?.command, id: event.toolCallId });
        if (r.deny) return { block: true, reason: r.deny };
        return;
      }
      if (event.toolName !== "write" && event.toolName !== "edit") return;
      const p = event.input?.path || event.input?.file_path;
      if (!p) return;
      const r = core.handle({ kind: "pre_write", cwd: ctx.cwd, paths: [p] });
      if (r.deny) return { block: true, reason: r.deny };
    } catch {}
  });
  pi.on("tool_result", async (event: any, ctx: any) => {
    try {
      if (event.toolName !== "bash") return;
      const r = core.handle({ kind: "post_shell", cwd: ctx.cwd, id: event.toolCallId });
      if (r.context) return { content: [...(event.content || []), { type: "text", text: "\n" + r.context }] };
    } catch {}
  });
}
