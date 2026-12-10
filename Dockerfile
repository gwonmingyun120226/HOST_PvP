FROM node:22-alpine
WORKDIR /app
COPY . .
RUN npm install --omit=dev
ENV NODE_ENV=production
EXPOSE 8080
USER node
CMD ["node", ".host-v34/server.js"]
