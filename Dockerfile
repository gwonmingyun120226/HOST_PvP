FROM node:22-alpine
WORKDIR /app
COPY package.json server.js world.js HOST_PvP.html ./
ENV NODE_ENV=production
EXPOSE 8080
USER node
CMD ["node", "server.js"]
