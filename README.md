# Canela · Veterinaria Virtual

Chatbot con IA para la Clínica Veterinaria Patitas (Envigado). La clínica es ficticia, es mi entregable del trayecto de IA en Riwi.

- **Chatbot publicado:** https://canela-veterinaria-virtual.lovable.app
- **Hecho en:** Lovable (TanStack Start + React)
- **IA:** OpenRouter, con tres modelos para escoger (GPT-6 Luna, Gemini 3.8 Flash y Claude Haiku 5.5)

## Qué hay en este repo

- `maquetado/` → la interfaz de asistente que maqueté en HTML y CSS antes de usar Lovable (Aurora, un asistente para una biblioteca). Se abre con `maquetado/index.html`.
- `USO-RESPONSABLE.md` → mis decisiones de uso responsable: dato privado, respuesta sesgada y recomendación de alto impacto.
- `COMPARACION-MODELOS.md` → comparación de consumo de los tres modelos con 5 preguntas reales.
- `RESUMEN.md` → funciones y decisiones: varios usuarios, aviso de IA y cómo evito que invente datos.
- `src/lib/canela.server.ts` → la conexión con OpenRouter y las herramientas de Canela.
- `src/lib/datos-clinica.ts` → los únicos datos que Canela puede usar (precios, horarios, políticas).
- `docs/prompt-inicial.md` → el prompt con el que empecé el proyecto en Lovable.

## Correrlo en local

Necesitas Node.js y una clave de OpenRouter.

```sh
npm i
cp .env.example .env   # y pones tu clave en OPENROUTER_API_KEY
npm run dev
npm test
```

La clave no está en el repo. En Lovable está guardada en Secrets.
