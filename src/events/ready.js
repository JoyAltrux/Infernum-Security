const { ActivityType } = require("discord.js");

module.exports = (client) => {
  client.on("clientReady", async () => {
    console.log(`[Bot] Logged in as ${client.user.tag}`);
    
    const shardList = client.cluster?.info?.SHARD_LIST ?? [0];
    const shardId = shardList[0] ?? 0;
    
    client.user.setPresence({
      status: "dnd",
      activities: [
        {
          name: `@INFERNUM Security help || shard ${shardId}`,
          type: ActivityType.Playing,
        },
      ],
    });

    console.log(`[Shard ${shardId}] Ready with ${client.guilds.cache.size} guilds`);
  });
};