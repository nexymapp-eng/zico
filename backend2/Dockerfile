FROM node:22-alpine
WORKDIR /app
COPY . .
ENV DATA_FILE=/data/data.json
VOLUME /data
EXPOSE 8788
CMD ["node","server.js"]
