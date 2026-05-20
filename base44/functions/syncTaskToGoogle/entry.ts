import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { taskId, title, notes, dueDate, status } = await req.json();
    const { accessToken } = await base44.asServiceRole.connectors.getConnection("googletasks");

    // Get or create NDFM task list
    const listsRes = await fetch("https://tasks.googleapis.com/tasks/v1/users/@me/lists", {
      headers: { Authorization: `Bearer ${accessToken}` }
    });
    const lists = await listsRes.json();
    let ndfmList = lists.items?.find(l => l.title === "NDFM Tareas");

    if (!ndfmList) {
      const createListRes = await fetch("https://tasks.googleapis.com/tasks/v1/users/@me/lists", {
        method: "POST",
        headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
        body: JSON.stringify({ title: "NDFM Tareas" })
      });
      ndfmList = await createListRes.json();
    }

    // Create task in Google Tasks
    const taskBody = {
      title: title || "Tarea NDFM",
      notes: notes || "",
      status: status === "completada" ? "completed" : "needsAction",
    };
    if (dueDate) taskBody.due = new Date(dueDate + "T12:00:00").toISOString();

    const taskRes = await fetch(`https://tasks.googleapis.com/tasks/v1/lists/${ndfmList.id}/tasks`, {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
      body: JSON.stringify(taskBody)
    });

    if (!taskRes.ok) {
      const err = await taskRes.text();
      console.error("Google Tasks create failed:", err);
      return Response.json({ error: "Failed to create task" }, { status: 500 });
    }

    const gTask = await taskRes.json();
    return Response.json({ success: true, googleTaskId: gTask.id });
  } catch (error) {
    console.error("syncTaskToGoogle error:", error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});