# Why we chose PaaS

Campus Requests uses a Node.js/Express application intended for Render and a managed PostgreSQL database such as Neon. PaaS fits this small student project because the main work is handling user input, applying business rules, and storing records. Deploying from GitHub gives us a repeatable build process without first configuring a virtual machine and its operating system.

Under the Shared Responsibility Model, a cloud provider and the application team each control different layers. With IaaS, the provider operates physical facilities, hardware, networking infrastructure, and virtualization. The team still installs and patches the guest operating system, configures the runtime and web server, manages application deployments, and secures its data. With Render PaaS, more of that operational work moves to the provider: managed host systems, platform infrastructure, and deployment orchestration. The team still chooses a supported runtime version and maintains application code and dependencies.

| Responsibility | IaaS virtual machine | Render PaaS + managed PostgreSQL |
|---|---|---|
| Physical infrastructure and virtualization | Cloud provider | Cloud providers |
| Guest operating system maintenance | Application team | Platform provider |
| Runtime setup and deployment infrastructure | Application team | Platform provides tooling; team selects runtime and build/start settings |
| Application dependencies and vulnerabilities | Application team | Application team |
| Database engine operation | Team if self-hosted | Managed database provider |
| Database schema, queries, roles, and access rules | Application team | Application team |
| Secrets, validation, and data handling | Application team | Application team |
| Backups and recovery | Team configures and tests | Provider capabilities depend on plan; team selects policy and verifies recovery |

The main advantages are reduced setup work, fewer server maintenance tasks, integrated deployment from GitHub, and platform-provided HTTPS. These let us spend more time on input validation, API behavior, and persistence. PaaS does not make our application secure automatically: we must protect the database URL, validate requests, use parameterized SQL, update dependencies, and avoid exposing private data.

There are tradeoffs. PaaS offers less control over host configuration than IaaS, and free plans can have sleep behavior, resource limits, or restricted database recovery features. IaaS would be useful for a custom operating system or unusual infrastructure requirements, but those are unnecessary for this project's scope. Managed PostgreSQL similarly reduces database administration while leaving schema design and data protection with us.

## System diagram

```mermaid
flowchart LR
    Browser[Student browser] -->|HTTPS: page, GET and POST /api/items| App[Render PaaS: Node.js / Express]
    App -->|Parameterized SQL over TLS| DB[(Managed PostgreSQL: Neon)]
    DB -->|Stored records| App
    App -->|HTML, CSS, JavaScript and JSON| Browser
    GitHub[Public GitHub repository] -->|Automatic build and deploy| App
```

When a student submits a request, the browser sends JSON to Express. The server checks the fields, calculates priority, and inserts the row into PostgreSQL. It returns HTTP 201 only after the database confirms the insert. A GET request returns the most recent stored rows with HTTP 200. Invalid input produces HTTP 400. Data lives in the managed database rather than Render's application filesystem, so it can survive application restarts and redeployments.

This describes the intended architecture. Actual deployment and persistence must be demonstrated with the evidence in [the testing checklist](testing.md).
