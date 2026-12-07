# Runtime-only image for the compiled Sinulated Gallery distribution.
# Configure Firebase, R2, and other secrets at run time (--env-file / Cloud Run env).
FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV NODE_OPTIONS=--no-deprecation

ARG GITHUB_UPDATE_REPO="Sinulated/Sinulated-Gallery"
ARG UPDATE_PUBLIC_KEY=""
ENV GITHUB_UPDATE_REPO=$GITHUB_UPDATE_REPO
ENV UPDATE_PUBLIC_KEY=$UPDATE_PUBLIC_KEY

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && chown -R node:node /app/node_modules

COPY --chown=node:node dist ./dist

USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "dist/boot.cjs"]
