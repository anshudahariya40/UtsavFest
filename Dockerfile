FROM node:22-alpine

ENV NODE_ENV=production \
    PORT=10000
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY Controller/package.json Controller/package-lock.json ./Controller/
RUN npm ci --omit=dev --prefix ./Controller

COPY . .

EXPOSE 10000
CMD ["npm", "start"]
