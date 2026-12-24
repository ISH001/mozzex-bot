const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const db = require('../database/db');
const config = require('../config');

const OWNER_ID = '1562493701014552577';

module.exports = {
  data: new SlashCommandBuilder()
    .setName('vouch')
    .setDescription('Leave a verified vouch for Mozzex Services')
    .addIntegerOption(opt =>
      opt.setName('rating')
        .setDescription('Rating from 1 to 5 stars')
        .setRequired(true)
        .setMinValue(1)
        .setMaxValue(5)
    )
    .addStringOption(opt =>
      opt.setName('comment')
        .setDescription('What you bought & how your experience was')
        .setRequired(true)
    )
    .addAttachmentOption(opt =>
      opt.setName('proof')
        .setDescription('Screenshot proof of order / delivery')
        .setRequired(false)
    ),

  async execute(interaction) {
    const rating = interaction.options.getInteger('rating');
    const comment = interaction.options.getString('comment');
    const proof = interaction.options.getAttachment('proof');

    const proofUrl = proof ? proof.url : null;
    const vouch = db.addVouch(OWNER_ID, interaction.user.id, rating, comment, proofUrl);

    const stars = '⭐'.repeat(rating) + '☆'.repeat(5 - rating);
    const customerPfp = interaction.user.displayAvatarURL({ dynamic: true, size: 256 });

    const embed = new EmbedBuilder()
      .setColor(0xE4E4E7)
      .setAuthor({ name: `${interaction.user.username} • Verified Customer`, iconURL: customerPfp })
      .setTitle(`⭐ VERIFIED VOUCH #${vouch.id}`)
      .setThumbnail(customerPfp)
      .setDescription(
        `**Seller:** <@${OWNER_ID}>\n` +
        `**Customer:** <@${interaction.user.id}>\n` +
        `**Rating:** \`${stars}\` (${rating}/5)\n\n` +
        `**Review:**\n> "${comment}"`
      )
      .setFooter({ text: 'Mozzex Services • Verified Vouch' })
      .setTimestamp();

    if (proofUrl) {
      embed.setImage(proofUrl);
    }

    // Try to post in #vouches channel if found
    const vouchChannel = interaction.guild.channels.cache.find(
      c => c.name.toLowerCase().includes('vouch')
    );

    if (vouchChannel && vouchChannel.id !== interaction.channel.id) {
      try {
        await vouchChannel.send({ content: `<@${OWNER_ID}>`, embeds: [embed] });
      } catch (err) {
        console.error('Failed to forward vouch to #vouches channel:', err);
      }
    }

    await interaction.reply({ content: `<@${OWNER_ID}>`, embeds: [embed] });
  }
};
