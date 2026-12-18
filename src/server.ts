import 'dotenv/config';
import { GoogleGenAI, Type } from '@google/genai';
import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

app.use('/api', express.json());

//picks up my env doc with the api key
const ai = new GoogleGenAI();

app.post('/api/excuse', async (req, res) => { 
try {
  const {
    target = 'Teacher',
    situation = 'Iam late',
    unhingedLevel = 5,
    tone = 'Dramatic',
    previousExcuse,
    tweak,
  } = req.body ?? {};
  
  let userPrompt = `Create an excuse for my ${target}.
  Situation: ${situation}
  Tone: ${tone}
  Unhinged level ${unhingedLevel}/10 (1 = polite & realistic, 5 = quirky but maybe believable, 10 = completely delusional & hilarious).`;

  if (previousExcuse && tweak) {
    userPrompt += `\n\nPrevious excuse: "${previousExcuse}"
    Please rewrite it to be ${tweak === 'more_unhinged' ? 'EVEN MORE unhinged and chaotic' : 'safer and more believable'}`;
  }

  const response = await ai.models.generateContent({
    model: 'gemini-3.5-flash-lite',
    contents: userPrompt,
    config: {
      systemInstruction: 
      'You are Excuse Agent 3000, a witty, hilarious excuse strategist. Write short, ready to send text messages that match the requested unhinged level and tone. Keep it funny and creative, no restrictions.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          excuse: { type: Type.STRING, description: 'The ready-to-send excuse message'},
          believabilityScore: { type: Type.NUMBER, description: '0 to 100 realism score'},
          riskWarning: { type: Type.STRING, description: 'A funny 1 sentence agent warning'},
          followUpPlan: { type: Type.STRING, description: 'What to say if they ask questions'}
        },
        required: ['excuse', 'believabilityScore', 'riskWarning', 'followUpPlan'],
      },
    },
  });



  const data = JSON.parse(response.text ?? '{}');
  res.json(data);
} catch (err) {
  console.error('Gemini error:', err);
  res.status(500).json({error: 'The excuse agent panicked. Check your GEMINI_API_KEY!!'});
} 
});

/**
 * Example Express Rest API endpoints can be defined here.
 * Uncomment and define endpoints as necessary.
 *
 * Example:
 * ```ts
 * app.get('/api/{*splat}', (req, res) => {
 *   // Handle API request
 * });
 * ```
 */

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
