FROM node:22-alpine
WORKDIR /app
ENV LUSTRO_HOST=0.0.0.0 PORT=4179
COPY --chown=node:node dist/ ./dist/
COPY --chown=node:node scripts/serve.mjs ./scripts/serve.mjs
USER node
EXPOSE 4179
CMD ["node", "scripts/serve.mjs"]
