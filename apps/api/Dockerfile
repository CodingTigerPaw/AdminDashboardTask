FROM node:22-bookworm-slim

WORKDIR /app

COPY package.json ./
COPY package-lock.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
RUN npm install --include=optional

COPY apps/api apps/api
RUN npm --workspace apps/api run build

EXPOSE 3000

CMD ["npm", "--workspace", "apps/api", "run", "start:docker"]
