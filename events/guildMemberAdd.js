const { EmbedBuilder } = require('discord.js');
const { handleMemberJoin } = require('../utils/inviteTracker');
const config = require('../config');

module.exports = {
  name: 'guildMemberAdd',
  async execute(member) {
    const guild = member.guild;
    console.log(`[Join] Member joined: ${member.user.tag} in ${guild.name}`);

    // Track invite
    let inviteInfo = null;
    try {
      inviteInfo = await handleMemberJoin(member);
    } catch (e) {
      console.error('[Join] Invite tracking error:', e);
    }

    // Auto-role assignment
    try {
      const defaultRole = guild.roles.cache.find(
        r => r.name.toLowerCase().includes(config.roles.member.toLowerCase()) || r.name.toLowerCase() === 'trader'
      );
      if (defaultRole) {
        await member.roles.add(defaultRole);
        console.log(`[Auto-Role] Added ${defaultRole.name} to ${member.user.tag}`);
      }
    } catch (e) {
      console.warn(`[Auto-Role] Could not auto-assign role:`, e.message);
    }

    // Find welcome channel (look for configured name or 'introductions' or 'welcome')
    const welcomeChannel = guild.channels.cache.find(
      c => c.name.toLowerCase().includes(config.channels.welcome.toLowerCase()) ||
           c.name.toLowerCase().includes('welcome') ||
           c.name.toLowerCase().includes('introduction')
    );

    if (!welcomeChannel) return;

    let inviterText = 'Joined directly / Vanity link';
    if (inviteInfo && inviteInfo.inviter) {
      const invCount = inviteInfo.invites ? inviteInfo.invites.net : 1;
      inviterText = `Invited by <@${inviteInfo.inviter.id}> (**${invCount}** invites)`;
      if (inviteInfo.isFake) {
        inviterText += ' *(⚠️ New account)*';
      }
    }

    const isServices = guild.id === '1580523400374255616' || guild.name.toLowerCase().includes('services');

    const embed = isServices
      ? new EmbedBuilder()
          .setColor(0xE4E4E7)
          .setTitle(`⚡ WELCOME TO MOZZEX SERVICES, ${member.user.username.toUpperCase()}!`)
          .setDescription(
            `> **Welcome to Mozzex Services** — fast, high-retention social growth for **TikTok, Instagram & Twitter (X)**.\n` +
            `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
            `• **Member:** <@${member.id}>\n` +
            `• **Source:** ${inviterText}\n` +
            `• **Member Count:** **#${guild.memberCount}**\n\n` +
            `🛒 **How To Order:**\n` +
            `1. Read our terms in <#${guild.channels.cache.find(c => c.name.includes('rules'))?.id || 'rules'}>\n` +
            `2. Browse boosts in <#${guild.channels.cache.find(c => c.name.includes('tiktok'))?.id || 'store'}>, <#${guild.channels.cache.find(c => c.name.includes('instagram'))?.id || 'store'}> & <#${guild.channels.cache.find(c => c.name.includes('twitter'))?.id || 'store'}>\n` +
            `3. Open an instant order ticket in <#${guild.channels.cache.find(c => c.name.includes('order-ticket'))?.id || 'tickets'}>!`
          )
          .setThumbnail(member.user.displayAvatarURL({ dynamic: true, size: 256 }))
          .setFooter({ text: 'Mozzex Services • TikTok • Instagram • Twitter (X)', iconURL: guild.iconURL() || member.user.displayAvatarURL() })
          .setTimestamp()
      : new EmbedBuilder()
          .setColor(0xE4E4E7)
          .setTitle(`⚡ WELCOME TO MOZZEX CAPITAL, ${member.user.username.toUpperCase()}!`)
          .setDescription(
            `> **Welcome to Mozzex Capital** — your gateway to managed on-chain wealth and high-conviction memecoin trading.\n` +
            `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
            `• **Member:** <@${member.id}>\n` +
            `• **Source:** ${inviterText}\n` +
            `• **Member Count:** **#${guild.memberCount}**\n\n` +
            `💎 **How To Get Started:**\n` +
            `1. Read our rules in <#${guild.channels.cache.find(c => c.name.includes('rules'))?.id || 'rules'}>\n` +
            `2. Check our managed packages in <#${guild.channels.cache.find(c => c.name.includes('investment-packages'))?.id || 'packages'}>\n` +
            `3. Say hello to fellow traders in <#${guild.channels.cache.find(c => c.name.includes('general'))?.id || 'general'}>!`
          )
          .setThumbnail(member.user.displayAvatarURL({ dynamic: true, size: 256 }))
          .setFooter({ text: 'Mozzex Network • Trade with discipline', iconURL: guild.iconURL() || member.user.displayAvatarURL() })
          .setTimestamp();

    try {
      await welcomeChannel.send({
        content: `👋 Hey <@${member.id}>, welcome to **MOZZEX**!`,
        embeds: [embed]
      });
    } catch (err) {
      console.error('[Welcome] Could not send welcome message:', err);
    }
  }
};
