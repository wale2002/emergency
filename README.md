# RapidGem Emergency Command Frontend

Static frontend for the Twilio + n8n emergency response workflow.

## What is included

- Emergency reports dashboard
- Structured report detail view
- Transcript and recording link section
- Responder directory
- Audit timeline
- CSV export
- n8n webhook settings stored in the browser

## Deploy to Vercel

1. Push this `frontend` folder to GitHub.
2. In Vercel, import the GitHub repository.
3. Set the project root to `frontend`.
4. Deploy.

No build command is required because this is a static app.

## Connect to n8n

Open the app, go to `Settings`, and enter:

- Workflow 1 intake webhook:
  `https://rapidgemred.app.n8n.cloud/webhook/9bd63818-b9f2-4a32-9d34-f6f9cec4d4a8`
- Recording complete webhook:
  `https://rapidgemred.app.n8n.cloud/webhook/emergency-recording-complete`
- Report feed webhook:
  an optional n8n webhook that returns saved emergency reports as JSON.

The dashboard currently ships with realistic sample records so you can preview the UI before wiring a database or report feed.
