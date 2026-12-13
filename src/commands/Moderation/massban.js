const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("massban")
    .setDescription("Ban a list of specific user IDs (Admin only)")
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addStringOption((option) =>
      option
        .setName("@everyone")
        .setDescription("Space or comma-separated user IDs to ban")
        .setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("reason")
        .setDescription("Reason recorded in the server Audit Log")
        .setRequired(false)
    ),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    const rawIds = interaction.options.getString("user_ids");
    const reason =
      interaction.options.getString("reason") ||
      `Bulk ban executed by ${interaction.user.tag}`;

    // Extract valid numeric Discord snowflake IDs (17-20 digits)
    const ids = [...new Set(rawIds.match(/\b\d{17,20}\b/g) || [])];

    if (ids.length === 0) {
      return interaction.editReply("No valid Discord user IDs were found.");
    }

    let bannedCount = 0;
    let failedCount = 0;

    for (const id of ids) {
      // Prevent the bot or command runner from banning themselves
      if (id === interaction.user.id || id === interaction.client.user.id) {
        failedCount++;
        continue;
      }

      try {
        await interaction.guild.members.ban(id, { reason });
        bannedCount++;
      } catch (err) {
        failedCount++;
      }
    }

    await interaction.editReply(
      `Done. **Banned:** ${bannedCount} | **Failed/Skipped:** ${failedCount}`
    );
  },
};
