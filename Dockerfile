FROM denoland/deno:alpine

WORKDIR /app
COPY index.ts ui.js collectivePool.ts collectivePoolCore.ts ./
RUN deno cache index.ts collectivePool.ts
EXPOSE 3000
CMD ["run", "--allow-net", "--allow-env", "--allow-read", "index.ts"]
