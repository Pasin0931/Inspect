# Inspect

Check if a text reads as positive, neutral or negative, with a confidence score.

**Live:** https://inspect.pasinmck.com

## Model

[cardiffnlp/twitter-xlm-roberta-base-sentiment](https://huggingface.co/cardiffnlp/twitter-xlm-roberta-base-sentiment)

- Trained for sentiment in Arabic, English, French, German, Hindi, Italian, Portuguese and Spanish
- Other languages, such as Thai, can work but are less reliable

## Tech stack

- **Frontend:** Next.js, React, TypeScript, Tailwind CSS
- **Backend:** FastAPI, Hugging Face Transformers, PyTorch
- **Hosting:** Vercel (frontend), OptiPlex home server with Docker and Cloudflare (backend)

## How it works

Browser → Next.js (adds the API key) → FastAPI → model

Limits: 1000 characters per text, 20 requests per minute per IP.

## Run and deploy

See [docs/instruction.txt](docs/instruction.txt).
