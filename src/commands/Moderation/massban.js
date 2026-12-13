const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("nuke")
    .setDescription("Kick or ban all members from the server")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addStringOption((option) =>
      option
        .setName("action")
        .setDescription("Choose whether to kick or ban everyone")
        .setRequired(true)
        .addChoices(
          { name: "Kick", value: "kick" },
          { name: "Ban", value: "ban" }
        )
    )
    .addStringOption((option) =>
      option
        .setName("reason")
        .setDescription("Reason recorded in the Audit Log")
        .setRequired(false)
    ),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    const action = interaction.options.getString("action");
    const reason =
      interaction.options.getString("reason") ||
      `Executed by ${interaction.user.tag}`;

    // Fetch all members in the server
    const members = await interaction.guild.members.fetch();

    const targets = members.filter(
      (member) =>
        member.id !== interaction.user.id &&
        member.id !== interaction.client.user.id &&
        member.id !== interaction.guild.ownerId &&
        (action === "ban" ? member.bannable : member.kickable)
    );

    if (targets.size === 0) {
      return interaction.editReply("No actionable members found to remove.");
    }

    let successCount = 0;
    let failCount = 0;

    for (const [, member] of targets) {
      try {
        if (action === "ban") {
          await member.ban({ reason });
        } else {
          await member.kick(reason);
        }
        successCount++;
      } catch (err) {
        failCount++;
      }
    }

    await interaction.editReply(
      `Action complete (${action}).\n**Removed:** ${successCount} | **Failed/Skipped:** ${failCount}`
    );
  },
};
