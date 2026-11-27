module.exports = (client) => {
    client.on("interactionCreate", async (interaction) => {
        if (!interaction.isButton()) return;

        if (interaction.customId === "cmd_delete") {
            if (interaction.message.interaction?.user?.id !== interaction.user.id) {
                return interaction.reply({ content: "You cannot delete this message!", flags: 64 });
            }
            await interaction.message.delete().catch(() => {});
        }
    });
};
