FROM node:20.11.1-alpine3.19

RUN mkdir /app && chown -R node:node /app
WORKDIR /app

COPY --chown=node:node package*.json ./
USER node

RUN npm install

COPY --chown=node:node . .

CMD ["npm","start"]
