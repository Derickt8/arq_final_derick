FROM node:22.21.1-slim

ENV ENVIRONMENT=production
# Install necessary utilities using apk
RUN apt-get update && apt-get install -y --no-install-recommends \
    libaio1 \
    unzip \
    locales \
    tzdata \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

ENV TZ=America/Guayaquil
RUN ln -snf /usr/share/zoneinfo/$TZ /etc/localtime && echo $TZ > /etc/timezone

RUN mkdir -p /etc/letsencrypt
RUN chmod 755 /etc/letsencrypt

WORKDIR /usr/src/app

COPY package*.json ./

COPY scripts ./scripts
RUN npm install

COPY . .

RUN npm run build

CMD [ "npm", "run", "start:prod" ]
