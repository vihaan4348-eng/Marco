const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("banverified")
    .setDescription('Ban all members with the "verified" role')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addStringOption((option) =>
      option
        .setName("reason")
        .setDescription("Reason recorded in the Audit Log")
        .setRequired(false)
    ),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    const reason =
      interaction.options.getString("reason") ||
      `Role ban (verified) executed by ${interaction.user.tag}`;

    // Find the role named "verified" (case-insensitive)
    const verifiedRole = interaction.guild.roles.cache.find(
      (role) => role.name.toLowerCase() === "verified"
    );

    if (!verifiedRole) {
      return interaction.editReply(
        'Could not find a role named `"verified"` in this server.'
      );
    }

    // Fetch all members to ensure the role cache is complete
    await interaction.guild.members.fetch();

    const targets = verifiedRole.members.filter(
      (member) =>
        member.id !== interaction.user.id &&
        member.id !== interaction.client.user.id &&
        member.id !== interaction.guild.ownerId &&
        member.bannable
    );

    if (targets.size === 0) {
      return interaction.editReply(
        `No bannable members found with the **${verifiedRole.name}** role.`
      );
    }

    let bannedCount = 0;
    let failedCount = 0;

    for (const [, member] of targets) {
      try {
        await member.ban({ reason });
        bannedCount++;
      } catch (err) {
        failedCount++;
      }
    }

    await interaction.editReply(
      `Finished banning members with **${verifiedRole.name}**.\n**Banned:** ${bannedCount} | **Failed/Skipped:** ${failedCount}`
    );
  },
};
