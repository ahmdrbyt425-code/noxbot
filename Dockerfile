FROM denoland/deno:alpine

WORKDIR /app
COPY index.ts multiBotEngine.ts ui.js status-client.js diagnostics.js i18n.js collectivePool.ts collectivePoolCore.ts collectivePage.ts customerPage.ts ownerPage.ts marketReconnect.ts marketFeedCore.ts collectivePoolCore.test.ts marketFeedCore.test.ts predeploy.integration.test.ts ./
RUN deno cache index.ts collectivePool.ts collectivePage.ts
RUN deno check index.ts collectivePool.ts marketFeedCore.ts
RUN deno test collectivePoolCore.test.ts marketFeedCore.test.ts
EXPOSE 3000
# Run the pool API privately on localhost:3001 and the public dashboard on PORT.
CMD ["sh", "-c", "deno run --allow-net --allow-env --allow-read collectivePool.ts & exec deno run --allow-net --allow-env --allow-read index.ts"]
