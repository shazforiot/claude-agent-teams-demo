# TaskBoard (owner: devops)
FROM node:22-alpine
WORKDIR /app
COPY package.json ./
COPY server ./server
COPY web ./web
RUN mkdir -p data && chown node:node data
USER node
ENV PORT=3000
EXPOSE 3000
CMD ["npm", "start"]
