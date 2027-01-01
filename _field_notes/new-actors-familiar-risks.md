---
title: "New actors, familiar risks"
description: "Understanding the agentic attack surface, and how your current security landscape extends to the new AI world."
date: "2027-01-01"
topic: "Agentic AI security"
published: true
tags: ["ai security","agent identity","prompt injection","data governance","security operations","mcp"]
---

![Ground Zero Day agentic security architecture](/assets/images/field-notes/new-actors-familiar-risks/agentic-architecture.png)

## Context

Every day I am having customers come to me to talk about AI and the new agentic footprint. Sometimes it is focused on how to benefit from AI, and where to use it. Other times the discussions turn to new attack paths. 

In a world where data is a currency, and your data is what keeps your business running, how do you protect it? Now, how do you keep up with citizen developers, and new agents being created constantly. Both in your environment, and outside your environment. How do you stay on top of it all?

## Observations

When I'm trying to fully grasp everything that can occur, I started thinking about these agents as another actor in the environment, whether they're operating on behalf of a user or under their own identity. Sure, they are a lot faster, they follow specific guidelines (hopefully), and they are trying to speed up processes. But can you already detect if users are doing those things too? This is what led me to mind map out an office space. Users are talking to other users, but they're also talking to their agents, and well....agents are also talking to agents. Are you able to detect all the interactions across the board? This is where the GZD office space came into play. This gives you a way to visualize conceptually, what things are happening inside your environment. 

Let's start with the [OWASP Top 10 for LLM Applications](https://genai.owasp.org/llm-top-10/) and the [OWASP Top 10 for Agentic Applications](https://genai.owasp.org/top-10-for-agentic-applications-2026/). Think through some of these risks, such as prompt injection, sensitive information disclosure, excessive agency and identity abuse.

As you walk through each scenario, consider whether you have the right measures in place to prevent, detect, monitor and respond to these activities.

1. **Prompt injection:** untrusted content redirects agent behavior
2. **Agent identity:** excessive permissions and ownerless agents
3. **Rogue agent:** trusted agents performing unintended actions
4. **Shadow AI & MCP:** unapproved agents and external integrations
5. **Governed AI access:** enabling AI while protecting sensitive data. 

{% include gzd-agentic-enterprise.html %}

## Takeaway

When looking at each of these interactions, I try to break them down into five questions:

- **Intent:** What was the agent supposed to do?
- **Identity:** Whose authority is it operating under?
- **Action:** What is it actually doing?
- **Enforcement:** What security measures govern that action?
- **Observability:** What visibility does my security team have?

By looking at each operation individually, we can start to identify where our existing security measures apply and where we might have gaps.

The security fundamentals haven't gone away because we've introduced AI into our environments. Identity, least privilege, data governance and security monitoring are still just as important.

What has changed is how these interactions occur, how quickly they can happen, and how far they can extend beyond the original user.

Rather than treating AI security as an entirely separate problem, start by looking at your existing security landscape. What can you already protect, detect and monitor? Where does that visibility stop when an agent becomes part of the interaction?

The goal isn't to prevent the use of AI. It's to understand how to enable it securely.
