FROM node:22-bookworm-slim

WORKDIR /app

COPY package.json ./
COPY package-lock.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
RUN npm install --include=optional
RUN ROLLUP_VERSION="$(node -p 'require("./node_modules/rollup/package.json").version')" \
  && ARCH="$(node -p 'process.arch')" \
  && if [ "$ARCH" = "arm64" ]; then \
    npm install --no-save "@rollup/rollup-linux-arm64-gnu@$ROLLUP_VERSION"; \
  else \
    npm install --no-save "@rollup/rollup-linux-x64-gnu@$ROLLUP_VERSION"; \
  fi

COPY apps/web apps/web

EXPOSE 5173

CMD ["npm", "--workspace", "apps/web", "run", "dev"]
