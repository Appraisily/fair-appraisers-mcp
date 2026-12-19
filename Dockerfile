FROM node:22-alpine
LABEL io.modelcontextprotocol.server.name="org.fairappraisers/mcp"
WORKDIR /app
COPY package.json index.mjs ./
USER node
ENTRYPOINT ["node", "/app/index.mjs"]
